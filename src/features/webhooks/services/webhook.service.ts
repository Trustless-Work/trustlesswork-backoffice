import {
  parseWebhookDeliveryDetail,
  parseWebhookDeliveryPage,
} from "@/features/webhooks/schemas/webhook-delivery.schema";
import {
  parseWebhookEndpoint,
  parseWebhookEndpointList,
  parseWebhookEndpointWithSecret,
} from "@/features/webhooks/schemas/webhook-endpoint.schema";
import type {
  CreateWebhookEndpointInput,
  ListWebhookDeliveriesParams,
  UpdateWebhookEndpointInput,
  WebhookDeliveryDetail,
  WebhookDeliverySummary,
  WebhookEndpoint,
  WebhookEndpointWithSecret,
} from "@/features/webhooks/types/webhook.types";
import http from "@/lib/http";
import type { NetworkType } from "@/types/network.entity";
import type { KeysetPage } from "@/types/pagination.entity";

function networkHeaders(network: NetworkType) {
  return { headers: { "x-network": network } };
}

function endpointsPath(platformId: string): string {
  return `/core/platforms/${encodeURIComponent(platformId)}/webhook-endpoints`;
}

function endpointPath(platformId: string, endpointId: string): string {
  return `${endpointsPath(platformId)}/${encodeURIComponent(endpointId)}`;
}

function deliveryPath(
  platformId: string,
  endpointId: string,
  deliveryId: string,
): string {
  return `${endpointPath(platformId, endpointId)}/deliveries/${encodeURIComponent(deliveryId)}`;
}

function buildDeliveryQuery(params: ListWebhookDeliveriesParams = {}): string {
  const searchParams = new URLSearchParams();

  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  if (params.cursor) {
    searchParams.set("cursor", params.cursor);
  }

  if (params.status) {
    searchParams.set("status", params.status);
  }

  if (params.eventName) {
    searchParams.set("eventName", params.eventName);
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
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

  async listDeliveries(
    platformId: string,
    endpointId: string,
    network: NetworkType,
    params: ListWebhookDeliveriesParams = {},
  ): Promise<KeysetPage<WebhookDeliverySummary>> {
    const { data } = await http.get<unknown>(
      `${endpointPath(platformId, endpointId)}/deliveries${buildDeliveryQuery(params)}`,
      networkHeaders(network),
    );
    return parseWebhookDeliveryPage(data);
  }

  async getDelivery(
    platformId: string,
    endpointId: string,
    deliveryId: string,
    network: NetworkType,
  ): Promise<WebhookDeliveryDetail> {
    const { data } = await http.get<unknown>(
      deliveryPath(platformId, endpointId, deliveryId),
      networkHeaders(network),
    );
    return parseWebhookDeliveryDetail(data);
  }

  async retryDelivery(
    platformId: string,
    endpointId: string,
    deliveryId: string,
    network: NetworkType,
  ): Promise<WebhookDeliveryDetail> {
    const { data } = await http.post<unknown>(
      `${deliveryPath(platformId, endpointId, deliveryId)}/retry`,
      undefined,
      networkHeaders(network),
    );
    return parseWebhookDeliveryDetail(data);
  }
}

export const webhookService = new WebhookService();
