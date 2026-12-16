import { describe, expect, it } from "vitest";
import {
  parseWebhookEndpointList,
  parseWebhookEndpointWithSecret,
  webhookEndpointFormSchema,
  webhookEndpointSchema,
} from "@/features/webhooks/schemas/webhook-endpoint.schema";

const validEndpoint = {
  id: "endpoint-1",
  platformId: "platform-1",
  url: "https://example.com/webhooks",
  description: "Production receiver",
  eventNames: ["escrow.funded"],
  active: true,
  secretPreview: "whsec_...Zk1w",
  previousSecretExpiresAt: null,
  autoDisabledAt: null,
  lastSuccessAt: null,
  lastFailureAt: null,
  createdAt: "2026-12-14T12:00:00.000Z",
  updatedAt: "2026-12-14T12:00:00.000Z",
};

describe("webhookEndpointSchema", () => {
  it("accepts a complete endpoint payload", () => {
    const result = webhookEndpointSchema.safeParse(validEndpoint);
    expect(result.success).toBe(true);
  });

  it("rejects unknown event names", () => {
    const result = webhookEndpointSchema.safeParse({
      ...validEndpoint,
      eventNames: ["escrow.unknown"],
    });
    expect(result.success).toBe(false);
  });
});

describe("parseWebhookEndpointList", () => {
  it("reads the unpaginated data envelope", () => {
    const endpoints = parseWebhookEndpointList({ data: [validEndpoint] });
    expect(endpoints).toHaveLength(1);
    expect(endpoints[0]?.id).toBe("endpoint-1");
  });
});

describe("parseWebhookEndpointWithSecret", () => {
  it("requires the full secret on create and rotate responses", () => {
    const withSecret = parseWebhookEndpointWithSecret({
      ...validEndpoint,
      secret: "whsec_full_secret",
    });
    expect(withSecret.secret).toBe("whsec_full_secret");
  });

  it("rejects a payload without the full secret", () => {
    expect(() => parseWebhookEndpointWithSecret(validEndpoint)).toThrow(
      "Invalid webhook endpoint secret response",
    );
  });
});

describe("webhookEndpointFormSchema", () => {
  it("accepts an https URL with all events", () => {
    const result = webhookEndpointFormSchema.safeParse({
      url: "  https://hooks.example.com/tw  ",
      description: "  Ops  ",
      allEvents: true,
      eventNames: [],
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.url).toBe("https://hooks.example.com/tw");
      expect(result.data.description).toBe("Ops");
    }
  });

  it("rejects http URLs, local targets, and empty custom filters", () => {
    const httpUrl = webhookEndpointFormSchema.safeParse({
      url: "http://example.com",
      description: "",
      allEvents: true,
      eventNames: [],
    });
    const localUrl = webhookEndpointFormSchema.safeParse({
      url: "https://localhost/webhooks",
      description: "",
      allEvents: true,
      eventNames: [],
    });
    const emptyFilter = webhookEndpointFormSchema.safeParse({
      url: "https://example.com",
      description: "",
      allEvents: false,
      eventNames: [],
    });

    expect(httpUrl.success).toBe(false);
    expect(localUrl.success).toBe(false);
    expect(emptyFilter.success).toBe(false);
  });
});
