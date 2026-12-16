import { describe, expect, it } from "vitest";
import type { ApiError } from "@/lib/api-error";
import { shouldPlayHttpErrorSound } from "@/lib/http-error-sound.helper";

function apiError(code?: string): ApiError {
  const error = new Error("failed") as ApiError;
  error.status = 404;
  error.detail = "failed";
  error.code = code;
  return error;
}

describe("shouldPlayHttpErrorSound", () => {
  it("stays silent for logout 401s and webhooks that are switched off", () => {
    expect(shouldPlayHttpErrorSound(apiError("UNAUTHORIZED"), true)).toBe(
      false,
    );
    expect(
      shouldPlayHttpErrorSound(apiError("WEBHOOKS_NOT_ENABLED"), false),
    ).toBe(false);
  });

  it("plays for ordinary request failures", () => {
    expect(shouldPlayHttpErrorSound(apiError("PLATFORM_NOT_FOUND"), false)).toBe(
      true,
    );
  });
});
