"use client";

import { LanguageProvider } from "./LanguageProvider";
import MoonpayClientProvider from "./MoonpayClientProvider";
import ReactQueryClientProvider from "./ReactQueryClientProvider";
import { TrustlessWorkProvider } from "./TrustlessWorkProvider";
import { getStoredNetwork } from "@/lib/client-storage";
import { AuthSessionSync } from "@/modules/auth/ui/AuthSessionSync";
import { useEffect, useState } from "react";

export const GlobalProvider = ({ children }: { children: React.ReactNode }) => {
  const [networkKey, setNetworkKey] = useState("testnet");

  useEffect(() => {
    setNetworkKey(getStoredNetwork());
  }, []);

  return (
    <ReactQueryClientProvider>
      <LanguageProvider>
        <TrustlessWorkProvider key={networkKey}>
          <MoonpayClientProvider>
            <AuthSessionSync />
            {children}
          </MoonpayClientProvider>
        </TrustlessWorkProvider>
      </LanguageProvider>
    </ReactQueryClientProvider>
  );
};
