import {
  Keypair,
  Networks,
  Operation,
  Transaction,
  WebAuth,
} from "@stellar/stellar-sdk";
import { CHALLENGE_TTL_SECONDS, type AuthNetwork } from "./config";
import type { ChallengeClaims } from "./session-token";

const CLOCK_SKEW_SECONDS = 60;

export const NETWORK_PASSPHRASES: Record<AuthNetwork, string> = {
  testnet: Networks.TESTNET,
  mainnet: Networks.PUBLIC,
};

export interface BuiltChallenge {
  xdr: string;
  networkPassphrase: string;
  claims: ChallengeClaims;
}

/**
 * Builds a SEP-10 shaped challenge. The server key is ephemeral: the challenge
 * is bound to this browser through the signed challenge cookie (nonce), not
 * through a long-lived server signing key.
 */
export function buildWalletChallenge(
  address: string,
  network: AuthNetwork,
  homeDomain: string,
): BuiltChallenge {
  const serverKeypair = Keypair.random();
  const networkPassphrase = NETWORK_PASSPHRASES[network];
  const xdr = WebAuth.buildChallengeTx(
    serverKeypair,
    address,
    homeDomain,
    CHALLENGE_TTL_SECONDS,
    networkPassphrase,
    homeDomain,
  );

  const [authOperation] = new Transaction(xdr, networkPassphrase)
    .operations as Operation.ManageData[];

  return {
    xdr,
    networkPassphrase,
    claims: {
      address,
      nonce: Buffer.from(authOperation.value ?? "").toString("base64"),
      serverAccountId: serverKeypair.publicKey(),
      homeDomain,
      network,
    },
  };
}

function hasExpectedShape(
  tx: Transaction,
  claims: ChallengeClaims,
  nowSeconds: number,
): boolean {
  if (tx.source !== claims.serverAccountId || tx.sequence !== "0") {
    return false;
  }

  const minTime = Number(tx.timeBounds?.minTime);
  const maxTime = Number(tx.timeBounds?.maxTime);
  if (
    !Number.isFinite(minTime) ||
    !Number.isFinite(maxTime) ||
    maxTime === 0 ||
    nowSeconds < minTime - CLOCK_SKEW_SECONDS ||
    nowSeconds > maxTime + CLOCK_SKEW_SECONDS
  ) {
    return false;
  }

  if (tx.operations.length !== 2) return false;
  const [authOp, domainOp] = tx.operations;

  if (
    authOp.type !== "manageData" ||
    authOp.source !== claims.address ||
    authOp.name !== `${claims.homeDomain} auth` ||
    Buffer.from(authOp.value ?? "").toString("base64") !== claims.nonce
  ) {
    return false;
  }

  return (
    domainOp.type === "manageData" &&
    domainOp.source === claims.serverAccountId &&
    domainOp.name === "web_auth_domain"
  );
}

function isSignedBy(tx: Transaction, address: string): boolean {
  const keypair = Keypair.fromPublicKey(address);
  const hint = keypair.signatureHint();
  const hash = tx.hash();
  return tx.signatures.some(
    (signature) =>
      Buffer.compare(signature.hint(), hint) === 0 &&
      keypair.verify(hash, signature.signature()),
  );
}

/**
 * Verifies that `signedXdr` is the challenge described by `claims`, signed by
 * the claimed wallet. Both network passphrases are accepted because some
 * wallets (e.g. Lobstr) ignore the requested network when signing.
 */
export function verifyWalletChallenge(
  signedXdr: string,
  claims: ChallengeClaims,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): boolean {
  const passphrases = [
    NETWORK_PASSPHRASES[claims.network],
    ...Object.values(NETWORK_PASSPHRASES).filter(
      (passphrase) => passphrase !== NETWORK_PASSPHRASES[claims.network],
    ),
  ];

  let shapeChecked = false;
  for (const passphrase of passphrases) {
    let tx: Transaction;
    try {
      tx = new Transaction(signedXdr, passphrase);
    } catch {
      return false;
    }

    if (!shapeChecked) {
      if (!hasExpectedShape(tx, claims, nowSeconds)) return false;
      shapeChecked = true;
    }

    if (isSignedBy(tx, claims.address)) return true;
  }

  return false;
}
