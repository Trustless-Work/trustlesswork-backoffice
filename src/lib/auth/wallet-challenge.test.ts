import { Keypair, Transaction } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import {
  NETWORK_PASSPHRASES,
  buildWalletChallenge,
  verifyWalletChallenge,
} from "./wallet-challenge";

const HOME_DOMAIN = "dapp.trustlesswork.com";

function sign(xdr: string, passphrase: string, keypair: Keypair): string {
  const tx = new Transaction(xdr, passphrase);
  tx.sign(keypair);
  return tx.toXDR();
}

describe("wallet challenge", () => {
  const wallet = Keypair.random();

  it("accepts a challenge signed by the wallet on the requested network", () => {
    const { xdr, claims } = buildWalletChallenge(
      wallet.publicKey(),
      "testnet",
      HOME_DOMAIN,
    );
    const signed = sign(xdr, NETWORK_PASSPHRASES.testnet, wallet);
    expect(verifyWalletChallenge(signed, claims)).toBe(true);
  });

  it("accepts a wallet that signed with the other network", () => {
    const { xdr, claims } = buildWalletChallenge(
      wallet.publicKey(),
      "testnet",
      HOME_DOMAIN,
    );
    const signed = sign(xdr, NETWORK_PASSPHRASES.mainnet, wallet);
    expect(verifyWalletChallenge(signed, claims)).toBe(true);
  });

  it("rejects the unsigned challenge", () => {
    const { xdr, claims } = buildWalletChallenge(
      wallet.publicKey(),
      "mainnet",
      HOME_DOMAIN,
    );
    expect(verifyWalletChallenge(xdr, claims)).toBe(false);
  });

  it("rejects a signature from a different key", () => {
    const { xdr, claims } = buildWalletChallenge(
      wallet.publicKey(),
      "testnet",
      HOME_DOMAIN,
    );
    const signed = sign(xdr, NETWORK_PASSPHRASES.testnet, Keypair.random());
    expect(verifyWalletChallenge(signed, claims)).toBe(false);
  });

  it("rejects a challenge for another wallet", () => {
    const attacker = Keypair.random();
    const victim = buildWalletChallenge(
      wallet.publicKey(),
      "testnet",
      HOME_DOMAIN,
    );
    const own = buildWalletChallenge(
      attacker.publicKey(),
      "testnet",
      HOME_DOMAIN,
    );
    const signed = sign(own.xdr, NETWORK_PASSPHRASES.testnet, attacker);
    expect(verifyWalletChallenge(signed, victim.claims)).toBe(false);
  });

  it("rejects a signed challenge from another session (nonce mismatch)", () => {
    const first = buildWalletChallenge(
      wallet.publicKey(),
      "testnet",
      HOME_DOMAIN,
    );
    const second = buildWalletChallenge(
      wallet.publicKey(),
      "testnet",
      HOME_DOMAIN,
    );
    const signed = sign(first.xdr, NETWORK_PASSPHRASES.testnet, wallet);
    expect(verifyWalletChallenge(signed, second.claims)).toBe(false);
  });

  it("rejects an expired challenge", () => {
    const { xdr, claims } = buildWalletChallenge(
      wallet.publicKey(),
      "testnet",
      HOME_DOMAIN,
    );
    const signed = sign(xdr, NETWORK_PASSPHRASES.testnet, wallet);
    const later = Math.floor(Date.now() / 1000) + 60 * 60;
    expect(verifyWalletChallenge(signed, claims, later)).toBe(false);
  });

  it("rejects a challenge for another domain", () => {
    const { xdr, claims } = buildWalletChallenge(
      wallet.publicKey(),
      "testnet",
      HOME_DOMAIN,
    );
    const signed = sign(xdr, NETWORK_PASSPHRASES.testnet, wallet);
    expect(
      verifyWalletChallenge(signed, { ...claims, homeDomain: "evil.example" }),
    ).toBe(false);
  });

  it("rejects malformed XDR", () => {
    const { claims } = buildWalletChallenge(
      wallet.publicKey(),
      "testnet",
      HOME_DOMAIN,
    );
    expect(verifyWalletChallenge("not-xdr", claims)).toBe(false);
  });
});
