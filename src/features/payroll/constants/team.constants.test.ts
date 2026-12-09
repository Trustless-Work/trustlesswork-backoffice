import { describe, expect, it } from "vitest";
import {
  getPayrollTeam,
  getPayrollTeamForNetwork,
} from "@/features/payroll/constants/team.constants";

const signer =
  "GCK27OWIRLRVHGFOOO67SF5NL2LD5WIQSFAT5MMFEF7AGUOREUL7SBSX";

const alberto =
  "GCRYH6M5YLTGZTCAALJPIJGQZY4Z6XFFUVTINCELQG4OGLADUBTAE3OU";
const joel =
  "GA2JZ2QTVBA5D4XARELS5L2LFVMNMR5NOLDKVSE4DNHSYD7X74U4QB2P";

describe("getPayrollTeamForNetwork", () => {
  it("returns mainnet roster addresses from env", () => {
    const team = getPayrollTeamForNetwork("mainnet", signer);
    expect(team).toEqual(getPayrollTeam());
    expect(team[0]?.address).toBe(alberto);
    expect(team[1]?.address).toBe(joel);
  });

  it("on testnet replaces every receiver with the connected wallet", () => {
    const team = getPayrollTeamForNetwork("testnet", signer);
    const roster = getPayrollTeam();
    expect(team).toHaveLength(roster.length);
    expect(team.every((member) => member.address === signer)).toBe(true);
    expect(team.map((member) => member.email)).toEqual(
      roster.map((member) => member.email),
    );
  });

  it("on testnet falls back to template admin when no wallet is connected", () => {
    const team = getPayrollTeamForNetwork("testnet", null);
    expect(
      team.every(
        (member) =>
          member.address ===
          "GCK27OWIRLRVHGFOOO67SF5NL2LD5WIQSFAT5MMFEF7AGUOREUL7SBSX",
      ),
    ).toBe(true);
  });
});
