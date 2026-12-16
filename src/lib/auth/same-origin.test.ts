import { describe, expect, it } from "vitest";
import { isSameOriginRequest } from "./same-origin";

function request(method: string, headers: Record<string, string>) {
  return new Request("https://dapp.trustlesswork.com/api/proxy/user/create", {
    method,
    headers,
  });
}

describe("isSameOriginRequest", () => {
  it("allows safe methods without Origin", () => {
    expect(isSameOriginRequest(request("GET", {}))).toBe(true);
  });

  it("allows writes from the same host", () => {
    expect(
      isSameOriginRequest(
        request("POST", {
          origin: "https://dapp.trustlesswork.com",
          host: "dapp.trustlesswork.com",
        }),
      ),
    ).toBe(true);
  });

  it("rejects writes from another origin", () => {
    expect(
      isSameOriginRequest(
        request("DELETE", {
          origin: "https://evil.example",
          host: "dapp.trustlesswork.com",
        }),
      ),
    ).toBe(false);
  });

  it("rejects writes without Origin", () => {
    expect(
      isSameOriginRequest(request("PUT", { host: "dapp.trustlesswork.com" })),
    ).toBe(false);
  });
});
