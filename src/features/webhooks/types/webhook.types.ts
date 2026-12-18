import type { WebhookEventName } from "@/features/webhooks/constants/webhook-events";
import type {
  WEBHOOK_DELIVERY_ERROR_CODES,
  WEBHOOK_DELIVERY_STATUSES,
  WEBHOOK_DELIVERY_TRIGGERS,
} from "@/features/webhooks/constants/webhook.constants";
import type { EntityId, IsoDateTimeString } from "@/types";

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

export type WebhookDeliveryStatus = (typeof WEBHOOK_DELIVERY_STATUSES)[number];

export type WebhookDeliveryTrigger = (typeof WEBHOOK_DELIVERY_TRIGGERS)[number];

export type WebhookDeliveryErrorCode =
  (typeof WEBHOOK_DELIVERY_ERROR_CODES)[number];

export type WebhookDeliveryFilters = {
  status?: WebhookDeliveryStatus;
  eventName?: WebhookEventName;
};

export interface ListWebhookDeliveriesParams extends WebhookDeliveryFilters {
  limit?: number;
  cursor?: string;
}

export interface WebhookDeliverySummary {
  id: EntityId;
  eventId: EntityId;
  eventName: string;
  contractId: string;
  status: WebhookDeliveryStatus;
  attemptCount: number;
  lastResponseStatus: number | null;
  nextAttemptAt: IsoDateTimeString | null;
  createdAt: IsoDateTimeString;
}

export type WebhookJsonValue =
  | string
  | number
  | boolean
  | null
  | WebhookJsonValue[]
  | { [key: string]: WebhookJsonValue };

export interface WebhookDeliveryAttempt {
  attemptedAt: IsoDateTimeString;
  trigger: WebhookDeliveryTrigger;
  payload: WebhookJsonValue;
  responseStatus: number | null;
  responseBody: string | null;
  errorCode: WebhookDeliveryErrorCode | null;
  durationMs: number;
}

export interface WebhookDeliveryDetail extends WebhookDeliverySummary {
  attempts: WebhookDeliveryAttempt[];
}
