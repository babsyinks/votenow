import {
  formatKey,
  generateKey,
  generateVoterCode,
  hashKey,
  normalizeCode,
} from "../../helpers/voterCodes";

describe("voter codes", () => {
  const { VOTER_KEY_SECRET } = process.env;

  beforeEach(() => {
    process.env.VOTER_KEY_SECRET = "secret";
  });

  afterAll(() => {
    process.env.VOTER_KEY_SECRET = VOTER_KEY_SECRET;
  });

  it("makes Voter IDs of 8 digits that differ and never start with 0", () => {
    const taken = new Set<string>();
    const codes = Array.from({ length: 2000 }, () => generateVoterCode(taken));
    expect(new Set(codes).size).toBe(2000);
    expect(taken.size).toBe(2000);
    codes.forEach((code) => expect(code).toMatch(/^[1-9]\d{7}$/));
  });

  it("makes keys without characters that people mix up", () => {
    const keys = Array.from({ length: 2000 }, () => generateKey());
    expect(new Set(keys).size).toBe(2000);
    keys.forEach((key) => expect(key).toMatch(/^[2-9A-HJKMNP-Z]{8}$/));
  });

  it("reads a key in the form it is shown in, however it is typed", () => {
    expect(formatKey("K7PM9QXT")).toBe("K7PM-9QXT");
    ["K7PM-9QXT", " k7pm 9qxt ", "k7pm9qxt"].forEach((typed) =>
      expect(normalizeCode(typed)).toBe("K7PM9QXT"),
    );
  });

  it("hashes the same key differently for every voter and secret", () => {
    const hash = hashKey("voter-1", "K7PM9QXT");
    expect(hash).toBe(hashKey("voter-1", "K7PM9QXT"));
    expect(hash).not.toBe(hashKey("voter-2", "K7PM9QXT"));
    process.env.VOTER_KEY_SECRET = "other";
    expect(hash).not.toBe(hashKey("voter-1", "K7PM9QXT"));
    delete process.env.VOTER_KEY_SECRET;
    expect(() => hashKey("voter-1", "K7PM9QXT")).toThrow("VOTER_KEY_SECRET");
  });
});
