"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createApiKeySchema,
  type CreateApiKeyFormData,
} from "@/features/api-keys/schemas/create-api-key.schema";
import type { CreateApiKeyInput } from "@/features/api-keys/types/api-key.types";
import {
  DEFAULT_API_KEY_EXPIRY,
  expiryOptionToIso,
} from "@/features/api-keys/utils/api-key-lifetime.helper";

type UseCreateApiKeyFormOptions = {
  platformId: string;
  onSubmit: (values: CreateApiKeyInput) => Promise<void>;
  isSubmitting: boolean;
};

export function useCreateApiKeyForm({
  platformId,
  onSubmit,
  isSubmitting,
}: UseCreateApiKeyFormOptions) {
  const form = useForm<CreateApiKeyFormData>({
    resolver: zodResolver(createApiKeySchema),
    defaultValues: {
      description: "",
      expiry: DEFAULT_API_KEY_EXPIRY,
    },
    mode: "onChange",
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    const description = values.description.trim();
    const expiresAt = expiryOptionToIso(values.expiry);

    await onSubmit({
      platformId,
      ...(description ? { description } : {}),
      ...(expiresAt ? { expiresAt } : {}),
    });
    form.reset({ description: "", expiry: DEFAULT_API_KEY_EXPIRY });
  });

  return {
    form,
    onSubmit: handleSubmit,
    isSubmitting,
  };
}
