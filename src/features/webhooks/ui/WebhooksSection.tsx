"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useWebhookEndpointActions } from "@/features/webhooks/hooks/useWebhookEndpointActions";
import { useWebhookEndpoints } from "@/features/webhooks/hooks/useWebhookEndpoints";
import type {
  RevealedWebhookSecret,
  WebhookEndpoint,
} from "@/features/webhooks/types/webhook.types";
import { WebhookDeliveriesSheet } from "@/features/webhooks/ui/WebhookDeliveriesSheet";
import { WebhooksActionDialogs } from "@/features/webhooks/ui/WebhooksActionDialogs";
import { WebhooksSectionBody } from "@/features/webhooks/ui/WebhooksSectionBody";
import { WebhooksSectionHeader } from "@/features/webhooks/ui/WebhooksSectionHeader";
import {
  getWebhookAdminErrorDetail,
  isWebhooksNotEnabledError,
} from "@/features/webhooks/utils/webhook-endpoint.helper";
import { useActiveOrganization } from "@/providers/OrganizationProvider";
import type { NetworkType } from "@/types/network.entity";

type WebhooksSectionProps = {
  network: NetworkType;
  queryEnabled: boolean;
  onNetworkChange: (network: NetworkType) => void;
  onCreateRequest: () => void;
  onEditRequest: (endpoint: WebhookEndpoint) => void;
  onSecretRevealed: (revealed: RevealedWebhookSecret) => void;
};

export const WebhooksSection = ({
  network,
  queryEnabled,
  onNetworkChange,
  onCreateRequest,
  onEditRequest,
  onSecretRevealed,
}: WebhooksSectionProps) => {
  const {
    activeOrganization,
    activeOrganizationId,
    isLoading: orgLoading,
  } = useActiveOrganization();
  const { endpoints, isLoading, isError, error, refetch } = useWebhookEndpoints(
    activeOrganizationId,
    network,
    queryEnabled && !orgLoading,
  );
  const actions = useWebhookEndpointActions({
    organizationId: activeOrganizationId,
    network,
    onSecretRevealed,
  });
  const [deliveriesEndpointId, setDeliveriesEndpointId] = useState<
    string | null
  >(null);

  useEffect(() => {
    setDeliveriesEndpointId(null);
  }, [activeOrganizationId, network]);

  const deliveriesEndpoint =
    endpoints.find((endpoint) => endpoint.id === deliveriesEndpointId) ?? null;

  const showLoading =
    !queryEnabled || orgLoading || (Boolean(activeOrganizationId) && isLoading);
  const notEnabled = isError && isWebhooksNotEnabledError(error);
  const errorDetail =
    isError && !notEnabled ? getWebhookAdminErrorDetail(error) : null;

  return (
    <>
      <Card className="w-full">
        <CardHeader>
          <WebhooksSectionHeader
            network={network}
            organizationName={activeOrganization?.name}
            endpointCount={notEnabled ? 0 : endpoints.length}
            onNetworkChange={onNetworkChange}
          />
        </CardHeader>
        <CardContent>
          <WebhooksSectionBody
            network={network}
            showLoading={showLoading}
            hasOrganization={Boolean(activeOrganizationId)}
            notEnabled={notEnabled}
            errorDetail={errorDetail}
            endpoints={endpoints}
            busyEndpointId={actions.busyEndpointId}
            updatingEndpointId={actions.updatingEndpointId}
            rotatingEndpointId={actions.rotatingEndpointId}
            deletingEndpointId={actions.deletingEndpointId}
            onRetry={() => {
              void refetch();
            }}
            onCreateRequest={onCreateRequest}
            onEdit={onEditRequest}
            onToggleActive={actions.handleToggleActive}
            onRotate={actions.setRotateTarget}
            onDelete={actions.setDeleteTarget}
            onViewDeliveries={(endpoint) =>
              setDeliveriesEndpointId(endpoint.id)
            }
          />
        </CardContent>
      </Card>

      {activeOrganizationId ? (
        <WebhookDeliveriesSheet
          organizationId={activeOrganizationId}
          network={network}
          endpoint={deliveriesEndpoint}
          open={deliveriesEndpoint !== null}
          onOpenChange={(open) => {
            if (!open) {
              setDeliveriesEndpointId(null);
            }
          }}
        />
      ) : null}

      <WebhooksActionDialogs
        disableTarget={actions.disableTarget}
        rotateTarget={actions.rotateTarget}
        deleteTarget={actions.deleteTarget}
        isUpdating={actions.isUpdating}
        isRotating={actions.isRotating}
        isDeleting={actions.isDeleting}
        onDisableOpenChange={actions.onDisableOpenChange}
        onRotateOpenChange={actions.onRotateOpenChange}
        onDeleteOpenChange={actions.onDeleteOpenChange}
        onConfirmDisable={actions.handleConfirmDisable}
        onConfirmRotate={actions.handleConfirmRotate}
        onConfirmDelete={actions.handleConfirmDelete}
      />
    </>
  );
};
