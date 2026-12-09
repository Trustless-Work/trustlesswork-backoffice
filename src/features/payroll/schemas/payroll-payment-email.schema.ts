import { z } from "zod";

export const payrollPaymentNotifyItemSchema = z.object({
  email: z.string().email(),
  displayName: z.string().trim().min(1).max(120),
  amount: z.number().finite().nonnegative(),
  kind: z.enum(["salary", "test"]),
  receiver: z.string().trim().min(1).max(64),
});

export const payrollPaymentNotifySchema = z.object({
  contractId: z.string().trim().min(1).max(64),
  contractTitle: z.string().trim().min(1).max(200),
  periodLabel: z.string().trim().min(1).max(120),
  engagementId: z.string().trim().min(1).max(120),
  txHash: z.string().trim().min(1).max(128),
  network: z.enum(["testnet", "mainnet"]),
  paidAt: z.string().datetime(),
  payments: z.array(payrollPaymentNotifyItemSchema).min(1).max(50),
});

export type PayrollPaymentNotifyItem = z.infer<
  typeof payrollPaymentNotifyItemSchema
>;
export type PayrollPaymentNotifyPayload = z.infer<
  typeof payrollPaymentNotifySchema
>;
