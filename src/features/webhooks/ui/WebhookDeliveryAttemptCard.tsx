"use client";

import { Badge } from "@/components/ui/badge";
import type { WebhookDeliveryAttempt } from "@/features/webhooks/types/webhook.types";
import {
  formatWebhookDuration,
  formatWebhookPayload,
  getWebhookDeliveryErrorLabel,
  getWebhookDeliveryTriggerLabel,
} from "@/features/webhooks/utils/webhook-delivery.helper";
import { formatIsoDateTimeCompact } from "@/helpers/format.helper";

type WebhookDeliveryAttemptCardProps = {
  attempt: WebhookDeliveryAttempt;
};

const PlainBlock = ({ value }: { value: string }) => (
  <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-muted/30 p-3 font-mono text-xs text-foreground">
    {value}
  </pre>
);

export const WebhookDeliveryAttemptCard = ({
  attempt,
}: WebhookDeliveryAttemptCardProps) => {
  const payload = formatWebhookPayload(attempt.payload);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="outline">
          {getWebhookDeliveryTriggerLabel(attempt.trigger)}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {formatIsoDateTimeCompact(attempt.attemptedAt)}
          {" · "}
          {formatWebhookDuration(attempt.durationMs)}
        </span>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <span>HTTP {attempt.responseStatus ?? "-"}</span>
        {attempt.errorCode ? (
          <span className="text-muted-foreground">
            {getWebhookDeliveryErrorLabel(attempt.errorCode)}
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-1.5">
        <p className="text-xs text-muted-foreground">Response</p>
        {attempt.responseBody ? (
          <PlainBlock value={attempt.responseBody} />
        ) : (
          <p className="text-sm text-muted-foreground">No response body</p>
        )}
      </div>
      {payload ? (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs text-muted-foreground">Payload</p>
          <PlainBlock value={payload} />
        </div>
      ) : null}
    </div>
  );
};
