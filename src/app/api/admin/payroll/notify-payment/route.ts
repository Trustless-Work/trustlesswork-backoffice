import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/features/admin-auth/services/admin-session.guard";
import { payrollPaymentNotifySchema } from "@/features/payroll/schemas/payroll-payment-email.schema";
import { sendPayrollPaymentEmails } from "@/features/payroll/services/payroll-payment-email.service";
import { createAdminForbiddenResponse } from "@/lib/admin-session-response";
import { validateSameOrigin } from "@/lib/bff-utils";
import { serverEnv } from "@/lib/env";

export async function POST(request: NextRequest) {
  const csrfError = validateSameOrigin(request);
  if (csrfError) {
    return csrfError;
  }

  const session = await getAdminSession();
  if (session.status !== "ok") {
    return createAdminForbiddenResponse(session.status);
  }

  if (!serverEnv.email.resendApiKey) {
    return NextResponse.json(
      {
        status: 503,
        code: "RESEND_NOT_CONFIGURED",
        title: "Service Unavailable",
        detail: "RESEND_API_KEY is not configured on the server.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        status: 400,
        code: "INVALID_JSON",
        title: "Bad Request",
        detail: "Request body must be valid JSON.",
      },
      { status: 400 },
    );
  }

  const parsed = payrollPaymentNotifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        status: 400,
        code: "VALIDATION_ERROR",
        title: "Bad Request",
        detail: "Invalid payroll payment notify payload.",
        issues: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  try {
    const results = await sendPayrollPaymentEmails(parsed.data);
    const failed = results.filter((result) => !result.ok);

    return NextResponse.json(
      {
        sent: results.filter((result) => result.ok).length,
        failed: failed.length,
        results,
      },
      { status: failed.length === results.length ? 502 : 200 },
    );
  } catch (error) {
    const detail =
      error instanceof Error ? error.message : "Failed to send payment emails";

    return NextResponse.json(
      {
        status: 502,
        code: "RESEND_SEND_FAILED",
        title: "Bad Gateway",
        detail,
      },
      { status: 502 },
    );
  }
}
