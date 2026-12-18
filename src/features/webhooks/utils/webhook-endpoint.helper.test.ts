import { describe, expect, it } from "vitest";
import type { ApiError } from "@/lib/api-error";
import { WEBHOOK_SESSION_REQUIRED_CODE } from "@/features/webhooks/constants/webhook.constants";
import {
  buildCreateWebhookEndpointPayload,
  buildUpdateWebhookEndpointPatch,
  formatWebhookEventFilter,
  getWebhookAdminErrorDetail,
  getWebhookEndpointStatus,
  isPreviousSecretStillValid,
  isWebhooksNotEnabledError,
} from "@/features/webhooks/utils/webhook-endpoint.helper";
import type { WebhookEndpoint } from "@/features/webhooks/types/webhook.types";

const endpoint: WebhookEndpoint = {
  id: "endpoint-1",
  platformId: "platform-1",
  url: "https://example.com/webhooks",
  description: "Ops",
  eventNames: ["escrow.funded", "escrow.released"],
  active: true,
  secretPreview: "whsec_...Zk1w",
  previousSecretExpiresAt: null,
  autoDisabledAt: null,
  lastSuccessAt: null,
  lastFailureAt: null,
  createdAt: "2026-12-14T12:00:00.000Z",
  updatedAt: "2026-12-14T12:00:00.000Z",
};

describe("getWebhookEndpointStatus", () => {
  it("treats auto-disabled endpoints as distinct from user-disabled ones", () => {
    expect(getWebhookEndpointStatus(endpoint)).toBe("active");
    expect(
      getWebhookEndpointStatus({ ...endpoint, active: false }),
    ).toBe("disabled");
    expect(
      getWebhookEndpointStatus({
        ...endpoint,
        active: false,
        autoDisabledAt: "2026-12-15T00:00:00.000Z",
      }),
    ).toBe("auto-disabled");
  });
});

describe("formatWebhookEventFilter", () => {
  it("treats an empty filter as all events", () => {
    expect(formatWebhookEventFilter([])).toBe("All events");
    expect(formatWebhookEventFilter(["escrow.funded"])).toBe("Funded");
    expect(
      formatWebhookEventFilter(["escrow.funded", "escrow.released"]),
    ).toBe("2 events · Funded, Released");
  });
});

describe("isPreviousSecretStillValid", () => {
  it("is true only while the expiry is in the future", () => {
    const now = new Date("2026-12-16T12:00:00.000Z");
    expect(
      isPreviousSecretStillValid("2026-12-17T12:00:00.000Z", now),
    ).toBe(true);
    expect(
      isPreviousSecretStillValid("2026-12-15T12:00:00.000Z", now),
    ).toBe(false);
    expect(isPreviousSecretStillValid(null, now)).toBe(false);
  });
});

describe("isWebhooksNotEnabledError", () => {
  it("decides by code rather than treating every 404 as missing", () => {
    const disabled = new Error("off") as ApiError;
    disabled.status = 404;
    disabled.detail = "off";
    disabled.code = "WEBHOOKS_NOT_ENABLED";

    const missing = new Error("missing") as ApiError;
    missing.status = 404;
    missing.detail = "missing";
    missing.code = "PLATFORM_NOT_FOUND";

    expect(isWebhooksNotEnabledError(disabled)).toBe(true);
    expect(isWebhooksNotEnabledError(missing)).toBe(false);
  });
});

describe("getWebhookAdminErrorDetail", () => {
  it("explains that webhook admin routes need a session", () => {
    const error = new Error("forbidden") as ApiError;
    error.status = 403;
    error.detail = "forbidden";
    error.code = WEBHOOK_SESSION_REQUIRED_CODE;

    expect(getWebhookAdminErrorDetail(error)).toMatch(/require your session/);
  });
});

describe("webhook payload builders", () => {
  it("sends an empty event list when all events are selected", () => {
    expect(
      buildCreateWebhookEndpointPayload({
        url: "https://example.com/hooks",
        description: "  ",
        allEvents: true,
        eventNames: ["escrow.funded"],
      }),
    ).toEqual({
      url: "https://example.com/hooks",
      eventNames: [],
    });
  });

  it("patches only changed fields and clears description with null", () => {
    expect(
      buildUpdateWebhookEndpointPatch(endpoint, {
        url: endpoint.url,
        description: "",
        allEvents: false,
        eventNames: ["escrow.released", "escrow.funded"],
      }),
    ).toEqual({ description: null });

    expect(
      buildUpdateWebhookEndpointPatch(endpoint, {
        url: "https://example.com/other",
        description: "Ops",
        allEvents: true,
        eventNames: [],
      }),
    ).toEqual({
      url: "https://example.com/other",
      eventNames: [],
    });
  });
});
