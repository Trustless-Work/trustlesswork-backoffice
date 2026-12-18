"use client";

import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRetryWebhookDelivery } from "@/features/webhooks/hooks/useRetryWebhookDelivery";
import { useWebhookDelivery } from "@/features/webhooks/hooks/useWebhookDelivery";
import type { WebhookEndpoint } from "@/features/webhooks/types/webhook.types";
import { WebhookDeliveryAttemptCard } from "@/features/webhooks/ui/WebhookDeliveryAttemptCard";
import { WebhookDeliveryDetailSkeleton } from "@/features/webhooks/ui/WebhookDeliveriesSkeleton";
import { WebhookDeliveryStatusBadge } from "@/features/webhooks/ui/WebhookDeliveryStatusBadge";
import {
  formatWebhookDeliveryEventName,
  isWebhookDeliveryRetryable,
} from "@/features/webhooks/utils/webhook-delivery.helper";
import { getWebhookAdminErrorDetail } from "@/features/webhooks/utils/webhook-endpoint.helper";
import { formatIsoDateTimeCompact } from "@/helpers/format.helper";
import { truncateStellarAddress } from "@/helpers/stellar.helper";
import type { NetworkType } from "@/types/network.entity";

type WebhookDeliveryDetailProps = {
  organizationId: string;
  network: NetworkType;
  endpoint: WebhookEndpoint;
  deliveryId: string;
  onMissing: () => void;
};

const DetailRow = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div className="flex items-start justify-between gap-4 py-2.5">
    <span className="shrink-0 pt-0.5 text-xs text-muted-foreground">{label}</span>
    <div className="min-w-0 text-right text-sm leading-snug">{children}</div>
  </div>
);

export const WebhookDeliveryDetailPanel = ({
  organizationId,
  network,
  endpoint,
  deliveryId,
  onMissing,
}: WebhookDeliveryDetailProps) => {
  const { data, isLoading, isError, error, refetch } = useWebhookDelivery(
    organizationId,
    network,
    endpoint.id,
    deliveryId,
  );
  const retry = useRetryWebhookDelivery({ onNotFound: onMissing });
  const retryable = data ? isWebhookDeliveryRetryable(data.status) : false;
  const canRetry = retryable && endpoint.active;

  if (isLoading && !data) {
    return <WebhookDeliveryDetailSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
        <p className="text-sm text-destructive">
          {isError
            ? getWebhookAdminErrorDetail(error)
            : "This delivery could not be loaded."}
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
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <WebhookDeliveryStatusBadge status={data.status} />
      <div className="divide-y divide-border/60 rounded-lg border border-border/60 px-3">
        <DetailRow label="Event">
          {formatWebhookDeliveryEventName(data.eventName)}
        </DetailRow>
        <DetailRow label="Webhook ID">
          <span className="break-all font-mono text-xs">{data.eventId}</span>
        </DetailRow>
        <DetailRow label="Contract">
          <span className="font-mono text-xs uppercase" title={data.contractId}>
            {truncateStellarAddress(data.contractId, 8, 6)}
          </span>
        </DetailRow>
        <DetailRow label="HTTP">{data.lastResponseStatus ?? "-"}</DetailRow>
        <DetailRow label="Attempts">{data.attemptCount}</DetailRow>
        <DetailRow label="Created">
          {formatIsoDateTimeCompact(data.createdAt)}
        </DetailRow>
        {data.nextAttemptAt ? (
          <DetailRow label="Next attempt">
            {formatIsoDateTimeCompact(data.nextAttemptAt)}
          </DetailRow>
        ) : null}
      </div>

      {retryable ? (
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            size="sm"
            className="w-fit"
            disabled={!canRetry || retry.isPending}
            title={
              endpoint.active
                ? undefined
                : "Enable this endpoint before retrying"
            }
            onClick={() =>
              retry.mutate({
                organizationId,
                network,
                endpointId: endpoint.id,
                deliveryId: data.id,
              })
            }
          >
            {retry.isPending ? <Loader2 className="animate-spin" /> : null}
            Retry delivery
          </Button>
          <p className="text-xs text-muted-foreground">
            {endpoint.active
              ? "Retry sends the escrow as it is now, keeps the same webhook id, and makes one attempt. Queued does not mean delivered."
              : "Enable this endpoint before retrying a delivery."}
          </p>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Only failed or cancelled deliveries can be sent again.
        </p>
      )}

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Attempts</p>
        {data.attempts.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {data.attemptCount > 0
              ? "Attempt details from before this update are not available."
              : "No attempts yet."}
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {data.attempts.map((attempt) => (
              <WebhookDeliveryAttemptCard
                key={`${attempt.attemptedAt}-${attempt.trigger}`}
                attempt={attempt}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
