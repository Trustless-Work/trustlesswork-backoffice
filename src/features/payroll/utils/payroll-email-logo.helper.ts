import { readFile } from "node:fs/promises";
import path from "node:path";
import { PAYROLL_EMAIL_LOGO_PATH } from "@/features/payroll/constants/payroll-email.constants";

let cachedLogoBytes: Buffer | null = null;

export async function readPayrollEmailLogoBytes(): Promise<Buffer> {
  if (cachedLogoBytes) {
    return cachedLogoBytes;
  }

  const absolutePath = path.join(process.cwd(), PAYROLL_EMAIL_LOGO_PATH);
  cachedLogoBytes = await readFile(absolutePath);
  return cachedLogoBytes;
}
