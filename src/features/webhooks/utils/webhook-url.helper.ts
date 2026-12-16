import { WEBHOOK_URL_MAX_LENGTH } from "@/features/webhooks/constants/webhook.constants";

const INTERNAL_HOSTNAME_SUFFIXES = [".local", ".localhost", ".internal"] as const;

function isPrivateIpv4Hostname(hostname: string): boolean {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(hostname);
  if (!match) {
    return false;
  }

  const octets = match.slice(1).map(Number);
  if (!octets.every((octet) => octet <= 255)) {
    return false;
  }

  const [first, second] = octets;
  return (
    first === 0 ||
    first === 10 ||
    first === 127 ||
    (first === 100 && second >= 64 && second <= 127) ||
    (first === 169 && second === 254) ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168) ||
    (first === 198 && (second === 18 || second === 19)) ||
    first >= 224
  );
}

export function getWebhookUrlFormIssue(raw: string): string | null {
  const value = raw.trim();
  if (!value) {
    return "URL is required";
  }

  if (value.length > WEBHOOK_URL_MAX_LENGTH) {
    return `URL must be ${WEBHOOK_URL_MAX_LENGTH} characters or less`;
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return "Enter a valid HTTPS URL";
  }

  if (url.protocol !== "https:") {
    return "Enter a valid HTTPS URL";
  }

  if (url.username !== "" || url.password !== "") {
    return "URLs cannot include a username or password";
  }

  const host = url.hostname.toLowerCase().replace(/\.+$/, "");
  const bare =
    host.startsWith("[") && host.endsWith("]") ? host.slice(1, -1) : host;

  if (
    host === "" ||
    host === "localhost" ||
    INTERNAL_HOSTNAME_SUFFIXES.some((suffix) => host.endsWith(suffix)) ||
    isPrivateIpv4Hostname(bare) ||
    bare === "::1"
  ) {
    return "Use a public HTTPS URL. Localhost, private IPs, and internal hosts are rejected.";
  }

  return null;
}
