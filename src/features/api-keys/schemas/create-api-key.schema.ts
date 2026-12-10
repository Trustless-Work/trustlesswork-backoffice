import { z } from "zod/v3";

export const createApiKeySchema = z.object({
  description: z
    .string()
    .trim()
    .max(200, "Description must be 200 characters or less"),
  expiry: z.enum(["never", "30", "90", "365"]),
});

export type CreateApiKeyFormData = z.infer<typeof createApiKeySchema>;
