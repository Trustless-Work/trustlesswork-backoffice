import type { ServerEnvConfig } from "@/lib/env/server-env-schema";

export class EmailEnv {
  constructor(private readonly config: ServerEnvConfig) {}

  get resendApiKey(): string | undefined {
    return this.config.RESEND_API_KEY?.trim() || undefined;
  }

  get resendFromEmail(): string {
    return (
      this.config.RESEND_FROM_EMAIL?.trim() ||
      "Trustless Work <team@trustlesswork.com>"
    );
  }

  get payrollPaymentTemplateId(): string {
    return (
      this.config.RESEND_PAYROLL_PAYMENT_TEMPLATE_ID?.trim() ||
      "payroll-payment-receipt"
    );
  }
}
