import { isWebhookEventName } from "@/features/webhooks/constants/webhook-events";
import {
  WEBHOOK_DELIVERY_NOT_FOUND_CODE,
  WEBHOOK_DELIVERY_NOT_RETRYABLE_CODE,
  WEBHOOK_DELIVERY_STATUSES,
  WEBHOOK_ENDPOINT_DISABLED_CODE,
  WEBHOOK_RATE_LIMITED_CODE,
  WEBHOOK_SESSION_REQUIRED_CODE,
} from "@/features/webhooks/constants/webhook.constants";
import type {
  WebhookDeliveryErrorCode,
  WebhookDeliveryStatus,
  WebhookDeliveryTrigger,
  WebhookJsonValue,
} from "@/features/webhooks/types/webhook.types";
import {
  formatWebhookEventFilter,
  getWebhookAdminErrorDetail,
} from "@/features/webhooks/utils/webhook-endpoint.helper";
import { parseApiError } from "@/lib/api-error";

const STATUS_LABELS: Record<WebhookDeliveryStatus, string> = {
  pending: "Pending",
  retrying: "Retrying",
  succeeded: "Succeeded",
  failed: "Failed",
  cancelled: "Cancelled",
};

const TRIGGER_LABELS: Record<WebhookDeliveryTrigger, string> = {
  automatic: "Automatic",
  manual: "Manual",
};

const ERROR_LABELS: Record<WebhookDeliveryErrorCode, string> = {
  TIMEOUT: "Timed out",
  DNS: "DNS lookup failed",
  TLS: "TLS error",
  CONNECTION: "Connection failed",
  BLOCKED_URL: "Blocked URL",
  REDIRECT: "Redirect",
  HTTP_ERROR: "HTTP error",
};

export function isWebhookDeliveryStatus(
  value: string,
): value is WebhookDeliveryStatus {
  return (WEBHOOK_DELIVERY_STATUSES as readonly string[]).includes(value);
}

export function getWebhookDeliveryStatusLabel(
  status: WebhookDeliveryStatus,
): string {
  return STATUS_LABELS[status];
}

export function getWebhookDeliveryTriggerLabel(
  trigger: WebhookDeliveryTrigger,
): string {
  return TRIGGER_LABELS[trigger];
}

export function getWebhookDeliveryErrorLabel(
  errorCode: WebhookDeliveryErrorCode,
): string {
  return ERROR_LABELS[errorCode];
}

export function formatWebhookDeliveryEventName(eventName: string): string {
  if (isWebhookEventName(eventName)) {
    return formatWebhookEventFilter([eventName]);
  }
  return eventName;
}

export function isWebhookDeliveryRetryable(
  status: WebhookDeliveryStatus,
): boolean {
  return status === "failed" || status === "cancelled";
}

export function formatWebhookPayload(payload: WebhookJsonValue): string {
  try {
    const text = JSON.stringify(payload, null, 2);
    return typeof text === "string" ? text : "";
  } catch {
    return "";
  }
}

export function formatWebhookDuration(durationMs: number): string {
  return `${durationMs} ms`;
}

export function getWebhookDeliveryRetryErrorDetail(error: unknown): string {
  const parsed = parseApiError(error);

  switch (parsed.code) {
    case WEBHOOK_DELIVERY_NOT_FOUND_CODE:
      return "This delivery no longer exists. The list was refreshed.";
    case WEBHOOK_DELIVERY_NOT_RETRYABLE_CODE:
      return "This delivery cannot be retried yet. Only failed or cancelled deliveries can be sent again, and each one waits 5 seconds between retries.";
    case WEBHOOK_ENDPOINT_DISABLED_CODE:
      return "Enable this endpoint before retrying a delivery.";
    case WEBHOOK_RATE_LIMITED_CODE:
      return "This endpoint has had too many retries. Wait a minute and try again.";
    case WEBHOOK_SESSION_REQUIRED_CODE:
      return getWebhookAdminErrorDetail(error);
    default:
      return parsed.detail;
  }
}
