"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  WEBHOOK_DELIVERY_NOT_FOUND_CODE,
  WEBHOOK_ENDPOINT_DISABLED_CODE,
} from "@/features/webhooks/constants/webhook.constants";
import { webhookDeliveryQueryKey } from "@/features/webhooks/hooks/useWebhookDelivery";
import { webhookEndpointsQueryKey } from "@/features/webhooks/hooks/useWebhookEndpoints";
import { webhookService } from "@/features/webhooks/services/webhook.service";
import type { WebhookDeliveryDetail } from "@/features/webhooks/types/webhook.types";
import { getWebhookDeliveryRetryErrorDetail } from "@/features/webhooks/utils/webhook-delivery.helper";
import { parseApiError } from "@/lib/api-error";
import { playSound } from "@/lib/sounds";
import type { NetworkType } from "@/types/network.entity";

type RetryWebhookDeliveryVariables = {
  organizationId: string;
  network: NetworkType;
  endpointId: string;
  deliveryId: string;
};

type UseRetryWebhookDeliveryOptions = {
  onNotFound?: () => void;
};

export function useRetryWebhookDelivery(
  options?: UseRetryWebhookDeliveryOptions,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      organizationId,
      network,
      endpointId,
      deliveryId,
    }: RetryWebhookDeliveryVariables) =>
      webhookService.retryDelivery(
        organizationId,
        endpointId,
        deliveryId,
        network,
      ),
    onSuccess: (updated, variables) => {
      const detailKey = webhookDeliveryQueryKey(
        variables.organizationId,
        variables.network,
        variables.endpointId,
        variables.deliveryId,
      );
      queryClient.setQueryData<WebhookDeliveryDetail>(detailKey, (current) => {
        if (!current) {
          return updated;
        }
        return {
          ...current,
          ...updated,
          attempts:
            updated.attempts.length > 0 ? updated.attempts : current.attempts,
        };
      });
      void queryClient.invalidateQueries({ queryKey: detailKey });
      void queryClient.invalidateQueries({
        queryKey: [
          "webhooks",
          "deliveries",
          variables.organizationId,
          variables.network,
          variables.endpointId,
        ],
      });
      playSound("accept");
      toast.success(
        "Delivery queued. A new attempt shows up here when it finishes.",
      );
    },
    onError: (error, variables) => {
      const parsed = parseApiError(error);
      if (parsed.code === WEBHOOK_DELIVERY_NOT_FOUND_CODE) {
        void queryClient.invalidateQueries({
          queryKey: [
            "webhooks",
            "deliveries",
            variables.organizationId,
            variables.network,
            variables.endpointId,
          ],
        });
        options?.onNotFound?.();
      }
      if (parsed.code === WEBHOOK_ENDPOINT_DISABLED_CODE) {
        void queryClient.invalidateQueries({
          queryKey: webhookEndpointsQueryKey(
            variables.organizationId,
            variables.network,
          ),
        });
      }
      toast.error(getWebhookDeliveryRetryErrorDetail(error));
    },
  });
}
