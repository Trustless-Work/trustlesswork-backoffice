"use client";

import { useEffect, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import QRCode from "react-qr-code";

type QrModal = {
  openModal: (options?: { uri?: string }) => void;
  closeModal: () => void;
};

/**
 * The WalletConnect modal shipped with stellar-wallets-kit only becomes
 * visible after its wallet explorer finishes loading. That request often
 * never settles, so the QR never appears even after "WalletConnect is ready."
 * This dialog renders the pairing URI directly.
 */
export function createWalletConnectQrModal(): QrModal {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;
  let previousOverflow = "";
  let onKeyDown: ((event: KeyboardEvent) => void) | null = null;

  const closeModal = () => {
    if (onKeyDown) {
      document.removeEventListener("keydown", onKeyDown);
      onKeyDown = null;
    }
    root?.unmount();
    root = null;
    host?.remove();
    host = null;
    document.body.style.overflow = previousOverflow;
  };

  const openModal = (options?: { uri?: string }) => {
    const uri = options?.uri;
    if (!uri?.startsWith("wc:")) return;

    closeModal();
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
    root.render(<WalletConnectQrDialog uri={uri} onClose={closeModal} />);

    onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onKeyDown);
  };

  return { openModal, closeModal };
}

function WalletConnectQrDialog({
  uri,
  onClose,
}: {
  uri: string;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const copyUri = async () => {
    try {
      await navigator.clipboard.writeText(uri);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/70 p-4"
      style={{ zIndex: 2147483000 }}
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="walletconnect-qr-title"
        className="w-full max-w-sm rounded-2xl border border-border bg-background p-6 text-foreground shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="walletconnect-qr-title" className="text-lg font-semibold">
              Scan with your wallet
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Open WalletConnect in your wallet and scan this code.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div className="mx-auto w-fit rounded-xl bg-white p-4">
          <QRCode
            value={uri}
            size={220}
            level="M"
            bgColor="#FFFFFF"
            fgColor="#000000"
            aria-label="WalletConnect QR code"
          />
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <a
            href={uri}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Open in wallet
          </a>
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center rounded-md border border-border px-4 text-sm font-medium hover:bg-muted"
            onClick={() => {
              void copyUri();
            }}
          >
            {copied ? "Link copied" : "Copy connection link"}
          </button>
        </div>
      </div>
    </div>
  );
}
