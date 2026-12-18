"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { WebhookEndpoint } from "@/features/webhooks/types/webhook.types";
import { WebhookEndpointActions } from "@/features/webhooks/ui/WebhookEndpointActions";
import { WebhookEndpointAlerts } from "@/features/webhooks/ui/WebhookEndpointAlerts";
import { WebhookEndpointStatusBadge } from "@/features/webhooks/ui/WebhookEndpointStatusBadge";
import type { WebhookEndpointItemProps } from "@/features/webhooks/ui/webhook-endpoint-list.types";
import {
  formatWebhookEventFilter,
  isPreviousSecretStillValid,
} from "@/features/webhooks/utils/webhook-endpoint.helper";
import { formatIsoDateTime } from "@/helpers/format.helper";

const WebhookEndpointTableRow = ({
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
  const title = endpoint.description?.trim() || "Untitled endpoint";

  return (
    <>
      <TableRow>
        <TableCell className="max-w-64">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate font-medium">{title}</span>
            <span className="truncate text-xs text-muted-foreground">
              {endpoint.url}
            </span>
          </div>
        </TableCell>
        <TableCell>
          <WebhookEndpointStatusBadge endpoint={endpoint} />
        </TableCell>
        <TableCell className="max-w-56 whitespace-normal">
          {formatWebhookEventFilter(endpoint.eventNames)}
        </TableCell>
        <TableCell>
          <code className="font-mono text-xs">{endpoint.secretPreview}</code>
        </TableCell>
        <TableCell>
          {formatIsoDateTime(endpoint.lastSuccessAt ?? undefined)}
        </TableCell>
        <TableCell>
          {formatIsoDateTime(endpoint.lastFailureAt ?? undefined)}
        </TableCell>
        <TableCell className="text-right">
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
        </TableCell>
      </TableRow>
      {(!endpoint.active && endpoint.autoDisabledAt) ||
      isPreviousSecretStillValid(endpoint.previousSecretExpiresAt) ? (
        <TableRow>
          <TableCell colSpan={7} className="bg-muted/20">
            <WebhookEndpointAlerts
              endpoint={endpoint}
              onReactivate={onReactivate}
              isReactivating={isBusy}
            />
          </TableCell>
        </TableRow>
      ) : null}
    </>
  );
};

type WebhookEndpointsTableProps = {
  endpoints: WebhookEndpoint[];
  busyEndpointId: string | null;
  updatingEndpointId: string | null;
  rotatingEndpointId: string | null;
  deletingEndpointId: string | null;
  onEdit: (endpoint: WebhookEndpoint) => void;
  onToggleActive: (endpoint: WebhookEndpoint) => void;
  onRotate: (endpoint: WebhookEndpoint) => void;
  onDelete: (endpoint: WebhookEndpoint) => void;
  onReactivate: (endpoint: WebhookEndpoint) => void;
  onViewDeliveries: (endpoint: WebhookEndpoint) => void;
};

export const WebhookEndpointsTable = ({
  endpoints,
  busyEndpointId,
  updatingEndpointId,
  rotatingEndpointId,
  deletingEndpointId,
  onEdit,
  onToggleActive,
  onRotate,
  onDelete,
  onReactivate,
  onViewDeliveries,
}: WebhookEndpointsTableProps) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Endpoint</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Events</TableHead>
        <TableHead>Secret</TableHead>
        <TableHead>Last success</TableHead>
        <TableHead>Last failure</TableHead>
        <TableHead className="w-[188px] text-right">Actions</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {endpoints.map((endpoint) => (
        <WebhookEndpointTableRow
          key={endpoint.id}
          endpoint={endpoint}
          isBusy={busyEndpointId === endpoint.id}
          isUpdating={updatingEndpointId === endpoint.id}
          isRotating={rotatingEndpointId === endpoint.id}
          isDeleting={deletingEndpointId === endpoint.id}
          onEdit={onEdit}
          onToggleActive={onToggleActive}
          onRotate={onRotate}
          onDelete={onDelete}
          onReactivate={onReactivate}
          onViewDeliveries={onViewDeliveries}
        />
      ))}
    </TableBody>
  </Table>
);
