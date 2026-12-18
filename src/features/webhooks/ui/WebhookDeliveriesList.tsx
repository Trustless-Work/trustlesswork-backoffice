"use client";

import { EyeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { WebhookDeliverySummary } from "@/features/webhooks/types/webhook.types";
import { WebhookDeliveryStatusBadge } from "@/features/webhooks/ui/WebhookDeliveryStatusBadge";
import { formatWebhookDeliveryEventName } from "@/features/webhooks/utils/webhook-delivery.helper";
import { formatIsoDateTimeCompact } from "@/helpers/format.helper";
import { truncateStellarAddress } from "@/helpers/stellar.helper";

type WebhookDeliveriesListProps = {
  deliveries: WebhookDeliverySummary[];
  onSelect: (deliveryId: string) => void;
};

const httpStatus = (status: number | null) => status ?? "-";

const WebhookDeliveryCards = ({
  deliveries,
  onSelect,
}: WebhookDeliveriesListProps) => (
  <div className="flex flex-col gap-3 md:hidden">
    {deliveries.map((delivery) => (
      <button
        key={delivery.id}
        type="button"
        className="w-full cursor-pointer rounded-xl border-0 bg-transparent p-0 text-left"
        onClick={() => onSelect(delivery.id)}
      >
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-3">
            <CardTitle className="text-sm font-medium">
              {formatWebhookDeliveryEventName(delivery.eventName)}
            </CardTitle>
            <WebhookDeliveryStatusBadge status={delivery.status} />
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Contract</span>
              <span
                className="font-mono text-xs uppercase"
                title={delivery.contractId}
              >
                {truncateStellarAddress(delivery.contractId, 8, 6)}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">HTTP</span>
              <span className="text-sm">{httpStatus(delivery.lastResponseStatus)}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Attempts</span>
              <span className="text-sm">{delivery.attemptCount}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Created</span>
              <span className="text-sm">
                {formatIsoDateTimeCompact(delivery.createdAt)}
              </span>
            </div>
          </CardContent>
        </Card>
      </button>
    ))}
  </div>
);

const WebhookDeliveriesTable = ({
  deliveries,
  onSelect,
}: WebhookDeliveriesListProps) => (
  <div className="hidden md:block">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Event</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>HTTP</TableHead>
          <TableHead>Attempts</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="w-16 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {deliveries.map((delivery) => (
          <TableRow key={delivery.id}>
            <TableCell className="max-w-56">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-medium">
                  {formatWebhookDeliveryEventName(delivery.eventName)}
                </span>
                <span
                  className="font-mono text-xs uppercase text-muted-foreground"
                  title={delivery.contractId}
                >
                  {truncateStellarAddress(delivery.contractId, 8, 6)}
                </span>
              </div>
            </TableCell>
            <TableCell>
              <WebhookDeliveryStatusBadge status={delivery.status} />
            </TableCell>
            <TableCell>{httpStatus(delivery.lastResponseStatus)}</TableCell>
            <TableCell>{delivery.attemptCount}</TableCell>
            <TableCell>{formatIsoDateTimeCompact(delivery.createdAt)}</TableCell>
            <TableCell className="text-right">
              <div className="flex items-center justify-end gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`View delivery ${delivery.eventName}`}
                  title="View delivery"
                  onClick={() => onSelect(delivery.id)}
                >
                  <EyeIcon />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);

export const WebhookDeliveriesList = (props: WebhookDeliveriesListProps) => (
  <>
    <WebhookDeliveryCards {...props} />
    <WebhookDeliveriesTable {...props} />
  </>
);
