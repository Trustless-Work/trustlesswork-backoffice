import type { ClientEnvConfig } from "@/lib/env/client-env-schema";

export class PayrollEnv {
  constructor(private readonly config: ClientEnvConfig) {}

  get platformId(): string | undefined {
    return this.config.NEXT_PUBLIC_PAYROLL_PLATFORM_ID;
  }

  get disputeResolver(): string | undefined {
    return this.config.NEXT_PUBLIC_PAYROLL_DISPUTE_RESOLVER;
  }

  /** Escrow `roles.admin` — independent from Alberto / other control roles. */
  get admin(): string | undefined {
    return this.config.NEXT_PUBLIC_PAYROLL_ADMIN;
  }

  get albertoAddress(): string | undefined {
    return this.config.NEXT_PUBLIC_PAYROLL_ALBERTO_ADDRESS;
  }

  get joelAddress(): string | undefined {
    return this.config.NEXT_PUBLIC_PAYROLL_JOEL_ADDRESS;
  }

  get calebAddress(): string | undefined {
    return this.config.NEXT_PUBLIC_PAYROLL_CALEB_ADDRESS;
  }

  get armandoAddress(): string | undefined {
    return this.config.NEXT_PUBLIC_PAYROLL_ARMANDO_ADDRESS;
  }
}
