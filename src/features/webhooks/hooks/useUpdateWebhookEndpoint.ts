"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  WEBHOOK_ENDPOINT_NOT_FOUND_CODE,
  WEBHOOK_URL_INVALID_CODE,
} from "@/features/webhooks/constants/webhook.constants";
import { webhookEndpointsQueryKey } from "@/features/webhooks/hooks/useWebhookEndpoints";
import { webhookService } from "@/features/webhooks/services/webhook.service";
import type { UpdateWebhookEndpointInput } from "@/features/webhooks/types/webhook.types";
import { parseApiError } from "@/lib/api-error";
import { playSound } from "@/lib/sounds";
import type { NetworkType } from "@/types/network.entity";

type UpdateWebhookEndpointVariables = {
  organizationId: string;
  network: NetworkType;
  endpointId: string;
  input: UpdateWebhookEndpointInput;
  successMessage?: string;
};

type UseUpdateWebhookEndpointOptions = {
  onUpdated?: () => void;
};

export function useUpdateWebhookEndpoint(
  options?: UseUpdateWebhookEndpointOptions,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      organizationId,
      network,
      endpointId,
      input,
    }: UpdateWebhookEndpointVariables) =>
      webhookService.updateEndpoint(
        organizationId,
        endpointId,
        input,
        network,
      ),
    onSuccess: (_result, { organizationId, network, successMessage, input }) => {
      void queryClient.invalidateQueries({
        queryKey: webhookEndpointsQueryKey(organizationId, network),
      });
      playSound(input.active === false ? "delete" : "accept");
      toast.success(successMessage ?? "Webhook endpoint updated");
      options?.onUpdated?.();
    },
    onError: (error, { organizationId, network }) => {
      const parsed = parseApiError(error);
      if (parsed.code === WEBHOOK_ENDPOINT_NOT_FOUND_CODE) {
        void queryClient.invalidateQueries({
          queryKey: webhookEndpointsQueryKey(organizationId, network),
        });
        toast.error("This endpoint no longer exists. The list was refreshed.");
        return;
      }
      if (parsed.code === WEBHOOK_URL_INVALID_CODE) {
        return;
      }
      toast.error(parsed.detail);
    },
  });
}
