"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/features/escrows/ui/actions/ConfirmActionDialog";
import { useEscrowActionsContext } from "@/features/escrows/providers/EscrowActionsProvider";
import {
  isStoredMultiReleaseEscrow,
  type StoredEscrow,
} from "@/features/escrows/types/escrow.types";
import { notifyPayrollPayments } from "@/features/payroll/services/payroll-payment-notify.client";
import { mapMilestonesToPayrollRows } from "@/features/payroll/utils/payroll-members.helper";
import {
  buildPayrollTitle,
  formatPayrollPeriodLabel,
  parsePayrollPeriod,
} from "@/features/payroll/utils/payroll-naming.helper";
import useNetwork from "@/hooks/useNetwork";

type PayrollPayActionProps = {
  escrow: StoredEscrow;
  milestoneIndexes: number[];
  label: string;
  variant?: "default" | "outline" | "secondary";
  size?: "default" | "sm";
  className?: string;
  disabled?: boolean;
};

export const PayrollPayAction = ({
  escrow,
  milestoneIndexes,
  label,
  variant = "default",
  size = "sm",
  className,
  disabled = false,
}: PayrollPayActionProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { approveAndRelease, loading, walletAddress } =
    useEscrowActionsContext();
  const { currentNetwork } = useNetwork();

  if (!isStoredMultiReleaseEscrow(escrow) || milestoneIndexes.length === 0) {
    return null;
  }

  const isBatch = milestoneIndexes.length > 1;
  const usesCustomHeight = Boolean(className);

  const handleConfirm = async () => {
    if (!walletAddress) {
      return;
    }

    const result = await approveAndRelease({
      contractId: escrow.contractId,
      signer: walletAddress,
      milestoneIndexes,
    });

    if (!result) {
      return;
    }

    setConfirmOpen(false);

    const indexSet = new Set(milestoneIndexes);
    const payments = mapMilestonesToPayrollRows(escrow.milestones).filter(
      (row) => indexSet.has(row.index) && row.email.includes("@"),
    );

    if (payments.length === 0 || !result.txHash) {
      return;
    }

    const period = parsePayrollPeriod(escrow.engagementId);
    const periodLabel = period
      ? formatPayrollPeriodLabel(period)
      : escrow.engagementId;
    const contractTitle = period ? buildPayrollTitle(period) : escrow.title;

    void notifyPayrollPayments({
      contractId: escrow.contractId,
      contractTitle,
      periodLabel,
      engagementId: escrow.engagementId,
      txHash: result.txHash,
      network: currentNetwork,
      paidAt: new Date().toISOString(),
      payments: payments.map((row) => ({
        email: row.email,
        displayName: row.displayName,
        amount: row.amount,
        kind: row.kind,
        receiver: row.receiver,
      })),
    }).then((notifyResult) => {
      if (!notifyResult) {
        toast.warning("Payment released, but receipt email could not be sent.");
        return;
      }

      if (notifyResult.failed > 0) {
        toast.warning(
          `Payment released. ${notifyResult.sent} receipt email(s) sent, ${notifyResult.failed} failed.`,
        );
        return;
      }

      toast.success(
        notifyResult.sent === 1
          ? "Receipt email sent."
          : `${notifyResult.sent} receipt emails sent.`,
      );
    });
  };

  return (
    <>
      <Button
        type="button"
        size={usesCustomHeight ? "default" : size}
        variant={variant}
        className={className}
        disabled={disabled || loading || !walletAddress}
        onClick={() => setConfirmOpen(true)}
      >
        {label}
      </Button>

      <ConfirmActionDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={isBatch ? "Pay all pending?" : "Release payment?"}
        description={
          isBatch
            ? "This approves and releases every pending payment in one transaction."
            : "This approves and releases this payment. The action is irreversible."
        }
        confirmLabel={isBatch ? "Pay all" : "Pay"}
        loading={loading}
        onConfirm={handleConfirm}
      />
    </>
  );
};
