"use client";

import * as React from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  UnplugIcon,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatAddress } from "@/helpers/format.helper";
import { useCopy } from "@/hooks/useCopy";
import useNetwork from "@/hooks/useNetwork";
import { useAuth } from "@/providers/AuthProvider";
import { useWalletContext } from "@/providers/WalletProvider";
import { cn } from "@/lib/utils";
import type { NetworkType } from "@/types/network.entity";
import { useWallet } from "./useWallet";
import { getWalletNetwork } from "./wallet-kit";

type WalletButtonProps = {
  className?: string;
  mobileBar?: boolean;
  allowDisconnect?: boolean;
};

const HEADER_CONTROL_CLASSNAME =
  "h-10 min-w-0 gap-2 rounded-4xl font-medium cursor-pointer";

const WalletButtonSkeleton = ({
  className,
  mobileBar = false,
}: WalletButtonProps) => (
  <div
    aria-hidden="true"
    className={cn(
      "flex h-10 min-w-0 items-center gap-2 rounded-4xl border border-input bg-transparent",
      mobileBar ? "w-full justify-center px-2" : "px-4",
      className,
    )}
  >
    <Skeleton className="size-4 shrink-0 rounded" />
    {!mobileBar ? <Skeleton className="h-4 w-14 shrink-0" /> : null}
    <Skeleton className="h-4 w-24 shrink-0" />
  </div>
);

const ConnectedWalletButton = ({
  className,
  mobileBar = false,
  allowDisconnect = false,
}: WalletButtonProps) => {
  const { handleDisconnect } = useWallet();
  const { walletAddress, walletName } = useWalletContext();
  const { currentNetwork } = useNetwork();
  const { copiedKeyId, copyToClipboard } = useCopy();
  const [walletNetwork, setWalletNetwork] = React.useState<
    NetworkType | undefined
  >();

  const shortAddress = React.useMemo(() => {
    if (!walletAddress) return "";
    return formatAddress(walletAddress, 6);
  }, [walletAddress]);

  const displayNetwork = walletNetwork ?? currentNetwork;
  const hasNetworkMismatch =
    Boolean(walletNetwork) && walletNetwork !== currentNetwork;

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      return;
    }

    void getWalletNetwork().then((network) => {
      setWalletNetwork(network);
    });
  };

  if (!walletAddress) {
    return null;
  }

  return (
    <DropdownMenu onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          type="button"
          className={cn(
            HEADER_CONTROL_CLASSNAME,
            "bg-transparent",
            mobileBar ? "w-full justify-center px-2" : "px-4",
            className,
          )}
        >
          <Wallet className="size-4 shrink-0" />
          {!mobileBar ? <span className="font-medium">{walletName}</span> : null}
          <span className="truncate font-mono text-sm text-muted-foreground">
            {shortAddress}
          </span>
          <ChevronDownIcon className="size-4 shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-72 min-w-72 p-1.5"
      >
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-start gap-2.5 px-1.5 py-1.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-muted/10">
              <Wallet className="size-4 text-muted-foreground" />
            </div>
            <div className="grid min-w-0 flex-1 gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold text-foreground">
                  {walletName}
                </span>
                <Badge variant="outline">{displayNetwork}</Badge>
              </div>
              <p
                className="truncate font-mono text-xs text-muted-foreground"
                title={walletAddress}
              >
                {formatAddress(walletAddress, 8)}
              </p>
              {hasNetworkMismatch ? (
                <p className="text-xs text-muted-foreground">
                  App is on {currentNetwork}. This wallet is on {walletNetwork}.
                </p>
              ) : null}
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(event) => {
            event.preventDefault();
            void copyToClipboard(walletAddress);
          }}
        >
          {copiedKeyId ? <CheckIcon /> : <CopyIcon />}
          {copiedKeyId ? "Copied" : "Copy address"}
        </DropdownMenuItem>
        {allowDisconnect ? (
          <DropdownMenuItem
            variant="destructive"
            className="cursor-pointer"
            onSelect={() => {
              void handleDisconnect();
            }}
          >
            <UnplugIcon />
            Disconnect
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const WalletButton = ({
  className,
  mobileBar = false,
  allowDisconnect = false,
}: WalletButtonProps) => {
  const { handleConnect } = useWallet();
  const { walletAddress, hasWalletHydrated } = useWalletContext();
  const { isLoading: isSessionLoading } = useAuth();

  if (!hasWalletHydrated || isSessionLoading) {
    return <WalletButtonSkeleton className={className} mobileBar={mobileBar} />;
  }

  if (walletAddress) {
    return (
      <ConnectedWalletButton
        className={className}
        mobileBar={mobileBar}
        allowDisconnect={allowDisconnect}
      />
    );
  }

  return (
    <Button
      className={cn(
        HEADER_CONTROL_CLASSNAME,
        mobileBar ? "w-full justify-center px-3" : "px-6",
        className,
      )}
      onClick={handleConnect}
    >
      <Wallet className="size-4 shrink-0" />
      {mobileBar ? "Connect" : "Connect Wallet"}
    </Button>
  );
};
