import type { StoredEscrow } from "@/features/escrows/types/escrow.types";
import {
  type EscrowBadgeVariant,
  isEscrowReleased,
} from "@/features/escrows/utils/escrow-display.helper";

export const PAYROLL_RUN_STATUSES = [
  "completed",
  "funded",
  "unfunded",
] as const;

export type PayrollRunStatus = (typeof PAYROLL_RUN_STATUSES)[number];

export function getPayrollRunStatus(input: {
  balance: number;
  escrow: StoredEscrow;
}): PayrollRunStatus {
  if (isEscrowReleased(input.escrow)) {
    return "completed";
  }

  if (input.balance > 0) {
    return "funded";
  }

  return "unfunded";
}

export function getPayrollRunStatusLabel(status: PayrollRunStatus): string {
  switch (status) {
    case "completed":
      return "Completed";
    case "funded":
      return "Funded";
    case "unfunded":
      return "Unfunded";
  }
}

export function getPayrollRunStatusBadgeVariant(
  status: PayrollRunStatus,
): EscrowBadgeVariant {
  switch (status) {
    case "completed":
      return "success";
    case "funded":
      return "secondary";
    case "unfunded":
      return "outline";
  }
}
