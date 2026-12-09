import type { NetworkType } from "@/types/network.entity";
import { TEMPLATE_ADMIN } from "@/features/escrows/utils/create-escrow-form.helper";
import { clientEnv } from "@/lib/env";

export type PayrollTeamMember = {
  readonly email: string;
  readonly displayName: string;
  /** Mainnet Stellar public key from env (testnet overrides via getPayrollTeamForNetwork). */
  readonly address: string;
  /** Salary amount in USDC (a separate 1 USDC test milestone is added at deploy). */
  readonly defaultAmount: number;
};

export const PAYROLL_ALBERTO_EMAIL = "alberto@trustlesswork.com";

type PayrollTeamMemberMeta = {
  readonly email: string;
  readonly displayName: string;
  readonly defaultAmount: number;
  readonly resolveAddress: () => string | undefined;
};

/**
 * Trustless Work payroll roster metadata.
 * Addresses come from `NEXT_PUBLIC_PAYROLL_*_ADDRESS` env vars.
 * Milestone receiver order: Alberto → Joel → Caleb → Armando.
 * On testnet, receivers are replaced with the connected wallet (escrow template pattern).
 */
const PAYROLL_TEAM_META: readonly PayrollTeamMemberMeta[] = [
  {
    email: PAYROLL_ALBERTO_EMAIL,
    displayName: "Alberto",
    defaultAmount: 1249,
    resolveAddress: () => clientEnv.payroll.albertoAddress,
  },
  {
    email: "joel@trustlesswork.com",
    displayName: "Joel",
    defaultAmount: 1249,
    resolveAddress: () => clientEnv.payroll.joelAddress,
  },
  {
    email: "caleb@trustlesswork.com",
    displayName: "Caleb",
    defaultAmount: 1249,
    resolveAddress: () => clientEnv.payroll.calebAddress,
  },
  {
    email: "armando@trustlesswork.com",
    displayName: "Armando",
    defaultAmount: 1249,
    resolveAddress: () => clientEnv.payroll.armandoAddress,
  },
] as const;

/** Mainnet roster resolved from client env (empty address if unset). */
export function getPayrollTeam(): readonly PayrollTeamMember[] {
  return PAYROLL_TEAM_META.map((member) => ({
    email: member.email,
    displayName: member.displayName,
    defaultAmount: member.defaultAmount,
    address: member.resolveAddress()?.trim() ?? "",
  }));
}

/**
 * Roster for the active network.
 * - mainnet → addresses from env via {@link getPayrollTeam}
 * - testnet → same people, every receiver = connected wallet (create-escrow template)
 */
export function getPayrollTeamForNetwork(
  network: NetworkType,
  signerAddress: string | null | undefined,
): readonly PayrollTeamMember[] {
  const team = getPayrollTeam();

  if (network === "mainnet") {
    return team;
  }

  const address = signerAddress?.trim() || TEMPLATE_ADMIN;

  return team.map((member) => ({
    ...member,
    address,
  }));
}
