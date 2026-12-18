"use client";

import type { WebhookEndpoint } from "@/features/webhooks/types/webhook.types";
import { WebhookEndpointCard } from "@/features/webhooks/ui/WebhookEndpointCard";
import { WebhookEndpointsTable } from "@/features/webhooks/ui/WebhookEndpointsTable";

type WebhookEndpointsListProps = {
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

export const WebhookEndpointsList = ({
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
}: WebhookEndpointsListProps) => (
  <>
    <div className="flex flex-col gap-3 md:hidden">
      {endpoints.map((endpoint) => (
        <WebhookEndpointCard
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
    </div>
    <div className="hidden md:block">
      <WebhookEndpointsTable
        endpoints={endpoints}
        busyEndpointId={busyEndpointId}
        updatingEndpointId={updatingEndpointId}
        rotatingEndpointId={rotatingEndpointId}
        deletingEndpointId={deletingEndpointId}
        onEdit={onEdit}
        onToggleActive={onToggleActive}
        onRotate={onRotate}
        onDelete={onDelete}
        onReactivate={onReactivate}
        onViewDeliveries={onViewDeliveries}
      />
    </div>
  </>
);
