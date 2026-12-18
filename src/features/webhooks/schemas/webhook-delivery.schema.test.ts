import { describe, expect, it } from "vitest";
import {
  parseWebhookDeliveryDetail,
  parseWebhookDeliveryPage,
} from "@/features/webhooks/schemas/webhook-delivery.schema";

const summary = {
  id: "delivery-1",
  eventId: "event-1",
  eventName: "escrow.funded",
  contractId: "CB3KEXAMPLE",
  status: "retrying",
  attemptCount: 1,
  lastResponseStatus: 503,
  nextAttemptAt: "2026-12-17T15:05:14.201Z",
  createdAt: "2026-12-17T15:04:06.480Z",
};

const attempt = {
  attemptedAt: "2026-12-17T15:04:09.512Z",
  trigger: "automatic",
  payload: { id: "event-1", type: "escrow.funded", data: {} },
  responseStatus: 503,
  responseBody: "upstream unavailable",
  errorCode: "HTTP_ERROR",
  durationMs: 184,
};

describe("parseWebhookDeliveryPage", () => {
  it("reads a keyset page of deliveries", () => {
    const page = parseWebhookDeliveryPage({
      data: [summary],
      hasMore: true,
      nextCursor: "cursor-2",
    });

    expect(page.data).toEqual([summary]);
    expect(page.hasMore).toBe(true);
    expect(page.nextCursor).toBe("cursor-2");
  });

  it("rejects an unknown delivery status", () => {
    expect(() =>
      parseWebhookDeliveryPage({
        data: [{ ...summary, status: "queued" }],
        hasMore: false,
        nextCursor: null,
      }),
    ).toThrow("Invalid webhook delivery list response");
  });
});

describe("parseWebhookDeliveryDetail", () => {
  it("reads attempts, including a null error code on success", () => {
    const detail = parseWebhookDeliveryDetail({
      ...summary,
      status: "succeeded",
      attempts: [{ ...attempt, errorCode: null, responseStatus: 200 }],
    });

    expect(detail.attempts).toHaveLength(1);
    expect(detail.attempts[0]?.errorCode).toBeNull();
    expect(detail.attempts[0]?.responseBody).toBe("upstream unavailable");
  });

  it("treats a missing attempts array as empty", () => {
    const detail = parseWebhookDeliveryDetail(summary);
    expect(detail.attempts).toEqual([]);
  });

  it("rejects an unknown error code", () => {
    expect(() =>
      parseWebhookDeliveryDetail({
        ...summary,
        attempts: [{ ...attempt, errorCode: "UNKNOWN" }],
      }),
    ).toThrow("Invalid webhook delivery response");
  });
});
