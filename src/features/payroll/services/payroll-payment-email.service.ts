import { Resend } from "resend";
import {
  PAYROLL_EMAIL_LOGO_CONTENT_ID,
  PAYROLL_PAYMENT_KIND_LABEL,
} from "@/features/payroll/constants/payroll-email.constants";
import type {
  PayrollPaymentNotifyItem,
  PayrollPaymentNotifyPayload,
} from "@/features/payroll/schemas/payroll-payment-email.schema";
import { readPayrollEmailLogoBytes } from "@/features/payroll/utils/payroll-email-logo.helper";
import {
  buildPayrollPaymentReceiptPdf,
  payrollReceiptFilename,
} from "@/features/payroll/utils/payroll-payment-receipt-pdf.helper";
import { formatAssetAmount } from "@/helpers/format.helper";
import { getStellarExpertTransactionUrl } from "@/helpers/escrow-explorer.helper";
import { serverEnv } from "@/lib/env";

export type PayrollPaymentEmailResult = {
  readonly email: string;
  readonly ok: boolean;
  readonly emailId?: string;
  readonly error?: string;
};

function formatPaidAtLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

async function sendOnePaymentEmail(
  resend: Resend,
  payload: PayrollPaymentNotifyPayload,
  payment: PayrollPaymentNotifyItem,
): Promise<PayrollPaymentEmailResult> {
  const paidAtLabel = formatPaidAtLabel(payload.paidAt);
  const amountFormatted = formatAssetAmount(payment.amount);
  const txUrl = getStellarExpertTransactionUrl(payload.network, payload.txHash);
  const kindLabel = PAYROLL_PAYMENT_KIND_LABEL[payment.kind];

  const [pdfBytes, logoBytes] = await Promise.all([
    buildPayrollPaymentReceiptPdf({
      contractTitle: payload.contractTitle,
      contractId: payload.contractId,
      periodLabel: payload.periodLabel,
      txHash: payload.txHash,
      paidAtLabel,
      payment,
    }),
    readPayrollEmailLogoBytes(),
  ]);

  const { data, error } = await resend.emails.send(
    {
      from: serverEnv.email.resendFromEmail,
      to: [payment.email],
      subject: `Payment received — ${payload.periodLabel}`,
      template: {
        id: serverEnv.email.payrollPaymentTemplateId,
        variables: {
          RECIPIENT_NAME: payment.displayName,
          PERIOD_LABEL: payload.periodLabel,
          AMOUNT_FORMATTED: amountFormatted,
          CONTRACT_TITLE: payload.contractTitle,
          CONTRACT_ID: payload.contractId,
          TX_HASH: payload.txHash,
          TX_URL: txUrl,
          PAID_AT: `${paidAtLabel} UTC`,
          PAYMENT_KIND_LABEL: kindLabel,
          RECEIVER_WALLET: payment.receiver,
        },
      },
      attachments: [
        {
          filename: "trustless-work-logo.png",
          content: logoBytes,
          contentType: "image/png",
          contentId: PAYROLL_EMAIL_LOGO_CONTENT_ID,
        },
        {
          filename: payrollReceiptFilename({
            periodLabel: payload.periodLabel,
            displayName: payment.displayName,
            kind: payment.kind,
          }),
          content: Buffer.from(pdfBytes),
          contentType: "application/pdf",
        },
      ],
    },
    {
      idempotencyKey: `payroll-pay/${payload.txHash}/${payment.kind}/${payment.receiver}`.slice(
        0,
        256,
      ),
    },
  );

  if (error) {
    return {
      email: payment.email,
      ok: false,
      error: error.message,
    };
  }

  return {
    email: payment.email,
    ok: true,
    emailId: data?.id,
  };
}

export async function sendPayrollPaymentEmails(
  payload: PayrollPaymentNotifyPayload,
): Promise<PayrollPaymentEmailResult[]> {
  const apiKey = serverEnv.email.resendApiKey;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const resend = new Resend(apiKey);
  const results: PayrollPaymentEmailResult[] = [];

  for (const payment of payload.payments) {
    results.push(await sendOnePaymentEmail(resend, payload, payment));
  }

  return results;
}
