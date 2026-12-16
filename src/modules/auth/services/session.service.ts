import type { NetworkType } from "@/types/network.entity";

export const SESSION_EXPIRED_EVENT = "tw:session-expired";

interface ChallengeResponse {
  xdr: string;
  networkPassphrase: string;
}

interface SessionStatus {
  authenticated: boolean;
  address: string | null;
}

export class SessionRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code?: string,
  ) {
    super(`Session request failed with status ${status}`);
  }
}

async function postJson<T>(url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new SessionRequestError(response.status, data?.code);
  }
  return data as T;
}

export const sessionService = {
  requestChallenge(
    address: string,
    network: NetworkType,
  ): Promise<ChallengeResponse> {
    return postJson("/api/auth/challenge", { address, network });
  },

  verifyChallenge(signedXdr: string): Promise<{ address: string }> {
    return postJson("/api/auth/verify", { signedXdr });
  },

  /** Returns null when the status could not be determined (network error, 5xx). */
  async getSession(): Promise<SessionStatus | null> {
    try {
      const response = await fetch("/api/auth/session", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!response.ok) return null;
      return (await response.json()) as SessionStatus;
    } catch {
      return null;
    }
  },

  async logout(): Promise<void> {
    try {
      await postJson("/api/auth/logout");
    } catch (error) {
      console.error("Error clearing session:", error);
    }
  },
};
