"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { WEBHOOK_URL_INVALID_CODE } from "@/features/webhooks/constants/webhook.constants";
import {
  webhookEndpointFormSchema,
  type WebhookEndpointFormData,
} from "@/features/webhooks/schemas/webhook-endpoint.schema";
import { emptyWebhookEndpointFormValues } from "@/features/webhooks/utils/webhook-endpoint.helper";
import { parseApiError } from "@/lib/api-error";

type UseWebhookEndpointFormOptions = {
  defaultValues?: WebhookEndpointFormData;
  onSubmit: (values: WebhookEndpointFormData) => Promise<void>;
};

export function useWebhookEndpointForm({
  defaultValues,
  onSubmit,
}: UseWebhookEndpointFormOptions) {
  const form = useForm<WebhookEndpointFormData>({
    resolver: zodResolver(webhookEndpointFormSchema),
    defaultValues: defaultValues ?? emptyWebhookEndpointFormValues(),
    mode: "onChange",
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.code === WEBHOOK_URL_INVALID_CODE) {
        form.setError("url", {
          type: "server",
          message: parsed.detail,
        });
      }
    }
  });

  return {
    form,
    onSubmit: handleSubmit,
  };
}
