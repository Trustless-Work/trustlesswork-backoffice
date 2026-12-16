"use client";

import { useEffect, useState } from "react";
import { useDeleteWebhookEndpoint } from "@/features/webhooks/hooks/useDeleteWebhookEndpoint";
import { useRotateWebhookSecret } from "@/features/webhooks/hooks/useRotateWebhookSecret";
import { useUpdateWebhookEndpoint } from "@/features/webhooks/hooks/useUpdateWebhookEndpoint";
import type {
  RevealedWebhookSecret,
  WebhookEndpoint,
} from "@/features/webhooks/types/webhook.types";
import type { NetworkType } from "@/types/network.entity";

type UseWebhookEndpointActionsOptions = {
  organizationId: string | null;
  network: NetworkType;
  onSecretRevealed: (revealed: RevealedWebhookSecret) => void;
};

export function useWebhookEndpointActions({
  organizationId,
  network,
  onSecretRevealed,
}: UseWebhookEndpointActionsOptions) {
  const [disableTarget, setDisableTarget] = useState<WebhookEndpoint | null>(
    null,
  );
  const [rotateTarget, setRotateTarget] = useState<WebhookEndpoint | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<WebhookEndpoint | null>(
    null,
  );

  useEffect(() => {
    setDisableTarget(null);
    setRotateTarget(null);
    setDeleteTarget(null);
  }, [organizationId, network]);

  const {
    mutate: updateEndpoint,
    isPending: isUpdating,
    variables: updateVariables,
  } = useUpdateWebhookEndpoint();
  const {
    mutate: rotateSecret,
    isPending: isRotating,
    variables: rotateVariables,
  } = useRotateWebhookSecret({ onRotated: onSecretRevealed });
  const {
    mutate: deleteEndpoint,
    isPending: isDeleting,
    variables: deleteVariables,
  } = useDeleteWebhookEndpoint();

  const updatingEndpointId = isUpdating
    ? (updateVariables?.endpointId ?? null)
    : null;
  const rotatingEndpointId = isRotating
    ? (rotateVariables?.endpointId ?? null)
    : null;
  const deletingEndpointId = isDeleting
    ? (deleteVariables?.endpointId ?? null)
    : null;
  const busyEndpointId =
    updatingEndpointId ?? rotatingEndpointId ?? deletingEndpointId;

  const handleToggleActive = (endpoint: WebhookEndpoint) => {
    if (endpoint.active) {
      setDisableTarget(endpoint);
      return;
    }

    if (!organizationId) {
      return;
    }

    updateEndpoint({
      organizationId,
      network,
      endpointId: endpoint.id,
      input: { active: true },
      successMessage: "Webhook endpoint enabled",
    });
  };

  const handleConfirmDisable = () => {
    if (!disableTarget || !organizationId) {
      return;
    }

    updateEndpoint(
      {
        organizationId,
        network,
        endpointId: disableTarget.id,
        input: { active: false },
        successMessage: "Webhook endpoint disabled",
      },
      { onSettled: () => setDisableTarget(null) },
    );
  };

  const handleConfirmRotate = () => {
    if (!rotateTarget || !organizationId) {
      return;
    }

    rotateSecret(
      {
        organizationId,
        network,
        endpointId: rotateTarget.id,
      },
      { onSettled: () => setRotateTarget(null) },
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget || !organizationId) {
      return;
    }

    deleteEndpoint(
      {
        organizationId,
        network,
        endpointId: deleteTarget.id,
      },
      { onSettled: () => setDeleteTarget(null) },
    );
  };

  return {
    disableTarget,
    rotateTarget,
    deleteTarget,
    isUpdating,
    isRotating,
    isDeleting,
    busyEndpointId,
    updatingEndpointId,
    rotatingEndpointId,
    deletingEndpointId,
    setRotateTarget,
    setDeleteTarget,
    handleToggleActive,
    handleConfirmDisable,
    handleConfirmRotate,
    handleConfirmDelete,
    onDisableOpenChange: (open: boolean) => {
      if (!open && !isUpdating) {
        setDisableTarget(null);
      }
    },
    onRotateOpenChange: (open: boolean) => {
      if (!open && !isRotating) {
        setRotateTarget(null);
      }
    },
    onDeleteOpenChange: (open: boolean) => {
      if (!open && !isDeleting) {
        setDeleteTarget(null);
      }
    },
  };
}
