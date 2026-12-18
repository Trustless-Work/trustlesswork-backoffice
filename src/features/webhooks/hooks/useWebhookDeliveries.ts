"use client";

import { useMemo } from "react";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { WEBHOOK_DELIVERY_PAGE_LIMIT } from "@/features/webhooks/constants/webhook.constants";
import { webhookService } from "@/features/webhooks/services/webhook.service";
import type { WebhookDeliveryFilters } from "@/features/webhooks/types/webhook.types";
import { isWebhooksNotEnabledError } from "@/features/webhooks/utils/webhook-endpoint.helper";
import { flattenKeysetPages } from "@/lib/pagination";
import type { NetworkType } from "@/types/network.entity";

export function webhookDeliveriesQueryKey(
  organizationId: string,
  network: NetworkType,
  endpointId: string,
  filters: WebhookDeliveryFilters,
) {
  return [
    "webhooks",
    "deliveries",
    organizationId,
    network,
    endpointId,
    filters.status ?? "all",
    filters.eventName ?? "all",
  ] as const;
}

function isInFlightStatus(status: string): boolean {
  return status === "pending" || status === "retrying";
}

export function useWebhookDeliveries(
  organizationId: string,
  network: NetworkType,
  endpointId: string,
  filters: WebhookDeliveryFilters,
  enabled = true,
) {
  const query = useInfiniteQuery({
    queryKey: webhookDeliveriesQueryKey(
      organizationId,
      network,
      endpointId,
      filters,
    ),
    enabled,
    queryFn: ({ pageParam }) =>
      webhookService.listDeliveries(organizationId, endpointId, network, {
        limit: WEBHOOK_DELIVERY_PAGE_LIMIT,
        cursor: pageParam,
        status: filters.status,
        eventName: filters.eventName,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? (lastPage.nextCursor ?? undefined) : undefined,
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    refetchInterval: (current) => {
      const inFlight = current.state.data?.pages.some((page) =>
        page.data.some((delivery) => isInFlightStatus(delivery.status)),
      );
      return inFlight ? 5_000 : false;
    },
    retry: (failureCount, error) => {
      if (isWebhooksNotEnabledError(error)) {
        return false;
      }
      return failureCount < 2;
    },
  });

  const deliveries = useMemo(
    () => flattenKeysetPages(query.data),
    [query.data],
  );

  return {
    ...query,
    deliveries,
  };
}
