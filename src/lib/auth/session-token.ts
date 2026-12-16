import { SignJWT, jwtVerify } from "jose";
import { isStellarAddress } from "./address";
import {
  CHALLENGE_TTL_SECONDS,
  SESSION_TTL_SECONDS,
  isAuthNetwork,
  type AuthNetwork,
} from "./config";

const ISSUER = "tw-dapp";
const SESSION_AUDIENCE = "tw-dapp-proxy";
const CHALLENGE_AUDIENCE = "tw-dapp-challenge";
const ALGORITHM = "HS256";

export interface ChallengeClaims {
  address: string;
  nonce: string;
  serverAccountId: string;
  homeDomain: string;
  network: AuthNetwork;
}

export async function createSessionToken(
  address: string,
  secret: Uint8Array,
  ttlSeconds: number = SESSION_TTL_SECONDS,
): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(address)
    .setIssuer(ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(secret);
}

/** Returns the session's wallet address, or null for any invalid token. */
export async function verifySessionToken(
  token: string | undefined,
  secret: Uint8Array,
): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: [ALGORITHM],
      issuer: ISSUER,
      audience: SESSION_AUDIENCE,
      requiredClaims: ["exp", "iat", "sub"],
    });
    return isStellarAddress(payload.sub) ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function createChallengeToken(
  claims: ChallengeClaims,
  secret: Uint8Array,
): Promise<string> {
  return new SignJWT({
    nonce: claims.nonce,
    srv: claims.serverAccountId,
    dom: claims.homeDomain,
    net: claims.network,
  })
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(claims.address)
    .setIssuer(ISSUER)
    .setAudience(CHALLENGE_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${CHALLENGE_TTL_SECONDS}s`)
    .sign(secret);
}

export async function verifyChallengeToken(
  token: string | undefined,
  secret: Uint8Array,
): Promise<ChallengeClaims | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: [ALGORITHM],
      issuer: ISSUER,
      audience: CHALLENGE_AUDIENCE,
      requiredClaims: ["exp", "iat", "sub"],
    });
    const { sub, nonce, srv, dom, net } = payload;
    if (
      !isStellarAddress(sub) ||
      typeof nonce !== "string" ||
      !isStellarAddress(srv) ||
      typeof dom !== "string" ||
      !isAuthNetwork(net)
    ) {
      return null;
    }
    return {
      address: sub,
      nonce,
      serverAccountId: srv,
      homeDomain: dom,
      network: net,
    };
  } catch {
    return null;
  }
}
