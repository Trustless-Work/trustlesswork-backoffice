import { z } from "zod/v3";
import { WEBHOOK_EVENT_NAMES } from "@/features/webhooks/constants/webhook-events";
import { WEBHOOK_DESCRIPTION_MAX_LENGTH } from "@/features/webhooks/constants/webhook.constants";
import { getWebhookUrlFormIssue } from "@/features/webhooks/utils/webhook-url.helper";
import type {
  WebhookEndpoint,
  WebhookEndpointWithSecret,
} from "@/features/webhooks/types/webhook.types";

export const webhookEventNameSchema = z.enum(WEBHOOK_EVENT_NAMES);

const isoDateTimeSchema = z.string().min(1);

export const webhookEndpointSchema: z.ZodType<WebhookEndpoint> = z.object({
  id: z.string().min(1),
  platformId: z.string().min(1),
  url: z.string().min(1),
  description: z.string().nullable(),
  eventNames: z.array(webhookEventNameSchema),
  active: z.boolean(),
  secretPreview: z.string().min(1),
  previousSecretExpiresAt: isoDateTimeSchema.nullable(),
  autoDisabledAt: isoDateTimeSchema.nullable(),
  lastSuccessAt: isoDateTimeSchema.nullable(),
  lastFailureAt: isoDateTimeSchema.nullable(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});

export const webhookEndpointWithSecretSchema: z.ZodType<WebhookEndpointWithSecret> =
  webhookEndpointSchema.and(
    z.object({
      secret: z.string().min(1),
    }),
  );

export const webhookEndpointListSchema = z.object({
  data: z.array(webhookEndpointSchema),
});

export const webhookEndpointFormSchema = z
  .object({
    url: z.string().trim().superRefine((value, context) => {
      const issue = getWebhookUrlFormIssue(value);
      if (issue) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: issue,
        });
      }
    }),
    description: z
      .string()
      .trim()
      .max(
        WEBHOOK_DESCRIPTION_MAX_LENGTH,
        `Description must be ${WEBHOOK_DESCRIPTION_MAX_LENGTH} characters or less`,
      ),
    allEvents: z.boolean(),
    eventNames: z.array(webhookEventNameSchema),
  })
  .superRefine((values, context) => {
    if (!values.allEvents && values.eventNames.length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["eventNames"],
        message: "Select at least one event, or enable All events.",
      });
    }
  });

export type WebhookEndpointFormData = z.infer<typeof webhookEndpointFormSchema>;

export function parseWebhookEndpointList(data: unknown): WebhookEndpoint[] {
  const parsed = webhookEndpointListSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error("Invalid webhook endpoint list response");
  }
  return parsed.data.data;
}

export function parseWebhookEndpoint(data: unknown): WebhookEndpoint {
  const parsed = webhookEndpointSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error("Invalid webhook endpoint response");
  }
  return parsed.data;
}

export function parseWebhookEndpointWithSecret(
  data: unknown,
): WebhookEndpointWithSecret {
  const parsed = webhookEndpointWithSecretSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error("Invalid webhook endpoint secret response");
  }
  return parsed.data;
}
