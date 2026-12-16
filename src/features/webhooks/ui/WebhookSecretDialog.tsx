"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WEBHOOK_VERIFICATION_EXAMPLE } from "@/features/webhooks/constants/webhook-help";
import type { RevealedWebhookSecret } from "@/features/webhooks/types/webhook.types";
import { getWebhookNetworkLabel } from "@/features/webhooks/utils/webhook-endpoint.helper";
import { formatIsoDateTime } from "@/helpers/format.helper";
import { useCopy } from "@/hooks/useCopy";
import type { NetworkType } from "@/types/network.entity";

type WebhookSecretDialogProps = {
  network: NetworkType;
  revealed: RevealedWebhookSecret | null;
  onOpenChange: (open: boolean) => void;
};

export const WebhookSecretDialog = ({
  network,
  revealed,
  onOpenChange,
}: WebhookSecretDialogProps) => {
  const { copiedKeyId, copyToClipboard } = useCopy();
  const networkLabel = getWebhookNetworkLabel(network);
  const secret = revealed?.secret ?? null;

  return (
    <Dialog
      open={revealed !== null}
      onOpenChange={(open) => {
        if (!open) {
          onOpenChange(false);
        }
      }}
    >
      <DialogContent className="flex max-h-[90vh] flex-col gap-4 overflow-hidden sm:max-w-lg">
        <DialogHeader className="shrink-0 pr-8">
          <DialogTitle>Save your webhook secret</DialogTitle>
          <DialogDescription>
            Copy this {networkLabel} signing secret now. For security, it will
            not be shown again.
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
          <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3">
            <code className="flex-1 break-all font-mono text-sm">{secret}</code>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Copy webhook secret"
              onClick={() => {
                if (secret) {
                  void copyToClipboard(secret);
                }
              }}
            >
              {copiedKeyId ? <CheckIcon /> : <CopyIcon />}
            </Button>
          </div>

          {revealed?.reason === "rotated" && revealed.previousSecretExpiresAt ? (
            <p className="text-sm text-muted-foreground">
              The previous secret stays valid until{" "}
              {formatIsoDateTime(revealed.previousSecretExpiresAt)}. Each delivery
              is signed with both secrets during that window.
            </p>
          ) : null}

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Verify deliveries</p>
            <p className="text-sm text-muted-foreground">
              Each POST is signed with Standard Webhooks headers (`webhook-id`,
              `webhook-timestamp`, `webhook-signature`). The body names the event
              and includes `data.escrow` when the read model can provide it; that
              field can be null. Deduplicate by `webhook-id`. Your server should
              answer 2xx in under 15 seconds.
            </p>
            <pre className="overflow-x-auto rounded-lg border bg-muted/40 p-3 font-mono text-xs leading-relaxed">
              {WEBHOOK_VERIFICATION_EXAMPLE}
            </pre>
          </div>
        </div>

        <DialogFooter className="shrink-0">
          <Button type="button" onClick={() => onOpenChange(false)}>
            I have copied it
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
