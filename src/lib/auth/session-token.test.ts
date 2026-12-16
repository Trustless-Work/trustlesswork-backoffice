import { Keypair } from "@stellar/stellar-sdk";
import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import {
  createChallengeToken,
  createSessionToken,
  verifyChallengeToken,
  verifySessionToken,
} from "./session-token";

const secret = new TextEncoder().encode("a".repeat(48));
const otherSecret = new TextEncoder().encode("b".repeat(48));
const address = Keypair.random().publicKey();

function base64url(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

describe("session tokens", () => {
  it("round-trips a valid session", async () => {
    const token = await createSessionToken(address, secret);
    await expect(verifySessionToken(token, secret)).resolves.toBe(address);
  });

  it("rejects a missing token", async () => {
    await expect(verifySessionToken(undefined, secret)).resolves.toBeNull();
  });

  it("rejects a token signed with another secret", async () => {
    const token = await createSessionToken(address, otherSecret);
    await expect(verifySessionToken(token, secret)).resolves.toBeNull();
  });

  it("rejects an expired token", async () => {
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(address)
      .setIssuer("tw-dapp")
      .setAudience("tw-dapp-proxy")
      .setIssuedAt(Math.floor(Date.now() / 1000) - 120)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
      .sign(secret);
    await expect(verifySessionToken(token, secret)).resolves.toBeNull();
  });

  it("rejects a token without expiration", async () => {
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(address)
      .setIssuer("tw-dapp")
      .setAudience("tw-dapp-proxy")
      .setIssuedAt()
      .sign(secret);
    await expect(verifySessionToken(token, secret)).resolves.toBeNull();
  });

  it("rejects an unsigned (alg none) token", async () => {
    const now = Math.floor(Date.now() / 1000);
    const token = `${base64url({ alg: "none", typ: "JWT" })}.${base64url({
      sub: address,
      iss: "tw-dapp",
      aud: "tw-dapp-proxy",
      iat: now,
      exp: now + 3600,
    })}.`;
    await expect(verifySessionToken(token, secret)).resolves.toBeNull();
  });

  it("rejects a subject that is not a Stellar address", async () => {
    const token = await createSessionToken("not-an-address", secret);
    await expect(verifySessionToken(token, secret)).resolves.toBeNull();
  });

  it("does not accept a challenge token as a session", async () => {
    const token = await createChallengeToken(
      {
        address,
        nonce: "nonce",
        serverAccountId: Keypair.random().publicKey(),
        homeDomain: "dapp.trustlesswork.com",
        network: "testnet",
      },
      secret,
    );
    await expect(verifySessionToken(token, secret)).resolves.toBeNull();
  });
});

describe("challenge tokens", () => {
  const claims = {
    address,
    nonce: "abc",
    serverAccountId: Keypair.random().publicKey(),
    homeDomain: "dapp.trustlesswork.com",
    network: "mainnet" as const,
  };

  it("round-trips the claims", async () => {
    const token = await createChallengeToken(claims, secret);
    await expect(verifyChallengeToken(token, secret)).resolves.toEqual(claims);
  });

  it("does not accept a session token as a challenge", async () => {
    const token = await createSessionToken(address, secret);
    await expect(verifyChallengeToken(token, secret)).resolves.toBeNull();
  });

  it("rejects a challenge signed with another secret", async () => {
    const token = await createChallengeToken(claims, otherSecret);
    await expect(verifyChallengeToken(token, secret)).resolves.toBeNull();
  });
});
