import { describe, expect, it } from "vitest";
import { payrollPaymentNotifySchema } from "@/features/payroll/schemas/payroll-payment-email.schema";

describe("payrollPaymentNotifySchema", () => {
  it("accepts a valid salary notify payload", () => {
    const result = payrollPaymentNotifySchema.safeParse({
      contractId: "CDCONTRACT123456789012345678901234567890123456789012345",
      contractTitle: "Payroll - 1ra quincena - December 2026",
      periodLabel: "1ra quincena - December 2026",
      engagementId: "payroll-2026-12-Q1",
      txHash: "abc123def456",
      network: "testnet",
      paidAt: "2026-12-09T16:00:00.000Z",
      payments: [
        {
          email: "joel@trustlesswork.com",
          displayName: "Joel",
          amount: 1500,
          kind: "salary",
          receiver: "GA2JZ2QTVBA5D4XARELS5L2LFVMNMR5NOLDKVSE4DNHSYD7X74U4QB2P",
        },
      ],
    });

    expect(result.success).toBe(true);
  });

  it("rejects payloads without payments", () => {
    const result = payrollPaymentNotifySchema.safeParse({
      contractId: "C1",
      contractTitle: "Payroll",
      periodLabel: "1ra quincena - December 2026",
      engagementId: "payroll-2026-12-Q1",
      txHash: "abc",
      network: "testnet",
      paidAt: "2026-12-09T16:00:00.000Z",
      payments: [],
    });

    expect(result.success).toBe(false);
  });
});
