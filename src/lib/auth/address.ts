import { StrKey } from "@stellar/stellar-sdk";

export function isStellarAddress(value: unknown): value is string {
  return typeof value === "string" && StrKey.isValidEd25519PublicKey(value);
}
