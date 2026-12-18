import type { WebhookEventName } from "@/features/webhooks/constants/webhook-events";
import { WEBHOOK_EVENTS } from "@/features/webhooks/constants/webhook-events";
import {
  WEBHOOK_SESSION_REQUIRED_CODE,
  WEBHOOKS_NOT_ENABLED_CODE,
} from "@/features/webhooks/constants/webhook.constants";
import type { WebhookEndpointFormData } from "@/features/webhooks/schemas/webhook-endpoint.schema";
import type {
  CreateWebhookEndpointInput,
  UpdateWebhookEndpointInput,
  WebhookEndpoint,
  WebhookEndpointStatus,
} from "@/features/webhooks/types/webhook.types";
import { parseApiError } from "@/lib/api-error";
import type { NetworkType } from "@/types/network.entity";

export function getWebhookNetworkLabel(network: NetworkType): string {
  return network === "mainnet" ? "Mainnet" : "Testnet";
}

export function getWebhookEndpointStatus(
  endpoint: WebhookEndpoint,
): WebhookEndpointStatus {
  if (endpoint.active) {
    return "active";
  }

  if (endpoint.autoDisabledAt) {
    return "auto-disabled";
  }

  return "disabled";
}

export function isPreviousSecretStillValid(
  expiresAt: string | null,
  now: Date = new Date(),
): boolean {
  if (!expiresAt) {
    return false;
  }

  const date = new Date(expiresAt);
  return !Number.isNaN(date.getTime()) && date.getTime() > now.getTime();
}

export function formatWebhookEventFilter(
  eventNames: readonly WebhookEventName[],
): string {
  if (eventNames.length === 0) {
    return "All events";
  }

  const labels = eventNames.map((name) => {
    const event = WEBHOOK_EVENTS.find((item) => item.name === name);
    return event?.label ?? name;
  });

  if (labels.length === 1) {
    return labels[0] ?? eventNames[0] ?? "All events";
  }

  return `${labels.length} events · ${labels.join(", ")}`;
}

export function isWebhooksNotEnabledError(error: unknown): boolean {
  return parseApiError(error).code === WEBHOOKS_NOT_ENABLED_CODE;
}

export function getWebhookAdminErrorDetail(error: unknown): string {
  const parsed = parseApiError(error);
  if (parsed.code === WEBHOOK_SESSION_REQUIRED_CODE) {
    return "Sign in to manage webhooks. Endpoint and delivery changes require your session.";
  }
  return parsed.detail;
}

export function emptyWebhookEndpointFormValues(): WebhookEndpointFormData {
  return {
    url: "",
    description: "",
    allEvents: true,
    eventNames: [],
  };
}

export function formValuesFromEndpoint(
  endpoint: WebhookEndpoint,
): WebhookEndpointFormData {
  return {
    url: endpoint.url,
    description: endpoint.description ?? "",
    allEvents: endpoint.eventNames.length === 0,
    eventNames: [...endpoint.eventNames],
  };
}

export function buildCreateWebhookEndpointPayload(
  values: WebhookEndpointFormData,
): CreateWebhookEndpointInput {
  const description = values.description.trim();

  return {
    url: values.url.trim(),
    ...(description ? { description } : {}),
    eventNames: values.allEvents ? [] : values.eventNames,
  };
}

function sameEventNames(
  left: readonly WebhookEventName[],
  right: readonly WebhookEventName[],
): boolean {
  if (left.length !== right.length) {
    return false;
  }

  const sortedLeft = [...left].sort();
  const sortedRight = [...right].sort();
  return sortedLeft.every((name, index) => name === sortedRight[index]);
}

export function buildUpdateWebhookEndpointPatch(
  current: WebhookEndpoint,
  values: WebhookEndpointFormData,
): UpdateWebhookEndpointInput {
  const patch: UpdateWebhookEndpointInput = {};
  const url = values.url.trim();
  const description = values.description.trim();
  const nextDescription = description.length > 0 ? description : null;
  const nextEvents = values.allEvents ? [] : [...values.eventNames];

  if (url !== current.url) {
    patch.url = url;
  }

  if ((current.description ?? "") !== description) {
    patch.description = nextDescription;
  }

  if (!sameEventNames(current.eventNames, nextEvents)) {
    patch.eventNames = nextEvents;
  }

  return patch;
}
