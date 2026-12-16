"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { WEBHOOK_URL_INVALID_CODE } from "@/features/webhooks/constants/webhook.constants";
import { webhookEndpointsQueryKey } from "@/features/webhooks/hooks/useWebhookEndpoints";
import { webhookService } from "@/features/webhooks/services/webhook.service";
import type {
  CreateWebhookEndpointInput,
  RevealedWebhookSecret,
} from "@/features/webhooks/types/webhook.types";
import { parseApiError } from "@/lib/api-error";
import { playSound } from "@/lib/sounds";
import type { NetworkType } from "@/types/network.entity";

type CreateWebhookEndpointVariables = {
  organizationId: string;
  network: NetworkType;
  input: CreateWebhookEndpointInput;
};

type UseCreateWebhookEndpointOptions = {
  onCreated?: (revealed: RevealedWebhookSecret) => void;
};

export function useCreateWebhookEndpoint(
  options?: UseCreateWebhookEndpointOptions,
) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({
      organizationId,
      network,
      input,
    }: CreateWebhookEndpointVariables) =>
      webhookService.createEndpoint(organizationId, input, network),
    onSuccess: (result, { organizationId, network }) => {
      void queryClient.invalidateQueries({
        queryKey: webhookEndpointsQueryKey(organizationId, network),
      });
      playSound("accept");
      toast.success("Webhook endpoint created", {
        description: "Copy the signing secret now — it won't be shown again.",
      });
      options?.onCreated?.({
        secret: result.secret,
        previousSecretExpiresAt: result.previousSecretExpiresAt,
        reason: "created",
      });
    },
    onError: (error) => {
      const parsed = parseApiError(error);
      if (parsed.code === WEBHOOK_URL_INVALID_CODE) {
        return;
      }
      toast.error(parsed.detail);
    },
  });

  return {
    ...mutation,
    mutateAsync: async (variables: CreateWebhookEndpointVariables) => {
      try {
        return await mutation.mutateAsync(variables);
      } finally {
        mutation.reset();
      }
    },
  };
}
