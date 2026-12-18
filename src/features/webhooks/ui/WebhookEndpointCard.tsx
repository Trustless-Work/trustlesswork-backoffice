"use client";

import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WebhookEndpointActions } from "@/features/webhooks/ui/WebhookEndpointActions";
import { WebhookEndpointAlerts } from "@/features/webhooks/ui/WebhookEndpointAlerts";
import { WebhookEndpointStatusBadge } from "@/features/webhooks/ui/WebhookEndpointStatusBadge";
import type { WebhookEndpointItemProps } from "@/features/webhooks/ui/webhook-endpoint-list.types";
import { formatWebhookEventFilter } from "@/features/webhooks/utils/webhook-endpoint.helper";
import { formatIsoDateTimeCompact } from "@/helpers/format.helper";

type WebhookEndpointDetailRowProps = {
  label: string;
  children: ReactNode;
};

const WebhookEndpointDetailRow = ({
  label,
  children,
}: WebhookEndpointDetailRowProps) => (
  <div className="flex items-start justify-between gap-4 py-2.5">
    <span className="shrink-0 pt-0.5 text-xs text-muted-foreground">{label}</span>
    <div className="min-w-0 text-right text-sm leading-snug">{children}</div>
  </div>
);

export const WebhookEndpointCard = ({
  endpoint,
  isBusy,
  isUpdating,
  isRotating,
  isDeleting,
  onEdit,
  onToggleActive,
  onRotate,
  onDelete,
  onReactivate,
  onViewDeliveries,
}: WebhookEndpointItemProps) => {
  const title = endpoint.description?.trim() || endpoint.url;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start gap-3 space-y-0 pb-0">
        <div className="min-w-0 flex-1">
          <CardTitle className="truncate text-sm font-medium leading-snug">
            {title}
          </CardTitle>
          {endpoint.description?.trim() ? (
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {endpoint.url}
            </p>
          ) : null}
        </div>
        <div className="flex max-w-full shrink flex-wrap items-center justify-end gap-1">
          <WebhookEndpointStatusBadge endpoint={endpoint} />
          <WebhookEndpointActions
            endpoint={endpoint}
            isBusy={isBusy}
            isUpdating={isUpdating}
            isRotating={isRotating}
            isDeleting={isDeleting}
            onEdit={onEdit}
            onToggleActive={onToggleActive}
            onRotate={onRotate}
            onDelete={onDelete}
            onViewDeliveries={onViewDeliveries}
          />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 pt-3">
        <div className="divide-y divide-border/60 rounded-lg border border-border/60 px-3">
          <WebhookEndpointDetailRow label="Events">
            {formatWebhookEventFilter(endpoint.eventNames)}
          </WebhookEndpointDetailRow>
          <WebhookEndpointDetailRow label="Secret">
            <code className="font-mono text-xs">{endpoint.secretPreview}</code>
          </WebhookEndpointDetailRow>
          <WebhookEndpointDetailRow label="Last success">
            {formatIsoDateTimeCompact(endpoint.lastSuccessAt ?? undefined)}
          </WebhookEndpointDetailRow>
          <WebhookEndpointDetailRow label="Last failure">
            {formatIsoDateTimeCompact(endpoint.lastFailureAt ?? undefined)}
          </WebhookEndpointDetailRow>
        </div>
        <WebhookEndpointAlerts
          endpoint={endpoint}
          onReactivate={onReactivate}
          isReactivating={isBusy}
        />
      </CardContent>
    </Card>
  );
};
