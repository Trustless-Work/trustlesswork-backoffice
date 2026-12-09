"use client";

import * as React from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  UnplugIcon,
  Wallet,
} from "lucide-react";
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
import { useWallet } from "./useWallet";
import { useAuth } from "@/providers/AuthProvider";
import { useWalletContext } from "@/providers/WalletProvider";
import { useCopy } from "@/hooks/useCopy";
import useNetwork from "@/hooks/useNetwork";
import { cn } from "@/lib/utils";

type WalletButtonProps = {
  className?: string;
  mobileBar?: boolean;
};

const WalletButtonSkeleton = ({
  className,
  mobileBar = false,
}: WalletButtonProps) => (
  <div
    aria-hidden="true"
    className={cn(
      "flex h-10 min-w-0 items-center gap-2 rounded-md border border-input bg-transparent",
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
}: WalletButtonProps) => {
  const { handleDisconnect } = useWallet();
  const { walletAddress, walletName } = useWalletContext();
  const { currentNetwork } = useNetwork();
  const { copiedKeyId, copyToClipboard } = useCopy();

  const shortAddress = React.useMemo(() => {
    if (!walletAddress) return "";
    if (walletAddress.length <= 10) return walletAddress;
    return `${walletAddress.slice(0, 6)}…${walletAddress.slice(-4)}`;
  }, [walletAddress]);

  if (!walletAddress) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          type="button"
          className={cn(
            "h-10 min-w-0 gap-2 bg-transparent font-medium cursor-pointer",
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
      <DropdownMenuContent className="min-w-64 rounded-lg" align="end">
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <Wallet className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate font-medium">{walletName}</span>
            </div>
            <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground capitalize">
              {currentNetwork}
            </span>
          </div>
          <p className="mt-2 break-all font-mono text-xs text-muted-foreground">
            {walletAddress}
          </p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={() => {
            void copyToClipboard(walletAddress);
          }}
        >
          {copiedKeyId ? <CheckIcon /> : <CopyIcon />}
          {copiedKeyId ? "Copied" : "Copy address"}
        </DropdownMenuItem>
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
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const WalletButton = ({
  className,
  mobileBar = false,
}: WalletButtonProps) => {
  const { handleConnect } = useWallet();
  const { walletAddress, hasWalletHydrated } = useWalletContext();
  const { isLoading: isSessionLoading } = useAuth();

  if (!hasWalletHydrated || isSessionLoading) {
    return <WalletButtonSkeleton className={className} mobileBar={mobileBar} />;
  }

  if (walletAddress) {
    return (
      <ConnectedWalletButton className={className} mobileBar={mobileBar} />
    );
  }

  return (
    <Button
      className={cn(
        "h-10 gap-2 font-medium cursor-pointer",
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
