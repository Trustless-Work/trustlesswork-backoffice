import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NetworkType } from "@/types/network.entity";

const coreFetch = vi.fn();

function mockCores(urls: Partial<Record<NetworkType, string>>) {
  vi.doMock("@/lib/env", () => ({
    serverEnv: {
      api: { coreApiUrlFor: (network: NetworkType) => urls[network] },
    },
  }));
  vi.doMock("@/lib/core-fetch", () => ({ coreFetch }));
}

const BOTH_CORES = {
  testnet: "https://testnet.example.com",
  mainnet: "https://mainnet.example.com",
};

async function provision(preferred: NetworkType = "testnet") {
  const { provisionPlatform } = await import("@/lib/provision-platforms");
  const pending = provisionPlatform("Acme", "user-token", preferred);
  await vi.runAllTimersAsync();
  return pending;
}

describe("provisionPlatform", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    coreFetch.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("creates the platform once, on the preferred core, with the user's token", async () => {
    mockCores(BOTH_CORES);
    coreFetch.mockResolvedValue(new Response("{}", { status: 201 }));

    await expect(provision("mainnet")).resolves.toBe(true);

    expect(coreFetch).toHaveBeenCalledTimes(1);
    const [path, init, bearer] = coreFetch.mock.calls[0];
    expect(path).toBe("/platforms");
    expect(init.network).toBe("mainnet");
    expect(init.body).toBe(JSON.stringify({ name: "Acme" }));
    expect(bearer).toBe("user-token");
  });

  it("falls back to a configured core when the preferred one is not", async () => {
    mockCores({ testnet: BOTH_CORES.testnet });
    coreFetch.mockResolvedValue(new Response("{}", { status: 201 }));

    await expect(provision("mainnet")).resolves.toBe(true);
    expect(coreFetch).toHaveBeenCalledTimes(1);
    expect(coreFetch.mock.calls[0][1].network).toBe("testnet");
  });

  it("fails without a call when no core is configured", async () => {
    mockCores({});

    await expect(provision()).resolves.toBe(false);
    expect(coreFetch).not.toHaveBeenCalled();
  });

  it("retries on 401 while the user mirror catches up", async () => {
    mockCores(BOTH_CORES);
    coreFetch
      .mockResolvedValueOnce(new Response("{}", { status: 401 }))
      .mockResolvedValueOnce(new Response("{}", { status: 401 }))
      .mockResolvedValueOnce(new Response("{}", { status: 201 }));

    await expect(provision()).resolves.toBe(true);
    expect(coreFetch).toHaveBeenCalledTimes(3);
  });

  it("gives up after two retries", async () => {
    mockCores(BOTH_CORES);
    coreFetch.mockImplementation(
      async () => new Response("{}", { status: 401 }),
    );

    await expect(provision()).resolves.toBe(false);
    expect(coreFetch).toHaveBeenCalledTimes(3);
  });

  it("does not retry other failures, nor try a second core", async () => {
    mockCores(BOTH_CORES);
    coreFetch.mockResolvedValue(new Response("{}", { status: 503 }));

    await expect(provision()).resolves.toBe(false);
    expect(coreFetch).toHaveBeenCalledTimes(1);
  });

  it("reports a network error as a failure instead of throwing", async () => {
    mockCores(BOTH_CORES);
    coreFetch.mockRejectedValue(new Error("network down"));

    await expect(provision()).resolves.toBe(false);
    expect(coreFetch).toHaveBeenCalledTimes(1);
  });
});
