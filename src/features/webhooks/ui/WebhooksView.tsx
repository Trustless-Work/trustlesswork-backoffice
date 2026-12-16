"use client";

import { PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Container } from "@/components/shared/Container";
import { DashboardPageHeaderActions } from "@/components/shared/DashboardPageHeaderContext";
import { IntegrationPageTabs } from "@/components/shared/IntegrationPageTabs";
import { Button } from "@/components/ui/button";
import { WEBHOOK_ENDPOINT_LIMIT } from "@/features/webhooks/constants/webhook.constants";
import { useWebhookEndpoints } from "@/features/webhooks/hooks/useWebhookEndpoints";
import { useWebhookNetwork } from "@/features/webhooks/hooks/useWebhookNetwork";
import type {
  RevealedWebhookSecret,
  WebhookEndpoint,
} from "@/features/webhooks/types/webhook.types";
import { WebhookEndpointDialog } from "@/features/webhooks/ui/WebhookEndpointDialog";
import { WebhookSecretDialog } from "@/features/webhooks/ui/WebhookSecretDialog";
import { WebhooksSection } from "@/features/webhooks/ui/WebhooksSection";
import {
  getWebhookNetworkLabel,
  isWebhooksNotEnabledError,
} from "@/features/webhooks/utils/webhook-endpoint.helper";
import { useActiveOrganization } from "@/providers/OrganizationProvider";

export const WebhooksView = () => {
  const { network, setNetwork, ready } = useWebhookNetwork();
  const networkLabel = getWebhookNetworkLabel(network);
  const { activeOrganizationId, isLoading: orgLoading } =
    useActiveOrganization();
  const { endpoints, isError, error } = useWebhookEndpoints(
    activeOrganizationId,
    network,
    ready && !orgLoading,
  );
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<WebhookEndpoint | null>(null);
  const [revealedSecret, setRevealedSecret] =
    useState<RevealedWebhookSecret | null>(null);
  const [revealedNetwork, setRevealedNetwork] = useState(network);

  const notEnabled = isError && isWebhooksNotEnabledError(error);
  const atLimit = endpoints.length >= WEBHOOK_ENDPOINT_LIMIT;
  const canCreate =
    Boolean(activeOrganizationId) && !notEnabled && !atLimit && ready;
  const createDisabledReason = !activeOrganizationId
    ? "Select or create an organization first"
    : atLimit
      ? `This organization already has ${WEBHOOK_ENDPOINT_LIMIT} endpoints on ${networkLabel}`
      : undefined;

  useEffect(() => {
    setCreateDialogOpen(false);
  }, [activeOrganizationId]);

  useEffect(() => {
    setEditTarget(null);
    setRevealedSecret(null);
  }, [activeOrganizationId, network]);

  const handleSecretRevealed = (revealed: RevealedWebhookSecret) => {
    setRevealedNetwork(network);
    setRevealedSecret(revealed);
  };

  return (
    <>
      <DashboardPageHeaderActions>
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:w-auto lg:gap-4">
          {!notEnabled ? (
            <Button
              type="button"
              size="sm"
              disabled={!canCreate}
              title={createDisabledReason}
              onClick={() => setCreateDialogOpen(true)}
            >
              <PlusIcon />
              Add {networkLabel} endpoint
            </Button>
          ) : null}

          <div className="sm:ml-auto">
            <IntegrationPageTabs />
          </div>
        </div>
      </DashboardPageHeaderActions>

      <Container>
        <WebhooksSection
          network={network}
          queryEnabled={ready}
          onNetworkChange={setNetwork}
          onCreateRequest={() => setCreateDialogOpen(true)}
          onEditRequest={setEditTarget}
          onSecretRevealed={handleSecretRevealed}
        />
      </Container>

      <WebhookEndpointDialog
        mode="create"
        network={network}
        onNetworkChange={setNetwork}
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onCreated={handleSecretRevealed}
      />

      <WebhookEndpointDialog
        mode="edit"
        endpoint={editTarget}
        network={network}
        onNetworkChange={setNetwork}
        open={editTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditTarget(null);
          }
        }}
        onCreated={handleSecretRevealed}
      />

      <WebhookSecretDialog
        network={revealedNetwork}
        revealed={revealedSecret}
        onOpenChange={(open) => {
          if (!open) {
            setRevealedSecret(null);
          }
        }}
      />
    </>
  );
};
