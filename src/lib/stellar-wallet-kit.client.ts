import {
  StellarWalletsKit,
  FREIGHTER_ID,
  FreighterModule,
  AlbedoModule,
  xBullModule,
  LobstrModule,
  WalletNetwork,
} from "@creit.tech/stellar-wallets-kit";
import { LedgerModule } from "@creit.tech/stellar-wallets-kit/modules/ledger.module";
import {
  WalletConnectAllowedMethods,
  WalletConnectModule,
} from "@creit.tech/stellar-wallets-kit/modules/walletconnect.module";
import type { WalletConnectModal } from "@walletconnect/modal";
import { SignClient } from "@walletconnect/sign-client";
import { MetaMaskModule } from "@metamask/connect-stellar";
import { createWalletConnectQrModal } from "@/lib/wallet-connect-qr-modal";

type AppNetwork = "testnet" | "mainnet";

function toWalletNetwork(network: AppNetwork): WalletNetwork {
  return network === "mainnet" ? WalletNetwork.PUBLIC : WalletNetwork.TESTNET;
}

async function createWalletConnectModule(
  network: WalletNetwork,
): Promise<WalletConnectModule | null> {
  const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;
  if (!projectId) {
    console.error(
      "WalletConnect is disabled. Set NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID.",
    );
    return null;
  }

  const origin = window.location.origin;
  const metadata = {
    name: "Trustless Work",
    description: "Trustless Work",
    url: origin,
    icons: [`${origin}/logo.png`],
  };

  const client = await SignClient.init({
    projectId,
    metadata,
  });

  return new WalletConnectModule({
    ...metadata,
    projectId,
    method: WalletConnectAllowedMethods.SIGN,
    network,
    client: client as unknown as typeof SignClient,
    modal: createWalletConnectQrModal() as unknown as WalletConnectModal,
  });
}

export async function createKit(
  network: AppNetwork,
): Promise<StellarWalletsKit> {
  const walletNetwork = toWalletNetwork(network);
  const walletConnectModule = await createWalletConnectModule(walletNetwork);

  return new StellarWalletsKit({
    network: walletNetwork,
    selectedWalletId: FREIGHTER_ID,
    modules: [
      new FreighterModule(),
      new AlbedoModule(),
      ...(walletConnectModule ? [walletConnectModule] : []),
      new xBullModule(),
      new LedgerModule(),
      new LobstrModule(),
      new MetaMaskModule(),
    ],
  });
}
