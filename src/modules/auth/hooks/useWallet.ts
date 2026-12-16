import type {
  ISupportedWallet,
  StellarWalletsKit,
} from "@creit.tech/stellar-wallets-kit";
import { toast } from "sonner";
import { useGlobalAuthenticationStore } from "@/store/data";
import { getStoredNetwork } from "@/lib/client-storage";
import type { NetworkType } from "@/types/network.entity";
import { sessionService } from "../services/session.service";

const PUBLIC_NETWORK_PASSPHRASE =
  "Public Global Stellar Network ; September 2015";
const TESTNET_NETWORK_PASSPHRASE = "Test SDF Network ; September 2015";

interface ConnectOptions {
  onFailure?: () => void;
}

function walletFailureMessage(error: unknown): string {
  if (
    error instanceof Error &&
    (error.message.includes("trying to connect") ||
      error.message.toLowerCase().includes("walletconnect"))
  ) {
    return "WalletConnect could not open a session. Allow this site in the WalletConnect project, then try again.";
  }

  return "We couldn't verify your wallet. Please approve the signature request to sign in.";
}

/**
 * Prefers the network the wallet reports so the signing prompt matches it.
 * Most wallets cannot report it; the server accepts either network anyway.
 */
async function resolveSigningNetwork(
  kit: StellarWalletsKit,
): Promise<NetworkType> {
  try {
    const { networkPassphrase } = await kit.getNetwork();
    if (networkPassphrase === PUBLIC_NETWORK_PASSPHRASE) return "mainnet";
    if (networkPassphrase === TESTNET_NETWORK_PASSPHRASE) return "testnet";
  } catch {
    // Wallet does not expose its network.
  }
  return getStoredNetwork();
}

async function authenticateWallet(kit: StellarWalletsKit, address: string) {
  const network = await resolveSigningNetwork(kit);
  const { xdr, networkPassphrase } = await sessionService.requestChallenge(
    address,
    network,
  );
  const { signedTxXdr } = await kit.signTransaction(xdr, {
    address,
    networkPassphrase,
  });
  await sessionService.verifyChallenge(signedTxXdr);
}

export const useWallet = () => {
  const { connectWalletStore, disconnectWalletStore, address } =
    useGlobalAuthenticationStore();

  const connectWallet = async (options: ConnectOptions = {}) => {
    const { getKit } = await import("@/lib/stellar-wallet-kit");
    const kit = await getKit();
    await kit.openModal({
      modalTitle: "Connect to your favorite wallet",
      onWalletSelected: async (option: ISupportedWallet) => {
        let sessionCreated = false;
        try {
          kit.setWallet(option.id);

          const { address } = await kit.getAddress();
          const { name } = option;

          await authenticateWallet(kit, address);
          sessionCreated = true;

          await connectWalletStore(address, name);
        } catch (error) {
          console.error("Error authenticating wallet:", error);
          toast.error(walletFailureMessage(error));
          if (sessionCreated) {
            await sessionService.logout();
          }
          await kit.disconnect().catch(() => undefined);
          options.onFailure?.();
        }
      },
      onClosed: () => {
        options.onFailure?.();
      },
    });
  };

  const disconnectWallet = async () => {
    const { getKit } = await import("@/lib/stellar-wallet-kit");
    const kit = await getKit();
    await sessionService.logout();
    await kit.disconnect();
    disconnectWalletStore();
  };

  const handleConnect = async (options?: ConnectOptions) => {
    try {
      await connectWallet(options);
    } catch (error) {
      console.error("Error connecting wallet:", error);
      options?.onFailure?.();
    }
  };

  const handleDisconnect = async () => {
    try {
      if (disconnectWallet) {
        await disconnectWallet();
      }
    } catch (error) {
      console.error("Error disconnecting wallet:", error);
    }
  };

  return {
    connectWallet,
    disconnectWallet,
    handleConnect,
    handleDisconnect,
    isConnected: !!address,
  };
};
