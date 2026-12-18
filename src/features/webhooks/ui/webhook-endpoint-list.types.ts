import type { WebhookEndpoint } from "@/features/webhooks/types/webhook.types";

export type WebhookEndpointItemProps = {
  endpoint: WebhookEndpoint;
  isBusy: boolean;
  isUpdating: boolean;
  isRotating: boolean;
  isDeleting: boolean;
  onEdit: (endpoint: WebhookEndpoint) => void;
  onToggleActive: (endpoint: WebhookEndpoint) => void;
  onRotate: (endpoint: WebhookEndpoint) => void;
  onDelete: (endpoint: WebhookEndpoint) => void;
  onReactivate: (endpoint: WebhookEndpoint) => void;
  onViewDeliveries: (endpoint: WebhookEndpoint) => void;
};
