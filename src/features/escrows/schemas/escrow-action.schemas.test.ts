import { describe, expect, it } from "vitest";
import {
  MAX_CROSS_CHAIN_PAYOUTS,
  STELLAR_PAYOUT_CHAIN,
  createManageMilestonesSchema,
  payoutDistributionSchema,
  resolveDisputeSchema,
  updateEscrowSchema,
  withdrawFundsSchema,
} from "@/features/escrows/schemas/escrow-action.schemas";
import { getApprovalsTargetExceedsApproversMessage } from "@/features/escrows/utils/create-escrow.helper";

const VALID_ADDRESS = `G${"A".repeat(55)}`;
const PLATFORM_ADDRESS = `G${"B".repeat(55)}`;
const RESOLVER_ADDRESS = `G${"C".repeat(55)}`;
const ADMIN_ADDRESS = `G${"D".repeat(55)}`;
const TRUSTLINE_CONTRACT =
  "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA";

describe("createManageMilestonesSchema", () => {
  it("rejects new milestones when approvalsTarget exceeds approversCount", () => {
    const schema = createManageMilestonesSchema({
      isMulti: false,
      approversCount: 1,
      existingCount: 1,
    });

    const result = schema.safeParse({
      existingMilestones: [{ index: 0, description: "Keep", amount: 0 }],
      newMilestones: [
        {
          description: "Extra work",
          approvalsTarget: 2,
          amount: 0,
          receiver: "",
        },
      ],
    });

    expect(result.success).toBe(false);
    if (result.success) {
      return;
    }

    expect(result.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ["newMilestones", 0, "approvalsTarget"],
          message: getApprovalsTargetExceedsApproversMessage(2, 1),
        }),
      ]),
    );
  });

  it("accepts new milestones when approvalsTarget is within approversCount", () => {
    const schema = createManageMilestonesSchema({
      isMulti: true,
      approversCount: 2,
      existingCount: 1,
    });

    const result = schema.safeParse({
      existingMilestones: [{ index: 0, description: "Keep", amount: 100 }],
      newMilestones: [
        {
          description: "Extra work",
          approvalsTarget: 2,
          amount: 50,
          receiver: "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF",
        },
      ],
    });

    expect(result.success).toBe(true);
  });

  it("requires receiver and amount for multi-release new milestones", () => {
    const schema = createManageMilestonesSchema({
      isMulti: true,
      approversCount: 2,
      existingCount: 0,
    });

    const result = schema.safeParse({
      existingMilestones: [],
      newMilestones: [
        {
          description: "Extra work",
          approvalsTarget: 1,
          amount: 0,
          receiver: "",
        },
      ],
    });

    expect(result.success).toBe(false);
    if (result.success) {
      return;
    }

    expect(result.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: ["newMilestones", 0, "amount"] }),
        expect.objectContaining({ path: ["newMilestones", 0, "receiver"] }),
      ]),
    );
  });

  it("rejects adding milestones beyond the 50 limit", () => {
    const schema = createManageMilestonesSchema({
      isMulti: false,
      approversCount: 1,
      existingCount: 50,
    });

    const result = schema.safeParse({
      existingMilestones: [],
      newMilestones: [
        {
          description: "One more",
          approvalsTarget: 1,
          amount: 0,
          receiver: "",
        },
      ],
    });

    expect(result.success).toBe(false);
    if (result.success) {
      return;
    }

    expect(result.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: ["newMilestones"] }),
      ]),
    );
  });
});

describe("updateEscrowSchema", () => {
  const singleRoles = {
    approvers: [VALID_ADDRESS],
    serviceProviders: [VALID_ADDRESS],
    platform: PLATFORM_ADDRESS,
    releaseSigners: [VALID_ADDRESS],
    disputeResolvers: [RESOLVER_ADDRESS],
    admin: ADMIN_ADDRESS,
    receiver: VALID_ADDRESS,
    observers: [],
  };

  it("accepts a valid single-release update payload", () => {
    const result = updateEscrowSchema.safeParse({
      type: "single-release",
      engagementId: "eng-1",
      title: "Updated title",
      description: "Updated description",
      amount: 100,
      platformFee: 5,
      roles: singleRoles,
      trustline: {
        isCustom: true,
        address: TRUSTLINE_CONTRACT,
        symbol: "USDC",
      },
    });

    expect(result.success).toBe(true);
  });

  it("enforces the 100 character title limit", () => {
    const result = updateEscrowSchema.safeParse({
      type: "single-release",
      engagementId: "eng-1",
      title: "a".repeat(101),
      description: "Updated description",
      amount: 100,
      platformFee: 5,
      roles: singleRoles,
      trustline: {
        isCustom: true,
        address: TRUSTLINE_CONTRACT,
        symbol: "USDC",
      },
    });

    expect(result.success).toBe(false);
    if (result.success) {
      return;
    }

    expect(result.error.issues).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: ["title"] })]),
    );
  });

  it("accepts a multi-release update without amount", () => {
    const result = updateEscrowSchema.safeParse({
      type: "multi-release",
      engagementId: "eng-1",
      title: "Updated title",
      description: "Updated description",
      platformFee: 5,
      roles: {
        approvers: [VALID_ADDRESS],
        serviceProviders: [VALID_ADDRESS],
        platform: PLATFORM_ADDRESS,
        releaseSigners: [VALID_ADDRESS],
        disputeResolvers: [RESOLVER_ADDRESS],
        admin: ADMIN_ADDRESS,
        observers: [`G${"E".repeat(55)}`],
      },
      trustline: {
        isCustom: true,
        address: TRUSTLINE_CONTRACT,
        symbol: "USDC",
      },
    });

    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }

    expect(result.data.roles.observers).toEqual([`G${"E".repeat(55)}`]);
  });
});

describe("cross-chain dispute and withdraw payouts", () => {
  const EVM_RECIPIENT = `0x${"ab".repeat(20)}`;
  const SOLANA_RECIPIENT = "7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV";

  const row = (overrides: Record<string, string> = {}) => ({
    address: VALID_ADDRESS,
    amount: "100",
    payoutChain: STELLAR_PAYOUT_CHAIN,
    payoutRecipient: "",
    ...overrides,
  });

  it("keeps a Stellar entry as a plain distribution", () => {
    const result = payoutDistributionSchema.safeParse(row());

    expect(result.success && result.data).toEqual({
      address: VALID_ADDRESS,
      amount: 100,
    });
  });

  it("pays another chain without a Stellar address", () => {
    const result = payoutDistributionSchema.safeParse(
      row({ address: "", payoutChain: "6", payoutRecipient: EVM_RECIPIENT }),
    );

    expect(result.success && result.data).toEqual({
      amount: 100,
      crossChain: { destinationDomain: 6, recipientAddress: EVM_RECIPIENT },
    });
  });

  it("drops a leftover Stellar address once the entry is cross-chain", () => {
    const result = payoutDistributionSchema.safeParse(
      row({ payoutChain: "6", payoutRecipient: EVM_RECIPIENT }),
    );

    expect(result.success && "address" in result.data).toBe(false);
  });

  it("still requires a valid Stellar address on Stellar", () => {
    for (const address of ["", "GNOTVALID"]) {
      const result = payoutDistributionSchema.safeParse(row({ address }));

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.path).toEqual(["address"]);
      }
    }
  });

  it("accepts a Solana wallet for domain 5", () => {
    const result = payoutDistributionSchema.safeParse(
      row({ payoutChain: "5", payoutRecipient: SOLANA_RECIPIENT }),
    );

    expect(result.success).toBe(true);
  });

  it("rejects a recipient that does not fit the chain", () => {
    const evmOnSolana = payoutDistributionSchema.safeParse(
      row({ payoutChain: "5", payoutRecipient: EVM_RECIPIENT }),
    );
    const missing = payoutDistributionSchema.safeParse(
      row({ payoutChain: "3" }),
    );

    for (const result of [evmOnSolana, missing]) {
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.path).toEqual(["payoutRecipient"]);
      }
    }
  });

  it("ignores a leftover recipient once the entry is back on Stellar", () => {
    const result = payoutDistributionSchema.safeParse(
      row({ payoutRecipient: EVM_RECIPIENT }),
    );

    expect(result.success && "crossChain" in result.data).toBe(false);
  });

  it.each([
    ["a dispute", resolveDisputeSchema],
    ["a withdraw", withdrawFundsSchema],
  ])(
    `caps %s at ${MAX_CROSS_CHAIN_PAYOUTS} cross-chain entries`,
    (_, schema) => {
      const crossChainRow = row({
        payoutChain: "6",
        payoutRecipient: EVM_RECIPIENT,
      });
      const atLimit = Array.from(
        { length: MAX_CROSS_CHAIN_PAYOUTS },
        () => crossChainRow,
      );

      expect(schema.safeParse({ rows: [...atLimit, row()] }).success).toBe(
        true,
      );
      expect(
        schema.safeParse({ rows: [...atLimit, crossChainRow] }).success,
      ).toBe(false);
    },
  );

  it("withdraws to several recipients across chains", () => {
    const result = withdrawFundsSchema.safeParse({
      rows: [
        row({ amount: "1" }),
        row({ address: `G${"B".repeat(55)}`, amount: "0.5" }),
        row({
          amount: "0.5",
          payoutChain: "6",
          payoutRecipient: EVM_RECIPIENT,
        }),
      ],
    });

    expect(result.success && result.data.rows).toEqual([
      { address: VALID_ADDRESS, amount: 1 },
      { address: `G${"B".repeat(55)}`, amount: 0.5 },
      {
        amount: 0.5,
        crossChain: { destinationDomain: 6, recipientAddress: EVM_RECIPIENT },
      },
    ]);
  });

  it("needs at least one withdraw entry", () => {
    expect(withdrawFundsSchema.safeParse({ rows: [] }).success).toBe(false);
  });
});
