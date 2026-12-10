"use client";

import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateApiKey } from "@/features/api-keys/hooks/useCreateApiKey";
import { useCreateApiKeyForm } from "@/features/api-keys/hooks/useCreateApiKeyForm";
import { ApiKeysNetworkTabs } from "@/features/api-keys/ui/ApiKeysNetworkTabs";
import {
  API_KEY_EXPIRY_OPTIONS,
  DEFAULT_API_KEY_EXPIRY,
} from "@/features/api-keys/utils/api-key-lifetime.helper";
import { getApiKeyNetworkLabel } from "@/features/api-keys/utils/api-key-network.helper";
import { useActiveOrganization } from "@/providers/OrganizationProvider";
import type { NetworkType } from "@/types/network.entity";

type CreateApiKeyDialogProps = {
  network: NetworkType;
  onNetworkChange: (network: NetworkType) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (apiKey: string) => void;
};

export const CreateApiKeyDialog = ({
  network,
  onNetworkChange,
  open,
  onOpenChange,
  onCreated,
}: CreateApiKeyDialogProps) => {
  const { activeOrganization, activeOrganizationId } = useActiveOrganization();
  const canCreate = Boolean(activeOrganizationId);
  const networkLabel = getApiKeyNetworkLabel(network);

  const { mutateAsync, isPending } = useCreateApiKey({
    onCreated: (apiKey) => {
      onCreated(apiKey);
      onOpenChange(false);
    },
  });

  const { form, onSubmit } = useCreateApiKeyForm({
    platformId: activeOrganizationId ?? "",
    isSubmitting: isPending,
    onSubmit: async (values) => {
      await mutateAsync({ input: values, network });
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({ description: "", expiry: DEFAULT_API_KEY_EXPIRY });
    }
  }, [form, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create API key</DialogTitle>
          <DialogDescription>
            This key is issued for {networkLabel} and only authenticates
            against that network. The header switch does not change it.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <ApiKeysNetworkTabs
              network={network}
              onNetworkChange={onNetworkChange}
            />
            {!canCreate ? (
              <p className="text-sm text-muted-foreground">
                Select or create an organization in the team switcher before
                generating an API key.
              </p>
            ) : null}

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Production backend"
                      autoComplete="off"
                      disabled={isPending || !canCreate}
                    />
                  </FormControl>
                  {activeOrganization ? (
                    <FormDescription>
                      The key will be scoped to{" "}
                      <span className="font-medium text-foreground">
                        {activeOrganization.name}
                      </span>{" "}
                      on {networkLabel}.
                    </FormDescription>
                  ) : null}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="expiry"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Expires</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isPending || !canCreate}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {API_KEY_EXPIRY_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Keys that never expire are revoked automatically if they
                    go unused for a long time. You can rotate or revoke a key
                    at any moment.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || !canCreate}>
                {isPending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Creating...
                  </>
                ) : (
                  `Create ${networkLabel} key`
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
