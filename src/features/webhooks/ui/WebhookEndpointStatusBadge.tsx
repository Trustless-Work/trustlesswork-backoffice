import { Badge } from "@/components/ui/badge";
import { getWebhookEndpointStatus } from "@/features/webhooks/utils/webhook-endpoint.helper";
import type { WebhookEndpoint } from "@/features/webhooks/types/webhook.types";

type WebhookEndpointStatusBadgeProps = {
  endpoint: WebhookEndpoint;
};

export const WebhookEndpointStatusBadge = ({
  endpoint,
}: WebhookEndpointStatusBadgeProps) => {
  const status = getWebhookEndpointStatus(endpoint);

  if (status === "active") {
    return <Badge variant="default">Active</Badge>;
  }

  if (status === "auto-disabled") {
    return <Badge variant="destructive">Disabled automatically</Badge>;
  }

  return <Badge variant="secondary">Disabled</Badge>;
};
