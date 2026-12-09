import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const serverEnvSchema = createEnv({
  server: {
    SESSION_SECRET: z.string().min(32),
    CORE_API_URL: z.string().url(),
    CORE_API_URL_MAINNET: z.string().url().optional(),
    IDENTITY_API_URL: z.string().url(),
    // Must never reach the browser.
    IDENTITY_OPERATOR_TOKEN: z.string().min(1).optional(),
    BACKOFFICE_ADMIN_API_KEY: z.string().min(1).optional(),
    BACKOFFICE_ADMIN_API_KEY_MAINNET: z.string().min(1).optional(),
    // ESCROW_MANAGER key scoped to NEXT_PUBLIC_PAYROLL_PLATFORM_ID.
    // Used by /admin/payroll via /api/admin/payroll/core (not the SEP-10 session).
    PAYROLL_API_KEY: z.string().min(1).optional(),
    PAYROLL_API_KEY_MAINNET: z.string().min(1).optional(),
    ADMIN_ALLOWED_EMAIL_DOMAIN: z
      .string()
      .trim()
      .min(3)
      .regex(
        /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/,
        "ADMIN_ALLOWED_EMAIL_DOMAIN must be a bare lowercase domain (e.g. trustlesswork.com), without a leading @",
      ),
    // Optional until Resend domain is verified; payroll notify returns 503 if missing.
    RESEND_API_KEY: z.string().min(1).optional(),
    RESEND_FROM_EMAIL: z.string().min(3).optional(),
    RESEND_PAYROLL_PAYMENT_TEMPLATE_ID: z.string().min(1).optional(),
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
  },
  client: {},
  runtimeEnv: {
    SESSION_SECRET: process.env.SESSION_SECRET,
    CORE_API_URL: process.env.CORE_API_URL,
    CORE_API_URL_MAINNET: process.env.CORE_API_URL_MAINNET,
    IDENTITY_API_URL: process.env.IDENTITY_API_URL,
    IDENTITY_OPERATOR_TOKEN: process.env.IDENTITY_OPERATOR_TOKEN,
    BACKOFFICE_ADMIN_API_KEY: process.env.BACKOFFICE_ADMIN_API_KEY,
    BACKOFFICE_ADMIN_API_KEY_MAINNET:
      process.env.BACKOFFICE_ADMIN_API_KEY_MAINNET,
    PAYROLL_API_KEY: process.env.PAYROLL_API_KEY,
    PAYROLL_API_KEY_MAINNET: process.env.PAYROLL_API_KEY_MAINNET,
    ADMIN_ALLOWED_EMAIL_DOMAIN: process.env.ADMIN_ALLOWED_EMAIL_DOMAIN,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
    RESEND_PAYROLL_PAYMENT_TEMPLATE_ID:
      process.env.RESEND_PAYROLL_PAYMENT_TEMPLATE_ID,
    NODE_ENV: process.env.NODE_ENV,
  },
  emptyStringAsUndefined: true,
  skipValidation: process.env.SKIP_ENV_VALIDATION === "true",
});

export type ServerEnvConfig = typeof serverEnvSchema;
