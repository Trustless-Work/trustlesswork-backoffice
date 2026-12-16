import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, getSessionSecret } from "@/lib/auth/config";
import { isSameOriginRequest } from "@/lib/auth/same-origin";
import { verifySessionToken } from "@/lib/auth/session-token";
import {
  authorizeRoute,
  buildCreateApiKeyBody,
  buildCreateUserBody,
  isApiKeyInList,
  isUpdateUserBodyAllowed,
  normalizeSegments,
  projectPublicUsers,
  resolveProxyRoute,
  type ProxyRoute,
} from "@/lib/proxy/policy";

// Resolve default BASE from app environment (fallback when no network header is provided)
const DEFAULT_BASE =
  process.env.NEXT_PUBLIC_ENV === "PROD"
    ? process.env.NEXT_PUBLIC_API_URL_PROD
    : process.env.NEXT_PUBLIC_ENV === "DEV"
      ? process.env.NEXT_PUBLIC_API_URL_DEV
      : process.env.NEXT_PUBLIC_API_URL_LOCAL;

type RouteContext = { params: Promise<{ path: string[] }> };

interface Upstream {
  baseUrl: string | undefined;
  apiKey: string;
  network: string;
}

function resolveUpstream(req: NextRequest): Upstream {
  // Allow the client to specify target network; this lets us pick
  // both the upstream base URL and the correct server-side API key.
  const requestedNetwork = (req.headers.get("x-network") || "").toLowerCase();

  const baseByNetwork =
    requestedNetwork === "mainnet"
      ? process.env.NEXT_PUBLIC_API_URL_PROD
      : requestedNetwork === "testnet"
        ? process.env.NEXT_PUBLIC_API_URL_DEV
        : DEFAULT_BASE;

  const apiKeyMainnet =
    process.env.API_KEY_MAINNET || process.env.API_KEY || "";
  const apiKeyTestnet =
    process.env.API_KEY_TESTNET || process.env.API_KEY || "";
  const defaultApiKey =
    process.env.NEXT_PUBLIC_ENV === "PROD"
      ? apiKeyMainnet
      : process.env.NEXT_PUBLIC_ENV === "DEV"
        ? apiKeyTestnet
        : process.env.API_KEY || apiKeyTestnet;
  const apiKey =
    requestedNetwork === "mainnet"
      ? apiKeyMainnet
      : requestedNetwork === "testnet"
        ? apiKeyTestnet
        : defaultApiKey;
  const upstreamNetwork =
    requestedNetwork ||
    (process.env.NEXT_PUBLIC_ENV === "PROD" ? "mainnet" : "testnet");

  return { baseUrl: baseByNetwork, apiKey, network: upstreamNetwork };
}

function upstreamFetch(
  upstream: Upstream,
  segments: string[],
  search: string,
  method: string,
  contentType: string,
  body?: string,
): Promise<Response> {
  const path = segments.map(encodeURIComponent).join("/");
  const targetUrl = `${upstream.baseUrl}/${path}${search}`.replace(
    /(?<!:)\/+/g,
    "/",
  );

  return fetch(targetUrl, {
    method,
    headers: new Headers({
      "Content-Type": contentType,
      "x-api-key": upstream.apiKey,
      "x-network": upstream.network,
    }),
    body,
    redirect: "manual",
  });
}

function deny(
  status: 400 | 401 | 403 | 404 | 503,
  code: string,
  method: string,
  route: ProxyRoute | null,
) {
  console.warn(
    JSON.stringify({
      event: "proxy_denied",
      status,
      code,
      method,
      route: route?.kind ?? "unknown",
    }),
  );
  return NextResponse.json({ code }, { status });
}

function parseJson(text: string): { ok: true; value: unknown } | { ok: false } {
  if (!text) return { ok: true, value: undefined };
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false };
  }
}

async function getSessionAddress(req: NextRequest): Promise<string | null> {
  const secret = getSessionSecret();
  if (!secret) return null;
  return verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value, secret);
}

async function proxyHandler(req: NextRequest, context: RouteContext) {
  const method = req.method.toUpperCase();

  if (!isSameOriginRequest(req)) {
    return deny(403, "FORBIDDEN", method, null);
  }

  const { path } = await context.params;
  const segments = normalizeSegments(path ?? []);
  const route = segments ? resolveProxyRoute(method, segments) : null;
  if (!segments || !route) {
    return deny(404, "NOT_FOUND", method, null);
  }

  if (route.requiresSession && !getSessionSecret()) {
    return deny(503, "AUTH_NOT_CONFIGURED", method, route);
  }

  const sessionAddress = route.requiresSession
    ? await getSessionAddress(req)
    : null;
  const authorization = authorizeRoute(route, sessionAddress);
  if (!authorization.allowed) {
    return deny(authorization.status, authorization.code, method, route);
  }

  const upstream = resolveUpstream(req);
  const contentType = req.headers.get("content-type") || "application/json";
  const search = req.nextUrl.search;

  let body: string | undefined;
  if (method !== "GET" && method !== "HEAD") {
    body = await req.text();
  }

  // Route-specific body rewrites and ownership checks.
  if (sessionAddress && route.kind === "createUser") {
    const parsed = parseJson(body ?? "");
    const rewritten = parsed.ok
      ? buildCreateUserBody(parsed.value, sessionAddress)
      : null;
    if (!rewritten) return deny(403, "FORBIDDEN", method, route);
    body = JSON.stringify(rewritten);
  }

  if (sessionAddress && route.kind === "updateUser") {
    const parsed = parseJson(body ?? "");
    if (!parsed.ok) return deny(400, "INVALID_BODY", method, route);
    if (!isUpdateUserBodyAllowed(parsed.value, sessionAddress)) {
      return deny(403, "FORBIDDEN", method, route);
    }
  }

  if (sessionAddress && route.kind === "createApiKey") {
    const parsed = parseJson(body ?? "");
    if (!parsed.ok) return deny(400, "INVALID_BODY", method, route);
    body = JSON.stringify(buildCreateApiKeyBody(parsed.value, sessionAddress));
  }

  try {
    if (sessionAddress && route.kind === "deleteApiKey" && route.param) {
      const ownedKeys = await upstreamFetch(
        upstream,
        ["admin", "api-keys", "user", sessionAddress],
        "",
        "GET",
        "application/json",
      );
      const owned =
        ownedKeys.ok &&
        isApiKeyInList(await ownedKeys.json().catch(() => null), route.param);
      if (!owned) return deny(403, "FORBIDDEN", method, route);
    }

    const response = await upstreamFetch(
      upstream,
      segments,
      search,
      method,
      contentType,
      body,
    );

    const responseType = response.headers.get("content-type") || "";
    if (responseType.includes("application/json")) {
      const json = await response.json();
      const payload =
        route.kind === "getAllUsers" && response.ok
          ? projectPublicUsers(json)
          : json;
      return NextResponse.json(payload, { status: response.status });
    }
    const buf = await response.arrayBuffer();
    return new NextResponse(buf, {
      status: response.status,
      headers: { "content-type": responseType },
    });
  } catch (e) {
    return NextResponse.json(
      { error: "Proxy request failed", message: (e as Error).message },
      { status: 500 },
    );
  }
}

export const GET = (req: NextRequest, ctx: RouteContext) =>
  proxyHandler(req, ctx);
export const POST = (req: NextRequest, ctx: RouteContext) =>
  proxyHandler(req, ctx);
export const PUT = (req: NextRequest, ctx: RouteContext) =>
  proxyHandler(req, ctx);
export const DELETE = (req: NextRequest, ctx: RouteContext) =>
  proxyHandler(req, ctx);
