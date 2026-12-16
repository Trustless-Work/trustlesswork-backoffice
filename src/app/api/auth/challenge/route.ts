import { NextRequest, NextResponse } from "next/server";
import { isStellarAddress } from "@/lib/auth/address";
import {
  CHALLENGE_COOKIE,
  CHALLENGE_TTL_SECONDS,
  getCookieOptions,
  getSessionSecret,
  isAuthNetwork,
  resolveHomeDomain,
} from "@/lib/auth/config";
import { isSameOriginRequest } from "@/lib/auth/same-origin";
import { createChallengeToken } from "@/lib/auth/session-token";
import { buildWalletChallenge } from "@/lib/auth/wallet-challenge";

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
    address?: unknown;
    network?: unknown;
  } | null;
  const address = body?.address;
  const network = body?.network ?? "testnet";

  if (!isStellarAddress(address) || !isAuthNetwork(network)) {
    return NextResponse.json({ code: "INVALID_REQUEST" }, { status: 400 });
  }

  const challenge = buildWalletChallenge(
    address,
    network,
    resolveHomeDomain(req),
  );
  const token = await createChallengeToken(challenge.claims, secret);

  const response = NextResponse.json({
    xdr: challenge.xdr,
    networkPassphrase: challenge.networkPassphrase,
  });
  response.cookies.set(
    CHALLENGE_COOKIE,
    token,
    getCookieOptions(CHALLENGE_TTL_SECONDS),
  );
  return response;
}
