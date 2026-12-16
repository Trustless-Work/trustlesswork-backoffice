import { describe, expect, it } from "vitest";
import { getWebhookUrlFormIssue } from "@/features/webhooks/utils/webhook-url.helper";

describe("getWebhookUrlFormIssue", () => {
  it("accepts a public https URL and rejects local or credentialed targets", () => {
    expect(getWebhookUrlFormIssue("https://hooks.example.com/tw")).toBeNull();
    expect(getWebhookUrlFormIssue("http://hooks.example.com/tw")).toBe(
      "Enter a valid HTTPS URL",
    );
    expect(
      getWebhookUrlFormIssue("https://user:pass@hooks.example.com/tw"),
    ).toBe("URLs cannot include a username or password");
    expect(getWebhookUrlFormIssue("https://localhost/hooks")).toBe(
      "Use a public HTTPS URL. Localhost, private IPs, and internal hosts are rejected.",
    );
    expect(getWebhookUrlFormIssue("https://10.0.0.8/hooks")).toBe(
      "Use a public HTTPS URL. Localhost, private IPs, and internal hosts are rejected.",
    );
  });
});
