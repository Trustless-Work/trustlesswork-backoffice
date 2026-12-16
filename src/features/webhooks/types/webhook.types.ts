import type { EntityId, IsoDateTimeString } from "@/types";
import type { WebhookEventName } from "@/features/webhooks/constants/webhook-events";

export type WebhookEndpointStatus = "active" | "disabled" | "auto-disabled";

export interface WebhookEndpoint {
  id: EntityId;
  platformId: EntityId;
  url: string;
  description: string | null;
  eventNames: WebhookEventName[];
  active: boolean;
  secretPreview: string;
  previousSecretExpiresAt: IsoDateTimeString | null;
  autoDisabledAt: IsoDateTimeString | null;
  lastSuccessAt: IsoDateTimeString | null;
  lastFailureAt: IsoDateTimeString | null;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
}

export interface WebhookEndpointWithSecret extends WebhookEndpoint {
  secret: string;
}

export interface CreateWebhookEndpointInput {
  url: string;
  description?: string;
  eventNames?: WebhookEventName[];
}

export interface UpdateWebhookEndpointInput {
  url?: string;
  description?: string | null;
  eventNames?: WebhookEventName[];
  active?: boolean;
}

export type RevealedWebhookSecret = {
  secret: string;
  previousSecretExpiresAt: IsoDateTimeString | null;
  reason: "created" | "rotated";
};
