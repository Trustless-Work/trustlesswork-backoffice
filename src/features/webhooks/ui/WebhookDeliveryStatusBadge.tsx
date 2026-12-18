import { Badge } from "@/components/ui/badge";
import type { WebhookDeliveryStatus } from "@/features/webhooks/types/webhook.types";
import { getWebhookDeliveryStatusLabel } from "@/features/webhooks/utils/webhook-delivery.helper";

type WebhookDeliveryStatusBadgeProps = {
  status: WebhookDeliveryStatus;
};

export const WebhookDeliveryStatusBadge = ({
  status,
}: WebhookDeliveryStatusBadgeProps) => {
  const label = getWebhookDeliveryStatusLabel(status);

  if (status === "succeeded") {
    return <Badge variant="success">{label}</Badge>;
  }

  if (status === "failed") {
    return <Badge variant="destructive">{label}</Badge>;
  }

  if (status === "retrying") {
    return <Badge variant="outline">{label}</Badge>;
  }

  return <Badge variant="secondary">{label}</Badge>;
};
