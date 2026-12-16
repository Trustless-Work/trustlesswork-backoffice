"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useGlobalAuthenticationStore } from "@/store/data";
import {
  SESSION_EXPIRED_EVENT,
  sessionService,
} from "../services/session.service";

/**
 * Keeps the persisted wallet login in sync with the server session cookie.
 * Wallets restored from localStorage without a valid session (e.g. logins made
 * before signed sessions existed, or expired sessions) are signed out.
 */
export const AuthSessionSync = () => {
  const address = useGlobalAuthenticationStore((state) => state.address);
  const disconnectWalletStore = useGlobalAuthenticationStore(
    (state) => state.disconnectWalletStore,
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const { persist } = useGlobalAuthenticationStore;
    if (persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    return persist.onFinishHydration(() => setHydrated(true));
  }, []);

  const endSession = useCallback(async () => {
    if (!useGlobalAuthenticationStore.getState().address) return;

    disconnectWalletStore();
    toast.info("Your session has ended. Please reconnect your wallet.");

    try {
      const { getKit } = await import("@/lib/stellar-wallet-kit");
      const kit = await getKit();
      await kit.disconnect();
    } catch (error) {
      console.error("Error disconnecting wallet:", error);
    }
  }, [disconnectWalletStore]);

  useEffect(() => {
    if (!hydrated || !address) return;

    let cancelled = false;
    sessionService.getSession().then((status) => {
      // Unknown status (network error, misconfiguration): keep the user in.
      if (cancelled || !status) return;
      if (!status.authenticated || status.address !== address) {
        void endSession();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [hydrated, address, endSession]);

  useEffect(() => {
    const onExpired = () => void endSession();
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [endSession]);

  return null;
};
