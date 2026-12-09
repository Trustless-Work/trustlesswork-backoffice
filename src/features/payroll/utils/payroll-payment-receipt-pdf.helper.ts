import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { PAYROLL_PAYMENT_KIND_LABEL } from "@/features/payroll/constants/payroll-email.constants";
import type { PayrollPaymentNotifyItem } from "@/features/payroll/schemas/payroll-payment-email.schema";
import { readPayrollEmailLogoBytes } from "@/features/payroll/utils/payroll-email-logo.helper";
import { formatAssetAmount } from "@/helpers/format.helper";
import { truncateStellarAddress } from "@/helpers/stellar.helper";

const PRIMARY = rgb(0 / 255, 107 / 255, 228 / 255);
const FOREGROUND = rgb(0.09, 0.09, 0.09);
const MUTED = rgb(0.45, 0.45, 0.45);
const BORDER = rgb(0.92, 0.92, 0.92);
const CARD_BG = rgb(0.96, 0.96, 0.96);
const WHITE = rgb(1, 1, 1);

export type PayrollPaymentReceiptPdfInput = {
  readonly contractTitle: string;
  readonly contractId: string;
  readonly periodLabel: string;
  readonly txHash: string;
  readonly paidAtLabel: string;
  readonly payment: PayrollPaymentNotifyItem;
};

function drawRoundedRect(
  page: ReturnType<PDFDocument["addPage"]>,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: ReturnType<typeof rgb>,
): void {
  page.drawRectangle({
    x,
    y,
    width,
    height,
    color: fill,
    borderColor: BORDER,
    borderWidth: 1,
  });
}

export async function buildPayrollPaymentReceiptPdf(
  input: PayrollPaymentReceiptPdfInput,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]);
  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const sansBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const marginX = 48;
  let cursorY = 720;

  try {
    const logoBytes = await readPayrollEmailLogoBytes();
    const logo = await doc.embedPng(logoBytes);
    const logoWidth = 40;
    const logoHeight = (logo.height / logo.width) * logoWidth;
    page.drawImage(logo, {
      x: marginX,
      y: cursorY - logoHeight + 8,
      width: logoWidth,
      height: logoHeight,
    });
    page.drawText("TRUSTLESS WORK", {
      x: marginX + logoWidth + 12,
      y: cursorY - 6,
      size: 10,
      font: sansBold,
      color: PRIMARY,
    });
  } catch {
    page.drawText("TRUSTLESS WORK", {
      x: marginX,
      y: cursorY,
      size: 10,
      font: sansBold,
      color: PRIMARY,
    });
  }

  cursorY -= 40;

  page.drawText("Payment received", {
    x: marginX,
    y: cursorY,
    size: 22,
    font: sansBold,
    color: FOREGROUND,
  });
  cursorY -= 22;

  page.drawText(
    `${input.payment.displayName} · ${PAYROLL_PAYMENT_KIND_LABEL[input.payment.kind]}`,
    {
      x: marginX,
      y: cursorY,
      size: 11,
      font: sans,
      color: MUTED,
    },
  );
  cursorY -= 36;

  drawRoundedRect(page, marginX, cursorY - 56, 516, 72, CARD_BG);
  page.drawText("Amount", {
    x: marginX + 16,
    y: cursorY - 18,
    size: 10,
    font: sans,
    color: MUTED,
  });
  page.drawText(`${formatAssetAmount(input.payment.amount)} USDC`, {
    x: marginX + 16,
    y: cursorY - 44,
    size: 20,
    font: sansBold,
    color: FOREGROUND,
  });
  cursorY -= 100;

  const rows: ReadonlyArray<{ label: string; value: string }> = [
    { label: "Contract", value: input.contractTitle },
    { label: "Period", value: input.periodLabel },
    {
      label: "Payment type",
      value: PAYROLL_PAYMENT_KIND_LABEL[input.payment.kind],
    },
    { label: "Date", value: input.paidAtLabel },
    {
      label: "Receiver",
      value: truncateStellarAddress(input.payment.receiver, 8, 8),
    },
    { label: "Transaction", value: truncateStellarAddress(input.txHash, 10, 10) },
    {
      label: "Contract ID",
      value: truncateStellarAddress(input.contractId, 8, 8),
    },
  ];

  drawRoundedRect(
    page,
    marginX,
    cursorY - rows.length * 36 - 8,
    516,
    rows.length * 36 + 16,
    WHITE,
  );

  for (const row of rows) {
    page.drawText(row.label, {
      x: marginX + 16,
      y: cursorY - 8,
      size: 9,
      font: sans,
      color: MUTED,
    });
    page.drawText(row.value, {
      x: marginX + 16,
      y: cursorY - 24,
      size: 11,
      font: sansBold,
      color: FOREGROUND,
    });
    cursorY -= 36;
  }

  cursorY -= 28;
  page.drawText(
    "This receipt confirms an on-chain payroll release via Trustless Work.",
    {
      x: marginX,
      y: cursorY,
      size: 9,
      font: sans,
      color: MUTED,
    },
  );

  return doc.save();
}

export function payrollReceiptFilename(input: {
  readonly periodLabel: string;
  readonly displayName: string;
  readonly kind: "salary" | "test";
}): string {
  const slug = `${input.periodLabel}-${input.displayName}-${input.kind}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

  return `payroll-receipt-${slug || "payment"}.pdf`;
}
