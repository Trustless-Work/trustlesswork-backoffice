"use client";

import { Building2Icon, WebhookIcon } from "lucide-react";
import { NoData } from "@/components/shared/NoData";
import { Button } from "@/components/ui/button";
import { WEBHOOK_ENDPOINT_LIMIT } from "@/features/webhooks/constants/webhook.constants";
import type { WebhookEndpoint } from "@/features/webhooks/types/webhook.types";
import { WebhookEndpointsList } from "@/features/webhooks/ui/WebhookEndpointsList";
import { WebhooksListSkeleton } from "@/features/webhooks/ui/WebhooksSkeleton";
import { getWebhookNetworkLabel } from "@/features/webhooks/utils/webhook-endpoint.helper";
import type { NetworkType } from "@/types/network.entity";

type WebhooksSectionBodyProps = {
  network: NetworkType;
  showLoading: boolean;
  hasOrganization: boolean;
  notEnabled: boolean;
  errorDetail: string | null;
  endpoints: WebhookEndpoint[];
  busyEndpointId: string | null;
  updatingEndpointId: string | null;
  rotatingEndpointId: string | null;
  deletingEndpointId: string | null;
  onRetry: () => void;
  onCreateRequest: () => void;
  onEdit: (endpoint: WebhookEndpoint) => void;
  onToggleActive: (endpoint: WebhookEndpoint) => void;
  onRotate: (endpoint: WebhookEndpoint) => void;
  onDelete: (endpoint: WebhookEndpoint) => void;
  onViewDeliveries: (endpoint: WebhookEndpoint) => void;
};

export const WebhooksSectionBody = ({
  network,
  showLoading,
  hasOrganization,
  notEnabled,
  errorDetail,
  endpoints,
  busyEndpointId,
  updatingEndpointId,
  rotatingEndpointId,
  deletingEndpointId,
  onRetry,
  onCreateRequest,
  onEdit,
  onToggleActive,
  onRotate,
  onDelete,
  onViewDeliveries,
}: WebhooksSectionBodyProps) => {
  const networkLabel = getWebhookNetworkLabel(network);
  const atLimit = endpoints.length >= WEBHOOK_ENDPOINT_LIMIT;

  if (showLoading) {
    return <WebhooksListSkeleton />;
  }

  if (!hasOrganization) {
    return (
      <NoData
        icon={Building2Icon}
        title="Select an organization"
        description="Webhook endpoints belong to the active organization. Choose or create one in the team switcher."
      />
    );
  }

  if (notEnabled) {
    return (
      <NoData
        icon={WebhookIcon}
        title={`Webhooks are not available on ${networkLabel} yet`}
        description="This network has not enabled outbound webhooks. Switch to a network where they are available, or check back later."
      />
    );
  }

  if (errorDetail) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
        <p className="text-sm text-destructive">{errorDetail}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={onRetry}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (endpoints.length === 0) {
    return (
      <NoData
        icon={WebhookIcon}
        title={`No ${networkLabel} webhook endpoints yet`}
        description="Add an HTTPS URL to receive signed escrow events for this organization."
        actionLabel="Add endpoint"
        onAction={onCreateRequest}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {atLimit ? (
        <p className="text-sm text-muted-foreground">
          This organization already has {WEBHOOK_ENDPOINT_LIMIT} endpoints on{" "}
          {networkLabel}. Delete one before adding another.
        </p>
      ) : null}
      <WebhookEndpointsList
        endpoints={endpoints}
        busyEndpointId={busyEndpointId}
        updatingEndpointId={updatingEndpointId}
        rotatingEndpointId={rotatingEndpointId}
        deletingEndpointId={deletingEndpointId}
        onEdit={onEdit}
        onToggleActive={onToggleActive}
        onRotate={onRotate}
        onDelete={onDelete}
        onViewDeliveries={onViewDeliveries}
        onReactivate={onToggleActive}
      />
    </div>
  );
};
