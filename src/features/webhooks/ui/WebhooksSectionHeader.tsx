"use client";

import { CardDescription, CardTitle } from "@/components/ui/card";
import { WEBHOOK_ENDPOINT_LIMIT } from "@/features/webhooks/constants/webhook.constants";
import { WebhooksNetworkTabs } from "@/features/webhooks/ui/WebhooksNetworkTabs";
import { getWebhookNetworkLabel } from "@/features/webhooks/utils/webhook-endpoint.helper";
import type { NetworkType } from "@/types/network.entity";

type WebhooksSectionHeaderProps = {
  network: NetworkType;
  organizationName?: string;
  endpointCount: number;
  onNetworkChange: (network: NetworkType) => void;
};

export const WebhooksSectionHeader = ({
  network,
  organizationName,
  endpointCount,
  onNetworkChange,
}: WebhooksSectionHeaderProps) => {
  const networkLabel = getWebhookNetworkLabel(network);

  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-1">
        <CardTitle>Webhook endpoints</CardTitle>
        <CardDescription>
          Signed escrow events for {networkLabel}
          {organizationName ? ` · ${organizationName}` : ""}. This network is
          independent of the switch in the header. Up to{" "}
          {WEBHOOK_ENDPOINT_LIMIT} endpoints per organization and network
          {endpointCount > 0 ? ` (${endpointCount}/${WEBHOOK_ENDPOINT_LIMIT})` : ""}.
        </CardDescription>
      </div>
      <WebhooksNetworkTabs
        network={network}
        onNetworkChange={onNetworkChange}
      />
    </div>
  );
};
