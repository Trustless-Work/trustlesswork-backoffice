import {
  parseWebhookEndpoint,
  parseWebhookEndpointList,
  parseWebhookEndpointWithSecret,
} from "@/features/webhooks/schemas/webhook-endpoint.schema";
import type {
  CreateWebhookEndpointInput,
  UpdateWebhookEndpointInput,
  WebhookEndpoint,
  WebhookEndpointWithSecret,
} from "@/features/webhooks/types/webhook.types";
import http from "@/lib/http";
import type { NetworkType } from "@/types/network.entity";

function networkHeaders(network: NetworkType) {
  return { headers: { "x-network": network } };
}

function endpointsPath(platformId: string): string {
  return `/core/platforms/${encodeURIComponent(platformId)}/webhook-endpoints`;
}

function endpointPath(platformId: string, endpointId: string): string {
  return `${endpointsPath(platformId)}/${encodeURIComponent(endpointId)}`;
}

export class WebhookService {
  async listEndpoints(
    platformId: string,
    network: NetworkType,
  ): Promise<WebhookEndpoint[]> {
    const { data } = await http.get<unknown>(
      endpointsPath(platformId),
      networkHeaders(network),
    );
    return parseWebhookEndpointList(data);
  }

  async createEndpoint(
    platformId: string,
    payload: CreateWebhookEndpointInput,
    network: NetworkType,
  ): Promise<WebhookEndpointWithSecret> {
    const { data } = await http.post<unknown>(
      endpointsPath(platformId),
      payload,
      networkHeaders(network),
    );
    return parseWebhookEndpointWithSecret(data);
  }

  async updateEndpoint(
    platformId: string,
    endpointId: string,
    payload: UpdateWebhookEndpointInput,
    network: NetworkType,
  ): Promise<WebhookEndpoint> {
    const { data } = await http.patch<unknown>(
      endpointPath(platformId, endpointId),
      payload,
      networkHeaders(network),
    );
    return parseWebhookEndpoint(data);
  }

  async rotateSecret(
    platformId: string,
    endpointId: string,
    network: NetworkType,
  ): Promise<WebhookEndpointWithSecret> {
    const { data } = await http.post<unknown>(
      `${endpointPath(platformId, endpointId)}/rotate-secret`,
      undefined,
      networkHeaders(network),
    );
    return parseWebhookEndpointWithSecret(data);
  }

  async deleteEndpoint(
    platformId: string,
    endpointId: string,
    network: NetworkType,
  ): Promise<void> {
    await http.delete(endpointPath(platformId, endpointId), networkHeaders(network));
  }
}

export const webhookService = new WebhookService();
