"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { WEBHOOK_ENDPOINT_NOT_FOUND_CODE } from "@/features/webhooks/constants/webhook.constants";
import { webhookEndpointsQueryKey } from "@/features/webhooks/hooks/useWebhookEndpoints";
import { webhookService } from "@/features/webhooks/services/webhook.service";
import type { RevealedWebhookSecret } from "@/features/webhooks/types/webhook.types";
import { formatIsoDateTime } from "@/helpers/format.helper";
import { parseApiError } from "@/lib/api-error";
import { playSound } from "@/lib/sounds";
import type { NetworkType } from "@/types/network.entity";

type RotateWebhookSecretVariables = {
  organizationId: string;
  network: NetworkType;
  endpointId: string;
};

type UseRotateWebhookSecretOptions = {
  onRotated?: (revealed: RevealedWebhookSecret) => void;
};

export function useRotateWebhookSecret(
  options?: UseRotateWebhookSecretOptions,
) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({
      organizationId,
      network,
      endpointId,
    }: RotateWebhookSecretVariables) =>
      webhookService.rotateSecret(organizationId, endpointId, network),
    onSuccess: (result, { organizationId, network }) => {
      void queryClient.invalidateQueries({
        queryKey: webhookEndpointsQueryKey(organizationId, network),
      });
      playSound("accept");
      toast.success("Webhook secret rotated", {
        description: result.previousSecretExpiresAt
          ? `The previous secret stays valid until ${formatIsoDateTime(result.previousSecretExpiresAt)}.`
          : "Copy the new secret now — it won't be shown again.",
      });
      options?.onRotated?.({
        secret: result.secret,
        previousSecretExpiresAt: result.previousSecretExpiresAt,
        reason: "rotated",
      });
    },
    onError: (error, { organizationId, network }) => {
      const parsed = parseApiError(error);
      if (parsed.code === WEBHOOK_ENDPOINT_NOT_FOUND_CODE) {
        void queryClient.invalidateQueries({
          queryKey: webhookEndpointsQueryKey(organizationId, network),
        });
        toast.error("This endpoint no longer exists. The list was refreshed.");
        return;
      }
      toast.error(parsed.detail);
    },
  });

  return {
    ...mutation,
    mutate: (
      variables: RotateWebhookSecretVariables,
      mutateOptions?: Parameters<typeof mutation.mutate>[1],
    ) => {
      mutation.mutate(variables, {
        ...mutateOptions,
        onSettled: (data, error, variables, onMutateResult, context) => {
          mutateOptions?.onSettled?.(
            data,
            error,
            variables,
            onMutateResult,
            context,
          );
          mutation.reset();
        },
      });
    },
  };
}
