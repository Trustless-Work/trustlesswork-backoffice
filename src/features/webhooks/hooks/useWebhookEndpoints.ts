"use client";

import { useQuery } from "@tanstack/react-query";
import { webhookService } from "@/features/webhooks/services/webhook.service";
import { isWebhooksNotEnabledError } from "@/features/webhooks/utils/webhook-endpoint.helper";
import type { NetworkType } from "@/types/network.entity";

export const WEBHOOK_ENDPOINTS_QUERY_KEY = ["webhooks", "endpoints"] as const;

export function webhookEndpointsQueryKey(
  organizationId: string,
  network: NetworkType,
) {
  return [...WEBHOOK_ENDPOINTS_QUERY_KEY, organizationId, network] as const;
}

export function useWebhookEndpoints(
  organizationId: string | null,
  network: NetworkType,
  enabled = true,
) {
  const query = useQuery({
    queryKey: webhookEndpointsQueryKey(organizationId ?? "", network),
    enabled: enabled && Boolean(organizationId),
    queryFn: () => {
      if (!organizationId) {
        return [];
      }
      return webhookService.listEndpoints(organizationId, network);
    },
    staleTime: 1000 * 60,
    retry: (failureCount, error) => {
      if (isWebhooksNotEnabledError(error)) {
        return false;
      }
      return failureCount < 3;
    },
  });

  return {
    ...query,
    endpoints: query.data ?? [],
  };
}
