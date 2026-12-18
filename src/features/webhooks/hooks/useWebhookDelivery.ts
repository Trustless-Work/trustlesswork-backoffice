"use client";

import { useQuery } from "@tanstack/react-query";
import {
  WEBHOOK_DELIVERY_NOT_FOUND_CODE,
  WEBHOOKS_NOT_ENABLED_CODE,
} from "@/features/webhooks/constants/webhook.constants";
import { webhookService } from "@/features/webhooks/services/webhook.service";
import { parseApiError } from "@/lib/api-error";
import type { NetworkType } from "@/types/network.entity";

export function webhookDeliveryQueryKey(
  organizationId: string,
  network: NetworkType,
  endpointId: string,
  deliveryId: string,
) {
  return [
    "webhooks",
    "delivery",
    organizationId,
    network,
    endpointId,
    deliveryId,
  ] as const;
}

export function useWebhookDelivery(
  organizationId: string,
  network: NetworkType,
  endpointId: string,
  deliveryId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: webhookDeliveryQueryKey(
      organizationId,
      network,
      endpointId,
      deliveryId,
    ),
    enabled,
    queryFn: () =>
      webhookService.getDelivery(
        organizationId,
        endpointId,
        deliveryId,
        network,
      ),
    staleTime: 5_000,
    refetchInterval: (current) => {
      const status = current.state.data?.status;
      return status === "pending" || status === "retrying" ? 3_000 : false;
    },
    retry: (failureCount, error) => {
      const code = parseApiError(error).code;
      if (
        code === WEBHOOKS_NOT_ENABLED_CODE ||
        code === WEBHOOK_DELIVERY_NOT_FOUND_CODE
      ) {
        return false;
      }
      return failureCount < 2;
    },
  });
}
