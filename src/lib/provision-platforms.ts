import { coreFetch } from "@/lib/core-fetch";
import { serverEnv } from "@/lib/env";
import type { NetworkType } from "@/types/network.entity";

const NETWORKS: readonly NetworkType[] = ["testnet", "mainnet"];
const MIRROR_RETRIES = 2;
const MIRROR_RETRY_DELAY_MS = 500;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function createPlatform(
  name: string,
  token: string,
  network: NetworkType,
): Promise<boolean> {
  for (let attempt = 0; ; attempt++) {
    const response = await coreFetch(
      "/platforms",
      { method: "POST", body: JSON.stringify({ name }), network },
      token,
    );

    // A core rejects a new account until its user mirror catches up.
    if (response.status === 401 && attempt < MIRROR_RETRIES) {
      await wait(MIRROR_RETRY_DELAY_MS);
      continue;
    }

    if (!response.ok) {
      console.error(
        `Could not create the platform on ${network}: HTTP ${response.status}`,
      );
    }
    return response.ok;
  }
}

/**
 * Creates the account's platform once. Platforms are global: the core that
 * receives the request forwards it to the identity service, and every other
 * core receives the same platform by event. The preferred network's core is
 * used when configured, otherwise the first configured one. Never retried on
 * a second core, so an ambiguous failure cannot create a duplicate.
 */
export async function provisionPlatform(
  name: string,
  token: string,
  preferred: NetworkType,
): Promise<boolean> {
  const configured = NETWORKS.filter((network) =>
    Boolean(serverEnv.api.coreApiUrlFor(network)),
  );
  const network = configured.includes(preferred) ? preferred : configured[0];
  if (!network) {
    console.error("Could not create the platform: no core is configured");
    return false;
  }

  return createPlatform(name, token, network).catch(() => false);
}
