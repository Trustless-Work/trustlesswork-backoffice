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
});
