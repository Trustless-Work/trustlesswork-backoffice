import type { PayrollPaymentNotifyPayload } from "@/features/payroll/schemas/payroll-payment-email.schema";

export type PayrollPaymentNotifyResponse = {
  readonly sent: number;
  readonly failed: number;
};

export async function notifyPayrollPayments(
  payload: PayrollPaymentNotifyPayload,
): Promise<PayrollPaymentNotifyResponse | null> {
  try {
    const response = await fetch("/api/admin/payroll/notify-payment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return null;
    }

    const data: unknown = await response.json();
    if (
      typeof data !== "object" ||
      data === null ||
      !("sent" in data) ||
      !("failed" in data) ||
      typeof (data as { sent: unknown }).sent !== "number" ||
      typeof (data as { failed: unknown }).failed !== "number"
    ) {
      return null;
    }

    return {
      sent: (data as { sent: number }).sent,
      failed: (data as { failed: number }).failed,
    };
  } catch {
    return null;
  }
}
