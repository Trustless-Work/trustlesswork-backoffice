"use client";

import type { UseFormRegisterReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFeeQuote } from "@/features/cctp-bridge/hooks/useFeeQuote";
import {
  getCctpDestinationOptions,
  getCctpDomainLabel,
} from "@/features/cctp-bridge/lib/chains";
import { STELLAR_PAYOUT_CHAIN } from "@/features/escrows/schemas/escrow-action.schemas";

const SOLANA_CCTP_DOMAIN = 5;

type PayoutDestinationFieldsProps = {
  chain: string;
  onChainChange: (chain: string) => void;
  /** The Stellar recipient, asked only when the entry is paid on Stellar. */
  stellarAddress: UseFormRegisterReturn;
  stellarAddressError?: string;
  /** The recipient on another chain, asked only for a CCTP payout. */
  recipient: UseFormRegisterReturn;
  recipientError?: string;
  disabled?: boolean;
};

function formatUsdc(amount: number): string {
  return `$${amount.toFixed(amount < 1 ? 4 : 2)}`;
}

/**
 * Where one dispute or withdraw entry is paid: a Stellar address, or an
 * address on another chain through CCTP — then no Stellar address is
 * needed. The dispute resolver decides at signing time; the escrow stores
 * nothing.
 */
export const PayoutDestinationFields = ({
  chain,
  onChainChange,
  stellarAddress,
  stellarAddressError,
  recipient,
  recipientError,
  disabled,
}: PayoutDestinationFieldsProps) => {
  const options = getCctpDestinationOptions();
  const domain = chain === STELLAR_PAYOUT_CHAIN ? undefined : Number(chain);
  const feeQuote = useFeeQuote(domain);

  return (
    <div className="flex flex-col gap-2">
      <Select value={chain} onValueChange={onChainChange} disabled={disabled}>
        <SelectTrigger className="w-full" aria-label="Pay on">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={STELLAR_PAYOUT_CHAIN}>Pay on Stellar</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.domain} value={String(option.domain)}>
              Pay on {option.label} (CCTP)
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {domain === undefined ? (
        <>
          <Input
            placeholder="Recipient G…"
            autoComplete="off"
            disabled={disabled}
            {...stellarAddress}
          />
          {stellarAddressError ? (
            <p className="text-sm text-destructive">{stellarAddressError}</p>
          ) : null}
        </>
      ) : (
        <>
          <Input
            placeholder={
              domain === SOLANA_CCTP_DOMAIN
                ? "Solana wallet address"
                : `0x… address on ${getCctpDomainLabel(domain)}`
            }
            autoComplete="off"
            disabled={disabled}
            {...recipient}
          />
          {recipientError ? (
            <p className="text-sm text-destructive">{recipientError}</p>
          ) : null}
          <p className="text-xs text-muted-foreground">
            {feeQuote.isLoading
              ? "Checking the current fee..."
              : feeQuote.data
                ? `Forwarding fee ~${formatUsdc(feeQuote.data.estimatedFeeUsdc)} USDC, taken from this payout. It must stay under 10% of what the payout receives.`
                : "The forwarding fee is taken from this payout."}
          </p>
        </>
      )}
    </div>
  );
};
