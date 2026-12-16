import { NextRequest, NextResponse } from "next/server";
import {
  CHALLENGE_COOKIE,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  getCookieOptions,
  getSessionSecret,
} from "@/lib/auth/config";
import { isSameOriginRequest } from "@/lib/auth/same-origin";
import {
  createSessionToken,
  verifyChallengeToken,
} from "@/lib/auth/session-token";
import { verifyWalletChallenge } from "@/lib/auth/wallet-challenge";

const MAX_SIGNED_XDR_LENGTH = 4096;

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
  }

  const secret = getSessionSecret();
  if (!secret) {
    console.error("SESSION_SECRET is missing or shorter than 32 characters");
    return NextResponse.json({ code: "AUTH_NOT_CONFIGURED" }, { status: 503 });
  }

  const body = (await req.json().catch(() => null)) as {
    signedXdr?: unknown;
  } | null;
  const signedXdr = body?.signedXdr;

  const claims = await verifyChallengeToken(
    req.cookies.get(CHALLENGE_COOKIE)?.value,
    secret,
  );

  const verified =
    claims !== null &&
    typeof signedXdr === "string" &&
    signedXdr.length <= MAX_SIGNED_XDR_LENGTH &&
    verifyWalletChallenge(signedXdr, claims);

  if (!verified || !claims) {
    console.warn(JSON.stringify({ event: "auth_verify_failed" }));
    const failure = NextResponse.json(
      { code: "INVALID_SIGNATURE" },
      { status: 401 },
    );
    failure.cookies.delete(CHALLENGE_COOKIE);
    return failure;
  }

  const sessionToken = await createSessionToken(claims.address, secret);
  const response = NextResponse.json({ address: claims.address });
  response.cookies.set(
    SESSION_COOKIE,
    sessionToken,
    getCookieOptions(SESSION_TTL_SECONDS),
  );
  response.cookies.delete(CHALLENGE_COOKIE);
  return response;
}
