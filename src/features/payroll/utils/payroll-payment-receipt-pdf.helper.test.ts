import { describe, expect, it } from "vitest";
import {
  buildPayrollPaymentReceiptPdf,
  payrollReceiptFilename,
} from "@/features/payroll/utils/payroll-payment-receipt-pdf.helper";

describe("payrollReceiptFilename", () => {
  it("slugifies period, name, and kind", () => {
    expect(
      payrollReceiptFilename({
        periodLabel: "1ra quincena - December 2026",
        displayName: "Joel Vargas",
        kind: "salary",
      }),
    ).toBe("payroll-receipt-1ra-quincena-december-2026-joel-vargas-salary.pdf");
  });
});

describe("buildPayrollPaymentReceiptPdf", () => {
  it("returns a non-empty PDF buffer", async () => {
    const bytes = await buildPayrollPaymentReceiptPdf({
      contractTitle: "Payroll - 1ra quincena - December 2026",
      contractId: "CDCONTRACT",
      periodLabel: "1ra quincena - December 2026",
      txHash: "abcdef0123456789",
      paidAtLabel: "Dec 9, 2026, 4:00 PM",
      payment: {
        email: "joel@trustlesswork.com",
        displayName: "Joel",
        amount: 1500,
        kind: "salary",
        receiver: "GA2JZ2QTVBA5D4XARELS5L2LFVMNMR5NOLDKVSE4DNHSYD7X74U4QB2P",
      },
    });

    expect(bytes.byteLength).toBeGreaterThan(100);
    expect(String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3])).toBe(
      "%PDF",
    );
  });
});
