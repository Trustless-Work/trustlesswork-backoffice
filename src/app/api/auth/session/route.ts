import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, getSessionSecret } from "@/lib/auth/config";
import { verifySessionToken } from "@/lib/auth/session-token";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json(
      { code: "AUTH_NOT_CONFIGURED" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const address = await verifySessionToken(
    req.cookies.get(SESSION_COOKIE)?.value,
    secret,
  );

  return NextResponse.json(
    { authenticated: address !== null, address },
    { headers: { "Cache-Control": "no-store" } },
  );
}
