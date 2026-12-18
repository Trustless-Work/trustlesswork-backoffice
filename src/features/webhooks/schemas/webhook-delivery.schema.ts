import { z } from "zod/v3";
import {
  WEBHOOK_DELIVERY_ERROR_CODES,
  WEBHOOK_DELIVERY_STATUSES,
  WEBHOOK_DELIVERY_TRIGGERS,
} from "@/features/webhooks/constants/webhook.constants";
import type {
  WebhookDeliveryAttempt,
  WebhookDeliveryDetail,
  WebhookDeliverySummary,
  WebhookJsonValue,
} from "@/features/webhooks/types/webhook.types";
import { keysetPageSchema } from "@/lib/schemas/keyset-page.schema";
import type { KeysetPage } from "@/types/pagination.entity";

const isoDateTimeSchema = z.string().min(1);

export const webhookJsonValueSchema: z.ZodType<WebhookJsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(webhookJsonValueSchema),
    z.record(webhookJsonValueSchema),
  ]),
);

export const webhookDeliveryAttemptSchema: z.ZodType<WebhookDeliveryAttempt> =
  z.object({
    attemptedAt: isoDateTimeSchema,
    trigger: z.enum(WEBHOOK_DELIVERY_TRIGGERS),
    payload: webhookJsonValueSchema,
    responseStatus: z.number().nullable(),
    responseBody: z.string().nullable(),
    errorCode: z.enum(WEBHOOK_DELIVERY_ERROR_CODES).nullable(),
    durationMs: z.number(),
  });

export const webhookDeliverySummarySchema: z.ZodType<WebhookDeliverySummary> =
  z.object({
    id: z.string().min(1),
    eventId: z.string().min(1),
    eventName: z.string().min(1),
    contractId: z.string().min(1),
    status: z.enum(WEBHOOK_DELIVERY_STATUSES),
    attemptCount: z.number().int().nonnegative(),
    lastResponseStatus: z.number().nullable(),
    nextAttemptAt: isoDateTimeSchema.nullable(),
    createdAt: isoDateTimeSchema,
  });

export const webhookDeliveryDetailSchema: z.ZodType<WebhookDeliveryDetail> =
  webhookDeliverySummarySchema.and(
    z.object({
      attempts: z.array(webhookDeliveryAttemptSchema),
    }),
  );

function withAttempts(data: unknown): unknown {
  if (
    typeof data === "object" &&
    data !== null &&
    !Array.isArray(data) &&
    !("attempts" in data)
  ) {
    return { ...data, attempts: [] };
  }

  return data;
}

export function parseWebhookDeliveryPage(
  data: unknown,
): KeysetPage<WebhookDeliverySummary> {
  const parsed = keysetPageSchema(webhookDeliverySummarySchema).safeParse(data);
  if (!parsed.success) {
    throw new Error("Invalid webhook delivery list response");
  }
  return parsed.data;
}

export function parseWebhookDeliveryDetail(
  data: unknown,
): WebhookDeliveryDetail {
  const parsed = webhookDeliveryDetailSchema.safeParse(withAttempts(data));
  if (!parsed.success) {
    throw new Error("Invalid webhook delivery response");
  }
  return parsed.data;
}
