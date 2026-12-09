import { describe, expect, it } from "vitest";
import type { StoredMultiReleaseEscrow } from "@/features/escrows/types/escrow.types";
import {
  getPayrollRunStatus,
  getPayrollRunStatusBadgeVariant,
  getPayrollRunStatusLabel,
} from "@/features/payroll/utils/payroll-status.helper";

function createPayrollEscrow(
  milestones: StoredMultiReleaseEscrow["milestones"],
): StoredMultiReleaseEscrow {
  return {
    type: "multi-release",
    contractId: "CABC",
    signer: "G1",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    title: "Payroll",
    description: "Payroll",
    engagementId: "payroll:2026-12:1",
    platformFee: 0,
    roles: {
      approvers: ["G1"],
      serviceProviders: ["G2"],
      platform: "G3",
      releaseSigners: ["G4"],
      disputeResolvers: ["G5"],
      admin: "G7",
    },
    trustline: {
      address: "USDC",
      symbol: "USDC",
    },
    milestones,
    balance: 0,
  };
}

describe("getPayrollRunStatus", () => {
  it("returns completed when every milestone is released", () => {
    const escrow = createPayrollEscrow([
      {
        description: "Salary - A",
        amount: 1,
        receiver: "G1",
        status: "released",
        approvalsTarget: 1,
        released: true,
      },
      {
        description: "Salary - B",
        amount: 2,
        receiver: "G2",
        status: "released",
        approvalsTarget: 1,
        released: true,
      },
    ]);

    expect(getPayrollRunStatus({ balance: 0, escrow })).toBe("completed");
  });

  it("returns funded when balance is positive and not all released", () => {
    const escrow = createPayrollEscrow([
      {
        description: "Salary - A",
        amount: 1,
        receiver: "G1",
        status: "pending",
        approvalsTarget: 1,
        released: false,
      },
    ]);

    expect(getPayrollRunStatus({ balance: 10, escrow })).toBe("funded");
  });

  it("returns unfunded when balance is zero and milestones are not released", () => {
    const escrow = createPayrollEscrow([
      {
        description: "Salary - A",
        amount: 1,
        receiver: "G1",
        status: "pending",
        approvalsTarget: 1,
        released: false,
      },
    ]);

    expect(getPayrollRunStatus({ balance: 0, escrow })).toBe("unfunded");
  });
});

describe("getPayrollRunStatusLabel", () => {
  it("maps statuses to display labels", () => {
    expect(getPayrollRunStatusLabel("completed")).toBe("Completed");
    expect(getPayrollRunStatusLabel("funded")).toBe("Funded");
    expect(getPayrollRunStatusLabel("unfunded")).toBe("Unfunded");
  });
});

describe("getPayrollRunStatusBadgeVariant", () => {
  it("uses success (green) for completed", () => {
    expect(getPayrollRunStatusBadgeVariant("completed")).toBe("success");
    expect(getPayrollRunStatusBadgeVariant("funded")).toBe("secondary");
    expect(getPayrollRunStatusBadgeVariant("unfunded")).toBe("outline");
  });
});
