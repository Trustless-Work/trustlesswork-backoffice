import type { ApiKeyResponse } from "@/features/api-keys/types/api-key.types";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Keys expiring within this many days are flagged in the list. */
export const EXPIRY_WARNING_DAYS = 14;

export const API_KEY_EXPIRY_OPTIONS = [
  { value: "never", label: "Never" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "365", label: "1 year" },
] as const;

export type ApiKeyExpiryOption =
  (typeof API_KEY_EXPIRY_OPTIONS)[number]["value"];

export const DEFAULT_API_KEY_EXPIRY: ApiKeyExpiryOption = "never";

/** How long the replaced key keeps working after a rotation. */
export const ROTATION_GRACE_OPTIONS = [
  { value: "0", label: "Revoke it now" },
  { value: "1", label: "1 hour" },
  { value: "24", label: "24 hours" },
  { value: "168", label: "7 days" },
] as const;

export type RotationGraceOption =
  (typeof ROTATION_GRACE_OPTIONS)[number]["value"];

export const DEFAULT_ROTATION_GRACE: RotationGraceOption = "24";

/** ISO expiry for the chosen option; `undefined` for a key that never expires. */
export function expiryOptionToIso(
  option: ApiKeyExpiryOption,
  now: Date = new Date(),
): string | undefined {
  if (option === "never") {
    return undefined;
  }
  return new Date(now.getTime() + Number(option) * MS_PER_DAY).toISOString();
}

/** Active key whose expiry falls within the next `EXPIRY_WARNING_DAYS`. */
export function isApiKeyExpiringSoon(
  apiKey: Pick<ApiKeyResponse, "active" | "expiresAt">,
  now: Date = new Date(),
): boolean {
  if (apiKey.active === false || !apiKey.expiresAt) {
    return false;
  }
  const expiresAt = new Date(apiKey.expiresAt).getTime();
  if (Number.isNaN(expiresAt)) {
    return false;
  }
  const remaining = expiresAt - now.getTime();
  return remaining > 0 && remaining <= EXPIRY_WARNING_DAYS * MS_PER_DAY;
}

/** Expiry cell text: "Never" for an active key without expiry. */
export function formatApiKeyExpiry(
  apiKey: Pick<ApiKeyResponse, "active" | "expiresAt">,
  format: (value?: string) => string,
): string {
  if (!apiKey.expiresAt) {
    return apiKey.active === false ? "-" : "Never";
  }
  return format(apiKey.expiresAt);
}
