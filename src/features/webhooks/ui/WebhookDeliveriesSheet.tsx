"use client";

import { ArrowLeftIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type {
  WebhookDeliveryFilters,
  WebhookEndpoint,
} from "@/features/webhooks/types/webhook.types";
import { WebhookDeliveriesPanel } from "@/features/webhooks/ui/WebhookDeliveriesPanel";
import { WebhookDeliveryDetailPanel } from "@/features/webhooks/ui/WebhookDeliveryDetailPanel";
import type { NetworkType } from "@/types/network.entity";

type WebhookDeliveriesSheetProps = {
  organizationId: string;
  network: NetworkType;
  endpoint: WebhookEndpoint | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const WebhookDeliveriesSheet = ({
  organizationId,
  network,
  endpoint,
  open,
  onOpenChange,
}: WebhookDeliveriesSheetProps) => {
  const [filters, setFilters] = useState<WebhookDeliveryFilters>({});
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    setFilters({});
    setSelectedDeliveryId(null);
  }, [endpoint?.id]);

  const title = endpoint?.description?.trim() || endpoint?.url || "Deliveries";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 overflow-hidden data-[side=right]:w-full data-[side=right]:sm:max-w-2xl">
        <SheetHeader className="pr-12">
          {selectedDeliveryId ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="-ml-2 w-fit"
              onClick={() => setSelectedDeliveryId(null)}
            >
              <ArrowLeftIcon />
              Deliveries
            </Button>
          ) : null}
          <SheetTitle>
            {selectedDeliveryId ? "Delivery" : "Deliveries"}
          </SheetTitle>
          <SheetDescription className="truncate">{title}</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          {endpoint && open && selectedDeliveryId ? (
            <WebhookDeliveryDetailPanel
              organizationId={organizationId}
              network={network}
              endpoint={endpoint}
              deliveryId={selectedDeliveryId}
              onMissing={() => setSelectedDeliveryId(null)}
            />
          ) : null}
          {endpoint && open && !selectedDeliveryId ? (
            <WebhookDeliveriesPanel
              organizationId={organizationId}
              network={network}
              endpointId={endpoint.id}
              filters={filters}
              onFiltersChange={setFilters}
              onSelect={setSelectedDeliveryId}
            />
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
};
