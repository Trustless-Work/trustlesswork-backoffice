"use client";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { WebhookEndpointFormData } from "@/features/webhooks/schemas/webhook-endpoint.schema";
import { WebhookEventFilterFields } from "@/features/webhooks/ui/WebhookEventFilterFields";
import type { UseFormReturn } from "react-hook-form";

type WebhookEndpointFormFieldsProps = {
  form: UseFormReturn<WebhookEndpointFormData>;
  disabled: boolean;
  organizationName?: string;
  networkLabel: string;
};

export const WebhookEndpointFormFields = ({
  form,
  disabled,
  organizationName,
  networkLabel,
}: WebhookEndpointFormFieldsProps) => (
  <>
    <FormField
      control={form.control}
      name="url"
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            URL <span className="text-destructive">*</span>
          </FormLabel>
          <FormControl>
            <Input
              {...field}
              placeholder="https://example.com/webhooks"
              autoComplete="off"
              disabled={disabled}
            />
          </FormControl>
          <FormDescription>
            Must be a public HTTPS URL. Trustless Work rejects localhost,
            private IPs, and credentials in the URL.
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />

    <FormField
      control={form.control}
      name="description"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Description</FormLabel>
          <FormControl>
            <Textarea
              {...field}
              placeholder="Production receiver"
              disabled={disabled}
            />
          </FormControl>
          {organizationName ? (
            <FormDescription>
              Scoped to{" "}
              <span className="font-medium text-foreground">
                {organizationName}
              </span>{" "}
              on {networkLabel}.
            </FormDescription>
          ) : null}
          <FormMessage />
        </FormItem>
      )}
    />

    <WebhookEventFilterFields disabled={disabled} />
  </>
);
