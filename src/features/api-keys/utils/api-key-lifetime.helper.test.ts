import { describe, expect, it } from "vitest";
import {
  API_KEY_EXPIRY_OPTIONS,
  DEFAULT_API_KEY_EXPIRY,
  DEFAULT_ROTATION_GRACE,
  expiryOptionToIso,
  formatApiKeyExpiry,
  isApiKeyExpiringSoon,
} from "@/features/api-keys/utils/api-key-lifetime.helper";
import { createApiKeySchema } from "@/features/api-keys/schemas/create-api-key.schema";
import { apiKeyResponseSchema } from "@/lib/schemas/api-response.schemas";

const DAY = 24 * 60 * 60 * 1000;
const now = new Date("2026-12-10T12:00:00.000Z");
const inDays = (days: number) =>
  new Date(now.getTime() + days * DAY).toISOString();

describe("api key lifetime defaults", () => {
  it("creates keys that never expire and keeps the old key 24h on rotation", () => {
    expect(DEFAULT_API_KEY_EXPIRY).toBe("never");
    expect(DEFAULT_ROTATION_GRACE).toBe("24");
  });
});

describe("expiryOptionToIso", () => {
  it("returns undefined for never", () => {
    expect(expiryOptionToIso("never", now)).toBeUndefined();
  });

  it.each([
    ["30", 30],
    ["90", 90],
    ["365", 365],
  ] as const)("adds %s days", (option, days) => {
    expect(expiryOptionToIso(option, now)).toBe(inDays(days));
  });

  it("has an option for every value the form schema accepts", () => {
    for (const option of API_KEY_EXPIRY_OPTIONS) {
      expect(
        createApiKeySchema.safeParse({ description: "", expiry: option.value })
          .success,
      ).toBe(true);
    }
  });
});

describe("isApiKeyExpiringSoon", () => {
  it("flags an active key expiring within 14 days", () => {
    expect(
      isApiKeyExpiringSoon({ active: true, expiresAt: inDays(1) }, now),
    ).toBe(true);
    expect(
      isApiKeyExpiringSoon({ active: true, expiresAt: inDays(14) }, now),
    ).toBe(true);
  });

  it("ignores keys without expiry, expiring later, expired or revoked", () => {
    expect(isApiKeyExpiringSoon({ active: true, expiresAt: null }, now)).toBe(
      false,
    );
    expect(
      isApiKeyExpiringSoon({ active: true, expiresAt: inDays(15) }, now),
    ).toBe(false);
    expect(
      isApiKeyExpiringSoon({ active: true, expiresAt: inDays(-1) }, now),
    ).toBe(false);
    expect(
      isApiKeyExpiringSoon({ active: false, expiresAt: inDays(1) }, now),
    ).toBe(false);
  });
});

describe("formatApiKeyExpiry", () => {
  const format = (value?: string) => `fmt:${value}`;

  it("shows Never for an active key without expiry", () => {
    expect(formatApiKeyExpiry({ active: true, expiresAt: null }, format)).toBe(
      "Never",
    );
  });

  it("shows a dash for a revoked key without expiry", () => {
    expect(formatApiKeyExpiry({ active: false, expiresAt: null }, format)).toBe(
      "-",
    );
  });

  it("formats an expiry date", () => {
    const at = inDays(30);
    expect(formatApiKeyExpiry({ active: true, expiresAt: at }, format)).toBe(
      `fmt:${at}`,
    );
  });
});

describe("apiKeyResponseSchema", () => {
  const base = {
    id: "k1",
    userId: "u1",
    active: true,
    roles: ["ESCROW_MANAGER"],
  };

  it("accepts inactivityRevokesAt as a date, null or absent", () => {
    expect(
      apiKeyResponseSchema.parse({ ...base, inactivityRevokesAt: inDays(90) })
        .inactivityRevokesAt,
    ).toBe(inDays(90));
    expect(
      apiKeyResponseSchema.parse({ ...base, inactivityRevokesAt: null })
        .inactivityRevokesAt,
    ).toBeNull();
    expect(
      apiKeyResponseSchema.parse(base).inactivityRevokesAt,
    ).toBeUndefined();
  });
});
