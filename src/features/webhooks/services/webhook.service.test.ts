import { beforeEach, describe, expect, it, vi } from "vitest";
import http from "@/lib/http";
import { webhookService } from "@/features/webhooks/services/webhook.service";

vi.mock("@/lib/http", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const endpoint = {
  id: "endpoint-1",
  platformId: "platform-1",
  url: "https://example.com/webhooks",
  description: null,
  eventNames: [],
  active: true,
  secretPreview: "whsec_...Zk1w",
  previousSecretExpiresAt: null,
  autoDisabledAt: null,
  lastSuccessAt: null,
  lastFailureAt: null,
  createdAt: "2026-12-14T12:00:00.000Z",
  updatedAt: "2026-12-14T12:00:00.000Z",
};

describe("WebhookService", () => {
  beforeEach(() => {
    vi.mocked(http.get).mockReset();
    vi.mocked(http.post).mockReset();
    vi.mocked(http.patch).mockReset();
    vi.mocked(http.delete).mockReset();
  });

  it("lists endpoints for a platform and network without pagination", async () => {
    vi.mocked(http.get).mockResolvedValue({ data: { data: [endpoint] } });

    const result = await webhookService.listEndpoints("platform 1", "testnet");

    expect(http.get).toHaveBeenCalledWith(
      "/core/platforms/platform%201/webhook-endpoints",
      { headers: { "x-network": "testnet" } },
    );
    expect(result).toEqual([endpoint]);
  });

  it("creates an endpoint and returns the full secret", async () => {
    vi.mocked(http.post).mockResolvedValue({
      data: { ...endpoint, secret: "whsec_full" },
    });

    const result = await webhookService.createEndpoint(
      "platform-1",
      { url: "https://example.com/webhooks", eventNames: [] },
      "mainnet",
    );

    expect(http.post).toHaveBeenCalledWith(
      "/core/platforms/platform-1/webhook-endpoints",
      { url: "https://example.com/webhooks", eventNames: [] },
      { headers: { "x-network": "mainnet" } },
    );
    expect(result.secret).toBe("whsec_full");
  });

  it("patches only the fields that were sent", async () => {
    vi.mocked(http.patch).mockResolvedValue({
      data: { ...endpoint, active: false },
    });

    await webhookService.updateEndpoint(
      "platform-1",
      "endpoint/1",
      { active: false },
      "testnet",
    );

    expect(http.patch).toHaveBeenCalledWith(
      "/core/platforms/platform-1/webhook-endpoints/endpoint%2F1",
      { active: false },
      { headers: { "x-network": "testnet" } },
    );
  });

  it("rotates a secret without a request body", async () => {
    vi.mocked(http.post).mockResolvedValue({
      data: {
        ...endpoint,
        secret: "whsec_rotated",
        previousSecretExpiresAt: "2026-12-17T12:00:00.000Z",
      },
    });

    const result = await webhookService.rotateSecret(
      "platform-1",
      "endpoint-1",
      "testnet",
    );

    expect(http.post).toHaveBeenCalledWith(
      "/core/platforms/platform-1/webhook-endpoints/endpoint-1/rotate-secret",
      undefined,
      { headers: { "x-network": "testnet" } },
    );
    expect(result.secret).toBe("whsec_rotated");
  });

  it("deletes an endpoint", async () => {
    vi.mocked(http.delete).mockResolvedValue({});

    await webhookService.deleteEndpoint(
      "platform-1",
      "endpoint-1",
      "testnet",
    );

    expect(http.delete).toHaveBeenCalledWith(
      "/core/platforms/platform-1/webhook-endpoints/endpoint-1",
      { headers: { "x-network": "testnet" } },
    );
  });

  it("lists deliveries with status, event, and cursor filters", async () => {
    vi.mocked(http.get).mockResolvedValue({
      data: {
        data: [],
        hasMore: false,
        nextCursor: null,
      },
    });

    const page = await webhookService.listDeliveries(
      "platform 1",
      "endpoint/1",
      "testnet",
      {
        limit: 25,
        cursor: "cursor-2",
        status: "failed",
        eventName: "escrow.funded",
      },
    );

    expect(http.get).toHaveBeenCalledWith(
      "/core/platforms/platform%201/webhook-endpoints/endpoint%2F1/deliveries?limit=25&cursor=cursor-2&status=failed&eventName=escrow.funded",
      { headers: { "x-network": "testnet" } },
    );
    expect(page.data).toEqual([]);
  });

  it("loads one delivery with its attempts", async () => {
    vi.mocked(http.get).mockResolvedValue({
      data: {
        id: "delivery-1",
        eventId: "event-1",
        eventName: "escrow.funded",
        contractId: "CB3KEXAMPLE",
        status: "failed",
        attemptCount: 1,
        lastResponseStatus: 503,
        nextAttemptAt: null,
        createdAt: "2026-12-17T15:04:06.480Z",
        attempts: [],
      },
    });

    const delivery = await webhookService.getDelivery(
      "platform-1",
      "endpoint-1",
      "delivery/1",
      "mainnet",
    );

    expect(http.get).toHaveBeenCalledWith(
      "/core/platforms/platform-1/webhook-endpoints/endpoint-1/deliveries/delivery%2F1",
      { headers: { "x-network": "mainnet" } },
    );
    expect(delivery.id).toBe("delivery-1");
    expect(delivery.attempts).toEqual([]);
  });

  it("queues a manual retry and returns the delivery", async () => {
    vi.mocked(http.post).mockResolvedValue({
      data: {
        id: "delivery-1",
        eventId: "event-1",
        eventName: "escrow.funded",
        contractId: "CB3KEXAMPLE",
        status: "pending",
        attemptCount: 1,
        lastResponseStatus: 503,
        nextAttemptAt: null,
        createdAt: "2026-12-17T15:04:06.480Z",
      },
    });

    const delivery = await webhookService.retryDelivery(
      "platform-1",
      "endpoint-1",
      "delivery-1",
      "testnet",
    );

    expect(http.post).toHaveBeenCalledWith(
      "/core/platforms/platform-1/webhook-endpoints/endpoint-1/deliveries/delivery-1/retry",
      undefined,
      { headers: { "x-network": "testnet" } },
    );
    expect(delivery.status).toBe("pending");
  });
});
