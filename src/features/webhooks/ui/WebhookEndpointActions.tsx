"use client";

import {
  HistoryIcon,
  Loader2,
  PencilIcon,
  PowerIcon,
  RefreshCwIcon,
  Trash2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { WebhookEndpoint } from "@/features/webhooks/types/webhook.types";

type WebhookEndpointActionsProps = {
  endpoint: WebhookEndpoint;
  isBusy: boolean;
  isUpdating: boolean;
  isRotating: boolean;
  isDeleting: boolean;
  onEdit: (endpoint: WebhookEndpoint) => void;
  onToggleActive: (endpoint: WebhookEndpoint) => void;
  onRotate: (endpoint: WebhookEndpoint) => void;
  onDelete: (endpoint: WebhookEndpoint) => void;
  onViewDeliveries: (endpoint: WebhookEndpoint) => void;
};

export const WebhookEndpointActions = ({
  endpoint,
  isBusy,
  isUpdating,
  isRotating,
  isDeleting,
  onEdit,
  onToggleActive,
  onRotate,
  onDelete,
  onViewDeliveries,
}: WebhookEndpointActionsProps) => (
  <div className="flex items-center justify-end gap-1">
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={`View deliveries for ${endpoint.url}`}
      title="Delivery history"
      disabled={isBusy}
      onClick={() => onViewDeliveries(endpoint)}
    >
      <HistoryIcon />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={`Edit ${endpoint.url}`}
      disabled={isBusy}
      onClick={() => onEdit(endpoint)}
    >
      <PencilIcon />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={
        endpoint.active ? `Disable ${endpoint.url}` : `Enable ${endpoint.url}`
      }
      disabled={isBusy}
      onClick={() => onToggleActive(endpoint)}
    >
      {isUpdating ? <Loader2 className="animate-spin" /> : <PowerIcon />}
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={`Rotate secret for ${endpoint.url}`}
      disabled={isBusy}
      onClick={() => onRotate(endpoint)}
    >
      {isRotating ? <Loader2 className="animate-spin" /> : <RefreshCwIcon />}
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className="text-destructive hover:text-destructive"
      aria-label={`Delete ${endpoint.url}`}
      disabled={isBusy}
      onClick={() => onDelete(endpoint)}
    >
      {isDeleting ? <Loader2 className="animate-spin" /> : <Trash2Icon />}
    </Button>
  </div>
);
