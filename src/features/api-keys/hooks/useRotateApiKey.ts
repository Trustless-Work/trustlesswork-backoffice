"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiKeysQueryKey } from "@/features/api-keys/hooks/useApiKeys";
import { apiKeyService } from "@/features/api-keys/services/api-key.service";
import { deactivateApiKeyInCache } from "@/features/api-keys/utils/api-keys-cache.helper";
import { formatIsoDateTime } from "@/helpers/format.helper";
import { parseApiError } from "@/lib/api-error";
import { playSound } from "@/lib/sounds";
import type { NetworkType } from "@/types/network.entity";

type RotateApiKeyVariables = {
  keyId: string;
  network: NetworkType;
  /** Hours the replaced key keeps working; 0 revokes it at once. */
  graceHours: number;
};

type UseRotateApiKeyOptions = {
  onRotated?: (apiKey: string) => void;
};

export function useRotateApiKey(options?: UseRotateApiKeyOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ keyId, network, graceHours }: RotateApiKeyVariables) =>
      apiKeyService.rotateApiKey(keyId, network, graceHours),
    onSuccess: (result, { keyId, network, graceHours }) => {
      options?.onRotated?.(result.apiKey);
      playSound("accept");
      toast.success("API key rotated", {
        description:
          graceHours === 0
            ? "The previous key was revoked. Copy your new key now — it won't be shown again."
            : `The previous key keeps working until ${formatIsoDateTime(result.replacedKeyValidUntil)}. Copy your new key now — it won't be shown again.`,
      });

      if (graceHours === 0) {
        deactivateApiKeyInCache(queryClient, keyId, network);
      }
      void queryClient.invalidateQueries({
        queryKey: apiKeysQueryKey(network),
      });
    },
    onError: (error) => {
      toast.error(parseApiError(error).detail);
    },
  });
}
