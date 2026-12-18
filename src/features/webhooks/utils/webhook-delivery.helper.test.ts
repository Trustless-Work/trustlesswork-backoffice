import { describe, expect, it } from "vitest";
import {
  WEBHOOK_DELIVERY_NOT_RETRYABLE_CODE,
  WEBHOOK_ENDPOINT_DISABLED_CODE,
  WEBHOOK_RATE_LIMITED_CODE,
  WEBHOOK_SESSION_REQUIRED_CODE,
} from "@/features/webhooks/constants/webhook.constants";
import {
  formatWebhookPayload,
  getWebhookDeliveryRetryErrorDetail,
  isWebhookDeliveryRetryable,
} from "@/features/webhooks/utils/webhook-delivery.helper";
import type { ApiError } from "@/lib/api-error";

function apiError(code: string, detail = "Request failed"): ApiError {
  const error = new Error(detail) as ApiError;
  error.status = 409;
  error.code = code;
  error.detail = detail;
  return error;
}

describe("isWebhookDeliveryRetryable", () => {
  it("allows retry only for failed and cancelled deliveries", () => {
    expect(isWebhookDeliveryRetryable("failed")).toBe(true);
    expect(isWebhookDeliveryRetryable("cancelled")).toBe(true);
    expect(isWebhookDeliveryRetryable("pending")).toBe(false);
    expect(isWebhookDeliveryRetryable("retrying")).toBe(false);
    expect(isWebhookDeliveryRetryable("succeeded")).toBe(false);
  });
});

describe("formatWebhookPayload", () => {
  it("pretty-prints the attempt payload as JSON", () => {
    expect(formatWebhookPayload({ type: "escrow.funded" })).toBe(
      '{\n  "type": "escrow.funded"\n}',
    );
    expect(formatWebhookPayload(null)).toBe("null");
  });
});

describe("getWebhookDeliveryRetryErrorDetail", () => {
  it("maps retry conflicts to specific copy", () => {
    expect(
      getWebhookDeliveryRetryErrorDetail(
        apiError(WEBHOOK_DELIVERY_NOT_RETRYABLE_CODE),
      ),
    ).toMatch(/5 seconds/);
    expect(
      getWebhookDeliveryRetryErrorDetail(
        apiError(WEBHOOK_ENDPOINT_DISABLED_CODE),
      ),
    ).toMatch(/Enable this endpoint/);
    expect(
      getWebhookDeliveryRetryErrorDetail(apiError(WEBHOOK_RATE_LIMITED_CODE)),
    ).toMatch(/Wait a minute/);
  });

  it("explains that a session is required", () => {
    expect(
      getWebhookDeliveryRetryErrorDetail(
        apiError(WEBHOOK_SESSION_REQUIRED_CODE, "session required"),
      ),
    ).toMatch(/require your session/);
  });
});
