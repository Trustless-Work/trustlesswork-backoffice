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
  useResolveDisputeForm,
} from "@/features/escrows/hooks/useEscrowActionForms";
import { useEscrowActionsContext } from "@/features/escrows/providers/EscrowActionsProvider";
import type { ResolveDisputeFormData } from "@/features/escrows/schemas/escrow-action.schemas";
import type {
  EscrowActionProps,
  EscrowMilestoneActionProps,
} from "@/features/escrows/types/escrow-action.types";
import { isStoredMultiReleaseEscrow } from "@/features/escrows/types/escrow.types";
import { ActionTrigger } from "@/features/escrows/ui/actions/ActionTrigger";
import { PayoutRowsFields } from "@/features/escrows/ui/actions/PayoutRowsFields";
import { formatMilestoneNumbers } from "@/features/escrows/utils/milestone-batch.helper";

type ResolveDisputeActionProps = EscrowActionProps | EscrowMilestoneActionProps;

function hasMilestoneIndexes(
  props: ResolveDisputeActionProps,
): props is EscrowMilestoneActionProps {
  return "milestoneIndexes" in props;
}

export const ResolveDisputeAction = (props: ResolveDisputeActionProps) => {
  const {
    escrow,
    triggerVariant,
    icon,
    triggerMode = "button",
    label,
    compact,
    onSuccess,
  } = props;
  const milestoneIndexes = hasMilestoneIndexes(props)
    ? props.milestoneIndexes
    : undefined;
  const isMulti = isStoredMultiReleaseEscrow(escrow);
  const [open, setOpen] = useState(false);
  const form = useResolveDisputeForm();
  const { resolve, loading, walletAddress } = useEscrowActionsContext();

  if (isMulti && (!milestoneIndexes || milestoneIndexes.length === 0)) {
    return null;
  }

  const isBatch = (milestoneIndexes?.length ?? 0) > 1;
  const numbers = milestoneIndexes
    ? formatMilestoneNumbers(milestoneIndexes)
    : "";

  const handleSubmit = form.handleSubmit(
    async (values: ResolveDisputeFormData) => {
      if (!walletAddress) {
        return;
      }

      const result = isMulti
        ? await resolve({
            contractId: escrow.contractId,
            disputeResolver: walletAddress,
            distributions: values.rows,
            milestoneIndexes: milestoneIndexes ?? [],
          })
        : await resolve({
            contractId: escrow.contractId,
            disputeResolver: walletAddress,
            distributions: values.rows,
          });

      if (result) {
        setOpen(false);
        form.reset({ rows: [EMPTY_PAYOUT_ROW] });
        onSuccess?.();
      }
    },
  );

  return (
    <>
      <ActionTrigger
        label={label ?? "Resolve Dispute"}
        triggerMode={triggerMode}
        triggerVariant={triggerVariant}
        icon={icon}
        compact={compact}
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
              <DialogTitle>
                {isBatch ? "Resolve Disputes" : "Resolve Dispute"}
              </DialogTitle>
            </DialogHeader>
            {isBatch ? (
              <p className="text-sm text-muted-foreground">
                Resolves disputes for milestones {numbers} with the same
                distributions.
              </p>
            ) : null}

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
                Resolve Dispute
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
