"use client";

import { useFormContext } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { WEBHOOK_EVENTS } from "@/features/webhooks/constants/webhook-events";
import type { WebhookEventName } from "@/features/webhooks/constants/webhook-events";
import type { WebhookEndpointFormData } from "@/features/webhooks/schemas/webhook-endpoint.schema";

type WebhookEventFilterFieldsProps = {
  disabled?: boolean;
};

export const WebhookEventFilterFields = ({
  disabled = false,
}: WebhookEventFilterFieldsProps) => {
  const form = useFormContext<WebhookEndpointFormData>();
  const allEvents = form.watch("allEvents");

  return (
    <div className="flex flex-col gap-3">
      <FormField
        control={form.control}
        name="allEvents"
        render={({ field }) => (
          <FormItem className="flex flex-row items-center justify-between gap-3 space-y-0 rounded-lg border border-border px-3 py-2">
            <div className="space-y-1">
              <FormLabel>All events</FormLabel>
              <FormDescription>
                An empty filter receives every escrow event.
              </FormDescription>
            </div>
            <FormControl>
              <Switch
                checked={field.value}
                disabled={disabled}
                onCheckedChange={field.onChange}
              />
            </FormControl>
          </FormItem>
        )}
      />

      {!allEvents ? (
        <FormField
          control={form.control}
          name="eventNames"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Events</FormLabel>
              <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
                {WEBHOOK_EVENTS.map((event) => {
                  const checked = field.value.includes(event.name);
                  return (
                    <label
                      key={event.name}
                      className="flex items-start gap-3 text-sm"
                    >
                      <Checkbox
                        checked={checked}
                        disabled={disabled}
                        onCheckedChange={(value) => {
                          const next = new Set<WebhookEventName>(field.value);
                          if (value === true) {
                            next.add(event.name);
                          } else {
                            next.delete(event.name);
                          }
                          field.onChange([...next]);
                        }}
                      />
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="font-medium">{event.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {event.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      ) : null}
    </div>
  );
};
