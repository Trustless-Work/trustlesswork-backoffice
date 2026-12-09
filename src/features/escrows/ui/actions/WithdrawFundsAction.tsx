"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  EMPTY_PAYOUT_ROW,
  useWithdrawFundsForm,
} from "@/features/escrows/hooks/useEscrowActionForms";
import { useEscrowActionsContext } from "@/features/escrows/providers/EscrowActionsProvider";
import type { WithdrawFundsFormData } from "@/features/escrows/schemas/escrow-action.schemas";
import type { EscrowActionProps } from "@/features/escrows/types/escrow-action.types";
import { ActionTrigger } from "@/features/escrows/ui/actions/ActionTrigger";
import { PayoutRowsFields } from "@/features/escrows/ui/actions/PayoutRowsFields";

export const WithdrawFundsAction = ({
  escrow,
  triggerVariant,
  icon,
  triggerMode = "button",
}: EscrowActionProps) => {
  const [open, setOpen] = useState(false);
  const form = useWithdrawFundsForm();
  const { withdraw, loading, walletAddress } = useEscrowActionsContext();

  const handleSubmit = form.handleSubmit(
    async (values: WithdrawFundsFormData) => {
      if (!walletAddress) {
        return;
      }

      const result = await withdraw({
        contractId: escrow.contractId,
        disputeResolver: walletAddress,
        distributions: values.rows,
      });

      if (result) {
        setOpen(false);
        form.reset({ rows: [EMPTY_PAYOUT_ROW] });
      }
    },
  );

  return (
    <>
      <ActionTrigger
        label="Withdraw Remaining"
        triggerMode={triggerMode}
        triggerVariant={triggerVariant}
        icon={icon}
        onActivate={() => setOpen(true)}
      />

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            form.reset({ rows: [EMPTY_PAYOUT_ROW] });
          }
        }}
      >
        <DialogContent className="sm:max-w-xl">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Withdraw Remaining Funds</DialogTitle>
            </DialogHeader>
            <PayoutRowsFields form={form} disabled={loading} />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                Withdraw
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
