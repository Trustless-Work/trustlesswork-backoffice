"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  STELLAR_PAYOUT_CHAIN,
  changeMilestoneStatusSchema,
  createManageMilestonesSchema,
  fundEscrowSchema,
  resolveDisputeSchema,
  startDisputeSchema,
  updateEscrowSchema,
  withdrawFundsSchema,
  type ChangeMilestoneStatusFormData,
  type FundEscrowFormData,
  type FundEscrowFormInput,
  type ManageMilestonesFormData,
  type ResolveDisputeFormData,
  type ResolveDisputeFormInput,
  type StartDisputeFormData,
  type UpdateEscrowFormData,
  type WithdrawFundsFormData,
  type WithdrawFundsFormInput,
} from "@/features/escrows/schemas/escrow-action.schemas";
import type { StoredEscrow } from "@/features/escrows/types/escrow.types";
import { buildUpdateEscrowDefaultValues } from "@/features/escrows/utils/update-escrow-payload.helper";
import type { ManageMilestonesDefaultValues } from "@/features/escrows/utils/manage-milestones.helper";

export function useFundEscrowForm() {
  return useForm<FundEscrowFormInput, unknown, FundEscrowFormData>({
    resolver: zodResolver(fundEscrowSchema),
    defaultValues: { amount: "" },
    mode: "onChange",
  });
}

/** An empty dispute or withdraw entry, paid on Stellar. */
export const EMPTY_PAYOUT_ROW = {
  address: "",
  amount: "",
  payoutChain: STELLAR_PAYOUT_CHAIN,
  payoutRecipient: "",
} satisfies WithdrawFundsFormInput;

export function useWithdrawFundsForm(defaultAddress = "") {
  return useForm<WithdrawFundsFormInput, unknown, WithdrawFundsFormData>({
    resolver: zodResolver(withdrawFundsSchema),
    defaultValues: { ...EMPTY_PAYOUT_ROW, address: defaultAddress },
    mode: "onChange",
  });
}

export function useUpdateEscrowForm(escrow: StoredEscrow) {
  return useForm<UpdateEscrowFormData>({
    resolver: zodResolver(updateEscrowSchema),
    defaultValues: buildUpdateEscrowDefaultValues(escrow),
    mode: "onChange",
  });
}

export function useStartDisputeForm() {
  return useForm<StartDisputeFormData>({
    resolver: zodResolver(startDisputeSchema),
    defaultValues: { reason: "" },
    mode: "onChange",
  });
}

export function useChangeMilestoneStatusForm(defaultStatus = "") {
  return useForm<ChangeMilestoneStatusFormData>({
    resolver: zodResolver(changeMilestoneStatusSchema),
    defaultValues: { newStatus: defaultStatus, newEvidence: "" },
    mode: "onChange",
  });
}

export function useResolveDisputeForm(
  defaultRows: ResolveDisputeFormInput["rows"] = [EMPTY_PAYOUT_ROW],
) {
  return useForm<ResolveDisputeFormInput, unknown, ResolveDisputeFormData>({
    resolver: zodResolver(resolveDisputeSchema),
    defaultValues: { rows: defaultRows },
    mode: "onChange",
  });
}

export function useManageMilestonesForm(params: {
  isMulti: boolean;
  approversCount: number;
  existingCount: number;
  defaultValues: ManageMilestonesDefaultValues;
}) {
  return useForm<ManageMilestonesFormData>({
    resolver: zodResolver(
      createManageMilestonesSchema({
        isMulti: params.isMulti,
        approversCount: params.approversCount,
        existingCount: params.existingCount,
      }),
    ),
    defaultValues: params.defaultValues,
    mode: "onChange",
  });
}
