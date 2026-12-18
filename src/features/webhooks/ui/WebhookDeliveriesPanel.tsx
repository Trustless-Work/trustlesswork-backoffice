"use client";

import { HistoryIcon } from "lucide-react";
import { NoData } from "@/components/shared/NoData";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  isWebhookEventName,
  WEBHOOK_EVENTS,
} from "@/features/webhooks/constants/webhook-events";
import { WEBHOOK_DELIVERY_STATUSES } from "@/features/webhooks/constants/webhook.constants";
import { useWebhookDeliveries } from "@/features/webhooks/hooks/useWebhookDeliveries";
import type { WebhookDeliveryFilters } from "@/features/webhooks/types/webhook.types";
import { WebhookDeliveriesList } from "@/features/webhooks/ui/WebhookDeliveriesList";
import { WebhookDeliveriesSkeleton } from "@/features/webhooks/ui/WebhookDeliveriesSkeleton";
import {
  getWebhookDeliveryStatusLabel,
  isWebhookDeliveryStatus,
} from "@/features/webhooks/utils/webhook-delivery.helper";
import { getWebhookAdminErrorDetail } from "@/features/webhooks/utils/webhook-endpoint.helper";
import type { NetworkType } from "@/types/network.entity";

const ALL_FILTER = "all";

type WebhookDeliveriesPanelProps = {
  organizationId: string;
  network: NetworkType;
  endpointId: string;
  filters: WebhookDeliveryFilters;
  onFiltersChange: (filters: WebhookDeliveryFilters) => void;
  onSelect: (deliveryId: string) => void;
};

export const WebhookDeliveriesPanel = ({
  organizationId,
  network,
  endpointId,
  filters,
  onFiltersChange,
  onSelect,
}: WebhookDeliveriesPanelProps) => {
  const {
    deliveries,
    isLoading,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    isPlaceholderData,
  } = useWebhookDeliveries(organizationId, network, endpointId, filters);
  const filtered = Boolean(filters.status || filters.eventName);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex w-full flex-col gap-1.5 sm:w-44">
          <Label htmlFor="webhook-delivery-status">Status</Label>
          <Select
            value={filters.status ?? ALL_FILTER}
            onValueChange={(value) =>
              onFiltersChange({
                ...filters,
                status: isWebhookDeliveryStatus(value) ? value : undefined,
              })
            }
          >
            <SelectTrigger id="webhook-delivery-status" className="w-full">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_FILTER}>All statuses</SelectItem>
              {WEBHOOK_DELIVERY_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {getWebhookDeliveryStatusLabel(status)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex w-full flex-col gap-1.5 sm:w-52">
          <Label htmlFor="webhook-delivery-event">Event</Label>
          <Select
            value={filters.eventName ?? ALL_FILTER}
            onValueChange={(value) =>
              onFiltersChange({
                ...filters,
                eventName: isWebhookEventName(value) ? value : undefined,
              })
            }
          >
            <SelectTrigger id="webhook-delivery-event" className="w-full">
              <SelectValue placeholder="All events" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_FILTER}>All events</SelectItem>
              {WEBHOOK_EVENTS.map((event) => (
                <SelectItem key={event.name} value={event.name}>
                  {event.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Newest first. Deliveries older than 30 days are removed.
      </p>

      {isLoading && deliveries.length === 0 ? (
        <WebhookDeliveriesSkeleton />
      ) : null}

      {isError ? (
        <div className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
          <p className="text-sm text-destructive">
            {getWebhookAdminErrorDetail(error)}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() => {
              void refetch();
            }}
          >
            Try again
          </Button>
        </div>
      ) : null}

      {!isLoading && !isError && deliveries.length === 0 ? (
        <NoData
          icon={HistoryIcon}
          title={
            filtered ? "No deliveries match these filters" : "No deliveries yet"
          }
          description={
            filtered
              ? "Try another status or event. Deliveries older than 30 days are removed."
              : "Deliveries from the last 30 days appear here after an event is sent to this endpoint."
          }
        />
      ) : null}

      {!isError && deliveries.length > 0 ? (
        <div
          className={
            isPlaceholderData ? "flex flex-col gap-4 opacity-60" : "flex flex-col gap-4"
          }
        >
          <WebhookDeliveriesList deliveries={deliveries} onSelect={onSelect} />
          {hasNextPage ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-fit"
              disabled={isFetchingNextPage}
              onClick={() => {
                void fetchNextPage();
              }}
            >
              {isFetchingNextPage ? "Loading..." : "Load more"}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
