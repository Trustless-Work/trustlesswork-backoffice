"use client";

import { WebhookConfirmDialog } from "@/features/webhooks/ui/WebhookConfirmDialog";
import type { WebhookEndpoint } from "@/features/webhooks/types/webhook.types";

type WebhooksActionDialogsProps = {
  disableTarget: WebhookEndpoint | null;
  rotateTarget: WebhookEndpoint | null;
  deleteTarget: WebhookEndpoint | null;
  isUpdating: boolean;
  isRotating: boolean;
  isDeleting: boolean;
  onDisableOpenChange: (open: boolean) => void;
  onRotateOpenChange: (open: boolean) => void;
  onDeleteOpenChange: (open: boolean) => void;
  onConfirmDisable: () => void;
  onConfirmRotate: () => void;
  onConfirmDelete: () => void;
};

export const WebhooksActionDialogs = ({
  disableTarget,
  rotateTarget,
  deleteTarget,
  isUpdating,
  isRotating,
  isDeleting,
  onDisableOpenChange,
  onRotateOpenChange,
  onDeleteOpenChange,
  onConfirmDisable,
  onConfirmRotate,
  onConfirmDelete,
}: WebhooksActionDialogsProps) => (
  <>
    <WebhookConfirmDialog
      open={disableTarget !== null}
      title="Disable webhook endpoint?"
      description="Pending and retrying deliveries for this endpoint will be discarded. They will not be resent if you enable it later."
      confirmLabel="Disable endpoint"
      pendingLabel="Disabling..."
      isPending={isUpdating}
      onOpenChange={onDisableOpenChange}
      onConfirm={onConfirmDisable}
    />

    <WebhookConfirmDialog
      open={rotateTarget !== null}
      title="Rotate webhook secret?"
      description="A new signing secret is issued immediately. The previous secret stays valid for 24 hours so you can update your server without downtime."
      confirmLabel="Rotate secret"
      pendingLabel="Rotating..."
      isPending={isRotating}
      onOpenChange={onRotateOpenChange}
      onConfirm={onConfirmRotate}
    />

    <WebhookConfirmDialog
      open={deleteTarget !== null}
      title="Delete webhook endpoint?"
      description="This permanently deletes the endpoint and its delivery history. This cannot be undone."
      confirmLabel="Delete endpoint"
      pendingLabel="Deleting..."
      isPending={isDeleting}
      destructive
      onOpenChange={onDeleteOpenChange}
      onConfirm={onConfirmDelete}
    />
  </>
);
