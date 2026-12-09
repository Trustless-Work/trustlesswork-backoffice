"use client";

import { PlusIcon, Trash2Icon } from "lucide-react";
import { Controller, useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EMPTY_PAYOUT_ROW } from "@/features/escrows/hooks/useEscrowActionForms";
import type {
  PayoutRowsFormData,
  PayoutRowsFormInput,
} from "@/features/escrows/schemas/escrow-action.schemas";
import { PayoutDestinationFields } from "@/features/escrows/ui/actions/PayoutDestinationFields";

type PayoutRowsFieldsProps = {
  form: UseFormReturn<PayoutRowsFormInput, unknown, PayoutRowsFormData>;
  disabled: boolean;
};

/** The distribution rows of Resolve Dispute and Withdraw Remaining. */
export const PayoutRowsFields = ({ form, disabled }: PayoutRowsFieldsProps) => {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "rows",
  });
  const errors = form.formState.errors.rows;

  return (
    <div className="flex max-h-[60vh] flex-col gap-3 overflow-y-auto py-4">
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="flex flex-col gap-2 rounded-md border p-3"
        >
          <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_140px_auto]">
            <Controller
              control={form.control}
              name={`rows.${index}.payoutChain`}
              render={({ field: chainField }) => (
                <PayoutDestinationFields
                  chain={chainField.value ?? EMPTY_PAYOUT_ROW.payoutChain}
                  onChainChange={chainField.onChange}
                  stellarAddress={form.register(`rows.${index}.address`)}
                  stellarAddressError={errors?.[index]?.address?.message}
                  recipient={form.register(`rows.${index}.payoutRecipient`)}
                  recipientError={errors?.[index]?.payoutRecipient?.message}
                  disabled={disabled}
                />
              )}
            />
            <div className="flex flex-col gap-1">
              <Input
                type="number"
                min={0}
                step="any"
                placeholder="Amount"
                {...form.register(`rows.${index}.amount`)}
              />
              {errors?.[index]?.amount ? (
                <p className="text-sm text-destructive">
                  {errors[index]?.amount?.message}
                </p>
              ) : null}
            </div>
            {fields.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => remove(index)}
              >
                <Trash2Icon />
              </Button>
            ) : null}
          </div>
        </div>
      ))}

      {errors?.root ? (
        <p className="text-sm text-destructive">{errors.root.message}</p>
      ) : null}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => append(EMPTY_PAYOUT_ROW)}
      >
        <PlusIcon />
        Add distribution
      </Button>
    </div>
  );
};
