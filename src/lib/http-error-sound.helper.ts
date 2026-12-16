import type { ApiError } from "@/lib/api-error";

const SILENT_ERROR_CODES = new Set(["WEBHOOKS_NOT_ENABLED"]);

export function shouldPlayHttpErrorSound(
  error: ApiError,
  suppressAuthSideEffects: boolean,
): boolean {
  if (suppressAuthSideEffects) {
    return false;
  }

  return !error.code || !SILENT_ERROR_CODES.has(error.code);
}
