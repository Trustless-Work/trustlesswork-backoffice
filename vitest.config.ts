import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vitest/config";

const localEscrowEntry = path.resolve(
  __dirname,
  "../react-library-trustless-work/src/index.ts",
);
const useLocalEscrowSdk = process.env.USE_LOCAL_ESCROW_SDK === "true";

if (useLocalEscrowSdk && !fs.existsSync(localEscrowEntry)) {
  throw new Error(
    `USE_LOCAL_ESCROW_SDK=true but local SDK entry not found at ${localEscrowEntry}`,
  );
}

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    env: {
      SKIP_ENV_VALIDATION: "true",
      SESSION_SECRET: "test-placeholder-secret-32chars-min!",
      CORE_API_URL: "https://api.dev.trustlesswork.com",
      IDENTITY_API_URL: "https://identity.dev.trustlesswork.com",
      NEXT_PUBLIC_SUPABASE_URL: "https://placeholder.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test-placeholder-publishable-key",
      NEXT_PUBLIC_PAYROLL_ADMIN:
        "GDKCIKFHX7YTANNRU6NJWRF3KCB26DBPJTNXRP32AQS2CXMTUX57YFF4",
      NEXT_PUBLIC_PAYROLL_ALBERTO_ADDRESS:
        "GCRYH6M5YLTGZTCAALJPIJGQZY4Z6XFFUVTINCELQG4OGLADUBTAE3OU",
      NEXT_PUBLIC_PAYROLL_JOEL_ADDRESS:
        "GA2JZ2QTVBA5D4XARELS5L2LFVMNMR5NOLDKVSE4DNHSYD7X74U4QB2P",
      NEXT_PUBLIC_PAYROLL_CALEB_ADDRESS:
        "GDLFM5N7NHETROARF247NIIEHMDMQVY77WK7GEHJX36CF5AATPV3DEVV",
      NEXT_PUBLIC_PAYROLL_ARMANDO_ADDRESS:
        "GDF4ETNBEJDQ3JGCL7FJP2XU533PZDVHVNWVJ3K7M2KKZOJJYC2SXK7T",
      ADMIN_ALLOWED_EMAIL_DOMAIN: "trustlesswork.com",
      NODE_ENV: "test",
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      ...(useLocalEscrowSdk
        ? { "@trustless-work/escrow": localEscrowEntry }
        : {}),
    },
  },
});
