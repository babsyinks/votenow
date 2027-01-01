import type { KeyVoter } from "features/election-manager-dashboard/types/keyVoter.type";

import {
  buildWhatsAppLink,
  countMessages,
  getGroup,
  matchesSearch,
  nameVoter,
} from "../keyDelivery";

const createVoter = (overrides: Partial<KeyVoter> = {}): KeyVoter => ({
  id: "ada",
  name: "Ada Obi",
  phone: "+2348031234567",
  email: "ada@example.com",
  status: "unsent",
  keyIssuedAt: null,
  reachableBy: ["email", "sms"],
  ...overrides,
});

describe("getGroup", () => {
  it("leaves out voters who are already being sent a key", () => {
    const voters = (["unsent", "queued", "failed"] as const).map((status) =>
      createVoter({ status }),
    );
    expect(getGroup(voters, "all")).toEqual([voters[0], voters[2]]);
    expect(getGroup(voters, "failed")).toEqual([voters[2]]);
  });
});

describe("countMessages", () => {
  const voters = [
    createVoter(),
    createVoter({ email: null, reachableBy: ["sms"] }),
    createVoter({ email: null, phone: null, reachableBy: [] }),
  ];

  it("counts a message for each way a voter can be reached", () => {
    expect(countMessages(voters, ["email", "sms"], false)).toEqual({
      emails: 1,
      texts: 2,
      unreachable: 1,
    });
    expect(countMessages(voters, ["email"], false)).toEqual({
      emails: 1,
      texts: 0,
      unreachable: 2,
    });
  });

  it("saves texts to voters who also get an email", () => {
    expect(countMessages(voters, ["email", "sms"], true).texts).toBe(1);
    expect(countMessages(voters, ["sms"], true).texts).toBe(2);
  });
});

describe("nameVoter", () => {
  it("uses what is known about a voter", () => {
    expect(nameVoter(createVoter())).toBe("Ada Obi");
    expect(nameVoter(createVoter({ name: null }))).toBe("+2348031234567");
    expect(nameVoter(createVoter({ name: null, phone: null }))).toBe(
      "ada@example.com",
    );
  });
});

describe("matchesSearch", () => {
  it.each(["obi", "ADA@", "0803 123", "+234 803-123", ""])(
    "finds a voter with %j",
    (search) => {
      expect(matchesSearch(createVoter(), search)).toBe(true);
    },
  );

  it.each(["ben", "0901", "0"])("does not find a voter with %j", (search) => {
    expect(matchesSearch(createVoter({ phone: null }), search)).toBe(false);
  });
});

describe("buildWhatsAppLink", () => {
  it("keeps the whole message, with its link", () => {
    const message = "Vote: https://vote.example.com/a/vote#1-K & more\nBye";
    const link = new URL(buildWhatsAppLink("+2348031234567", message));
    expect(link.pathname).toBe("/2348031234567");
    expect(link.searchParams.get("text")).toBe(message);
  });
});
