export const SESSION_COOKIE = "tw_session";
export const CHALLENGE_COOKIE = "tw_auth_challenge";

export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
export const CHALLENGE_TTL_SECONDS = 5 * 60;

const MIN_SECRET_LENGTH = 32;

export type AuthNetwork = "testnet" | "mainnet";

export function isAuthNetwork(value: unknown): value is AuthNetwork {
  return value === "testnet" || value === "mainnet";
}

/**
 * Returns the HMAC key used to sign session and challenge tokens, or null when
 * SESSION_SECRET is missing or too short. Callers must fail closed on null.
 */
export function getSessionSecret(): Uint8Array | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    return null;
  }
  return new TextEncoder().encode(secret);
}

export function getCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

/**
 * Domain shown inside the challenge the wallet signs. Must stay within the
 * 64-byte Stellar manageData key limit once " auth" is appended.
 */
export function resolveHomeDomain(request: Request): string {
  const configured = process.env.AUTH_HOME_DOMAIN?.trim();
  const host =
    configured || request.headers.get("host") || "dapp.trustlesswork.com";
  return host.slice(0, 59);
}
