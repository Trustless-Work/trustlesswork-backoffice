"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { WEBHOOK_ENDPOINT_NOT_FOUND_CODE } from "@/features/webhooks/constants/webhook.constants";
import { webhookEndpointsQueryKey } from "@/features/webhooks/hooks/useWebhookEndpoints";
import { webhookService } from "@/features/webhooks/services/webhook.service";
import { parseApiError } from "@/lib/api-error";
import { playSound } from "@/lib/sounds";
import type { NetworkType } from "@/types/network.entity";

type DeleteWebhookEndpointVariables = {
  organizationId: string;
  network: NetworkType;
  endpointId: string;
};

export function useDeleteWebhookEndpoint() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      organizationId,
      network,
      endpointId,
    }: DeleteWebhookEndpointVariables) =>
      webhookService.deleteEndpoint(organizationId, endpointId, network),
    onSuccess: (_result, { organizationId, network }) => {
      void queryClient.invalidateQueries({
        queryKey: webhookEndpointsQueryKey(organizationId, network),
      });
      playSound("delete");
      toast.success("Webhook endpoint deleted", {
        description: "Its delivery history was removed with it.",
      });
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
      toast.error(parsed.detail);
    },
  });
}
