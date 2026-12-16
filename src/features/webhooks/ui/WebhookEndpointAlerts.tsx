"use client";

import { TriangleAlertIcon } from "lucide-react";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { isPreviousSecretStillValid } from "@/features/webhooks/utils/webhook-endpoint.helper";
import type { WebhookEndpoint } from "@/features/webhooks/types/webhook.types";
import { formatIsoDateTime } from "@/helpers/format.helper";

type WebhookEndpointAlertsProps = {
  endpoint: WebhookEndpoint;
  onReactivate: (endpoint: WebhookEndpoint) => void;
  isReactivating: boolean;
};

export const WebhookEndpointAlerts = ({
  endpoint,
  onReactivate,
  isReactivating,
}: WebhookEndpointAlertsProps) => {
  const showPreviousSecret = isPreviousSecretStillValid(
    endpoint.previousSecretExpiresAt,
  );
  const showAutoDisabled =
    !endpoint.active && Boolean(endpoint.autoDisabledAt);

  if (!showPreviousSecret && !showAutoDisabled) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2">
      {showAutoDisabled ? (
        <Alert>
          <TriangleAlertIcon />
          <AlertTitle>Disabled automatically</AlertTitle>
          <AlertDescription>
            Trustless Work stopped deliveries after repeated failures
            {endpoint.autoDisabledAt
              ? ` on ${formatIsoDateTime(endpoint.autoDisabledAt)}`
              : ""}
            . Reactivate the endpoint after your server is healthy again.
          </AlertDescription>
          <AlertAction>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isReactivating}
              onClick={() => onReactivate(endpoint)}
            >
              Reactivate
            </Button>
          </AlertAction>
        </Alert>
      ) : null}

      {showPreviousSecret && endpoint.previousSecretExpiresAt ? (
        <Alert>
          <AlertTitle>Previous secret still valid</AlertTitle>
          <AlertDescription>
            The previous signing secret remains valid until{" "}
            {formatIsoDateTime(endpoint.previousSecretExpiresAt)}.
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
};
