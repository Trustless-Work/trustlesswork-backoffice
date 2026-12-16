"use client";

import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { useCreateWebhookEndpoint } from "@/features/webhooks/hooks/useCreateWebhookEndpoint";
import { useUpdateWebhookEndpoint } from "@/features/webhooks/hooks/useUpdateWebhookEndpoint";
import { useWebhookEndpointForm } from "@/features/webhooks/hooks/useWebhookEndpointForm";
import type { WebhookEndpointFormData } from "@/features/webhooks/schemas/webhook-endpoint.schema";
import type {
  RevealedWebhookSecret,
  WebhookEndpoint,
} from "@/features/webhooks/types/webhook.types";
import { WebhookEndpointFormFields } from "@/features/webhooks/ui/WebhookEndpointFormFields";
import { WebhooksNetworkTabs } from "@/features/webhooks/ui/WebhooksNetworkTabs";
import {
  buildCreateWebhookEndpointPayload,
  buildUpdateWebhookEndpointPatch,
  emptyWebhookEndpointFormValues,
  formValuesFromEndpoint,
  getWebhookNetworkLabel,
} from "@/features/webhooks/utils/webhook-endpoint.helper";
import { useActiveOrganization } from "@/providers/OrganizationProvider";
import type { NetworkType } from "@/types/network.entity";

type WebhookEndpointDialogProps = {
  mode: "create" | "edit";
  endpoint?: WebhookEndpoint | null;
  network: NetworkType;
  onNetworkChange: (network: NetworkType) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (revealed: RevealedWebhookSecret) => void;
};

export const WebhookEndpointDialog = ({
  mode,
  endpoint,
  network,
  onNetworkChange,
  open,
  onOpenChange,
  onCreated,
}: WebhookEndpointDialogProps) => {
  const { activeOrganization, activeOrganizationId } = useActiveOrganization();
  const canSubmit = Boolean(activeOrganizationId);
  const networkLabel = getWebhookNetworkLabel(network);
  const isEdit = mode === "edit";

  const { mutateAsync: createEndpoint, isPending: isCreating } =
    useCreateWebhookEndpoint({
      onCreated: (revealed) => {
        onCreated(revealed);
        onOpenChange(false);
      },
    });
  const { mutateAsync: updateEndpoint, isPending: isUpdating } =
    useUpdateWebhookEndpoint({
      onUpdated: () => onOpenChange(false),
    });
  const isPending = isCreating || isUpdating;

  const { form, onSubmit } = useWebhookEndpointForm({
    onSubmit: async (values: WebhookEndpointFormData) => {
      if (!activeOrganizationId) {
        return;
      }

      if (isEdit && endpoint) {
        const patch = buildUpdateWebhookEndpointPatch(endpoint, values);
        if (Object.keys(patch).length === 0) {
          onOpenChange(false);
          return;
        }
        await updateEndpoint({
          organizationId: activeOrganizationId,
          network,
          endpointId: endpoint.id,
          input: patch,
        });
        return;
      }

      await createEndpoint({
        organizationId: activeOrganizationId,
        network,
        input: buildCreateWebhookEndpointPayload(values),
      });
    },
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    form.reset(
      isEdit && endpoint
        ? formValuesFromEndpoint(endpoint)
        : emptyWebhookEndpointFormValues(),
    );
  }, [endpoint, form, isEdit, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-4 overflow-hidden sm:max-w-lg">
        <DialogHeader className="shrink-0 pr-8">
          <DialogTitle>
            {isEdit ? "Edit webhook endpoint" : "Add webhook endpoint"}
          </DialogTitle>
          <DialogDescription>
            This endpoint is registered on {networkLabel} only. Events from the
            other network will not be delivered here.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={onSubmit}
            className="flex min-h-0 flex-1 flex-col gap-4"
          >
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
              {!isEdit ? (
                <WebhooksNetworkTabs
                  network={network}
                  onNetworkChange={onNetworkChange}
                />
              ) : null}

              {!canSubmit ? (
                <p className="text-sm text-muted-foreground">
                  Select or create an organization before adding an endpoint.
                </p>
              ) : null}

              <WebhookEndpointFormFields
                form={form}
                disabled={isPending || !canSubmit}
                organizationName={activeOrganization?.name}
                networkLabel={networkLabel}
              />
            </div>

            <DialogFooter className="shrink-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || !canSubmit}>
                {isPending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    {isEdit ? "Saving..." : "Creating..."}
                  </>
                ) : isEdit ? (
                  "Save changes"
                ) : (
                  `Add ${networkLabel} endpoint`
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
