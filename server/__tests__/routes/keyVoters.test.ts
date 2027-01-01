import {
  Election,
  KeyVoter,
  Organization,
  User,
  Votes,
  sequelize,
} from "../../models";
import {
  addContestant,
  addKeyVoter,
  schedule,
  sendAs,
  setUpKeyElection,
} from "../fixtures/keyElection";

const PATH = "/election/key-voters";

/** Uses real tokens and models, so it covers the whole way from the request to the saved list. */
describe("key voters", () => {
  const environment = { ...process.env };
  let admin: User;
  let manager: User;
  let stranger: User;
  let election: Election;
  let electionId: string;

  const add = (voter: object, user = manager) =>
    sendAs(user, "post", PATH, { electionId, ...voter });

  const list = async () =>
    (await sendAs(manager, "get", `${PATH}?electionId=${electionId}`)).body;

  const upload = (contents: string, name = "voters.csv") =>
    sendAs(manager, "post", `${PATH}/import?electionId=${electionId}`).attach(
      "file",
      Buffer.from(contents),
      name,
    );

  const getHistory = async (user = manager) => {
    const path = `${PATH}/history?electionId=${electionId}`;
    const { body } = await sendAs(user, "get", path);
    return body.history.map(
      ({ who, description }: { who: string; description: string }) =>
        `${who} ${description}`,
    );
  };

  const setChannels = (user: User, keyChannels: unknown) =>
    sendAs(user, "patch", `/admin/elections/${electionId}/key-channels`, {
      keyChannels,
    });

  beforeEach(async () => {
    ({ admin, manager, stranger, election } = await setUpKeyElection());
    electionId = election.election_id;
  });

  afterAll(async () => {
    process.env = environment;
    await sequelize.close();
  });

  it("adds voters by phone or email, and says how the app can reach them", async () => {
    const ada = { name: " Ada Obi ", phone: "0803 123 4567" };
    expect((await add(ada)).body).toEqual({ addedCount: 1 });
    expect((await add({ email: "Ben@Example.com" })).status).toBe(200);
    expect((await add({ phone: "+44 20 7946 0958" })).status).toBe(200);

    const { voters, preview, ...sending } = await list();
    expect(preview).toEqual({
      sms: expect.stringContaining("Voter ID 12345678, Key ABCD-2345"),
      emailSubject: "Vote in Executive Election",
    });
    expect(sending).toEqual({
      keyChannels: ["email", "sms"],
      smsCredits: 0,
      isSmsAvailable: false,
    });
    expect(voters).toHaveLength(3);
    expect(voters).toEqual(
      expect.arrayContaining([
        {
          id: expect.any(String),
          name: "Ada Obi",
          phone: "+2348031234567",
          email: null,
          status: "unsent",
          keyIssuedAt: null,
          reachableBy: ["sms"],
        },
        expect.objectContaining({
          email: "ben@example.com",
          reachableBy: ["email"],
        }),
        expect.objectContaining({ phone: "+442079460958", reachableBy: [] }),
      ]),
    );
  });

  it("never shows managers a voter's codes or what their votes are saved under", async () => {
    await add({ email: "ada@example.com" });
    const [voter] = await KeyVoter.findAll();
    const answers = JSON.stringify([await list(), await getHistory()]);
    expect(answers).not.toContain(voter.voter_code);
    expect(answers).not.toContain(voter.ballot_id);
    expect(answers).toContain(voter.key_voter_id);
  });

  it.each([
    [{ phone: "12345" }, /phone/i],
    [{ email: "ada" }, /email/i],
    [{ name: "Ada Obi" }, /phone|email/i],
    [{}, /phone|email/i],
  ])("refuses %j with a reason", async (voter, reason) => {
    const res = await add(voter);
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(reason);
    expect(await KeyVoter.count()).toBe(0);
  });

  it("lists a phone or email only once", async () => {
    await add({ phone: "08031234567", email: "ada@example.com" });
    expect((await add({ phone: "+2348031234567" })).status).toBe(400);
    expect((await add({ email: "ADA@example.com" })).status).toBe(400);
    expect(await KeyVoter.count()).toBe(1);
  });

  it("imports a file, and lists the rows it skipped", async () => {
    const res = await upload(
      [
        "Full Name,Phone Number,Email",
        "Ada Obi,8031234567,",
        "Ben Eze,,ben@example.com",
        "Copy of Ada,+2348031234567,",
        "No Contact,,",
        "Bad Number,8.03E+09,",
      ].join("\n"),
    );
    expect(res.status).toBe(200);
    expect(res.body.addedCount).toBe(2);
    expect(res.body.skipped.map(({ row }: { row: number }) => row)).toEqual([
      4, 5, 6,
    ]);
    expect((await list()).voters).toMatchObject([
      { name: "Ada Obi", phone: "+2348031234567" },
      { name: "Ben Eze", email: "ben@example.com" },
    ]);
    expect(await getHistory()).toEqual([
      expect.stringContaining("imported 2 voters from voters.csv"),
    ]);
  });

  it("accepts voters with only a name once their codes can be downloaded", async () => {
    await setChannels(admin, ["email", "file"]);
    expect((await add({ name: "Ada Obi" })).status).toBe(200);
  });

  it("removes a voter, unless they have voted", async () => {
    const [ada, ben] = [
      await addKeyVoter(election, { name: "Ada" }),
      await addKeyVoter(election, { name: "Ben" }),
    ];
    const chidi = await addContestant(election, "Chidi");
    await Votes.create({
      election_id: electionId,
      user_id: ada.ballot_id,
      contestant_id: chidi.contestant_id,
      position: "President",
    });
    const remove = ({ key_voter_id: keyVoterId }: KeyVoter) =>
      sendAs(manager, "delete", PATH, { electionId, keyVoterId });

    const refused = await remove(ada);
    expect(refused.status).toBe(409);
    expect(refused.body.error.message).toContain("has voted");
    expect((await remove(ben)).status).toBe(200);
    expect((await KeyVoter.findAll()).map(({ name }) => name)).toEqual(["Ada"]);
    expect(await getHistory()).toEqual([
      expect.stringContaining("removed Ben"),
    ]);
  });

  it("only works for the election's managers and admins", async () => {
    const { voters } = await list();
    expect(voters).toEqual([]);
    expect((await add({ email: "a@b.com" }, stranger)).status).toBe(403);
    expect((await add({ email: "a@b.com" }, admin)).status).toBe(200);

    const other = await Organization.create({ name: "Youth Club" });
    const { election_id } = await Election.create({
      organization_id: other.organization_id,
      name: "Other",
      sign_in_method: "voter_key",
    });
    const path = `${PATH}?electionId=${election_id}`;
    expect((await sendAs(manager, "get", path)).status).toBe(403);
  });

  it("lets only admins change how keys are given out, and notes it in the history", async () => {
    expect((await setChannels(manager, ["file"])).status).toBe(403);
    expect((await setChannels(admin, "file")).status).toBe(400);
    expect((await election.reload()).key_channels).toEqual(["email", "sms"]);

    const res = await setChannels(admin, ["file", "sms", "email", "fax"]);
    expect(res.status).toBe(200);
    expect((await list()).keyChannels).toEqual(["email", "sms", "file"]);
    expect(await getHistory()).toEqual([
      expect.stringContaining(
        "ways to give out keys to Email, SMS and File download",
      ),
    ]);
  });

  describe("choosing how voters sign in", () => {
    const choose = (signInMethod: unknown, user = manager) =>
      sendAs(user, "patch", "/election/sign-in-method", {
        electionId,
        signInMethod,
      });

    const getMethod = async () => (await election.reload()).sign_in_method;

    it("lets managers switch before voting opens", async () => {
      await schedule(election, 1, 2);
      expect((await choose("email")).status).toBe(200);
      expect(await getMethod()).toBe("email");
      expect((await add({ email: "ada@example.com" })).status).toBe(409);
      expect((await choose("voter_key")).status).toBe(200);
      expect(await getMethod()).toBe("voter_key");
    });

    it("refuses once voting has opened or anyone has voted", async () => {
      await schedule(election, -1, 1);
      expect((await choose("email")).status).toBe(409);

      await schedule(election, 1, 2);
      const { contestant_id } = await addContestant(election, "Chidi");
      await Votes.create({
        election_id: electionId,
        user_id: (await addKeyVoter(election)).ballot_id,
        contestant_id,
        position: "President",
      });
      expect((await choose("email")).status).toBe(409);
      expect(await getMethod()).toBe("voter_key");
    });

    it("refuses strangers, unknown ways, and keys that can't be saved safely", async () => {
      expect((await choose("email", stranger)).status).toBe(403);
      expect((await choose("fingerprint")).status).toBe(400);
      delete process.env.VOTER_KEY_SECRET;
      expect((await choose("voter_key")).status).toBe(503);
    });
  });

  it("counts the people on the list that voters are checked against", async () => {
    const getCount = async () => {
      const path = `/election/organization/${election.organization_id}`;
      return (await sendAs(manager, "get", path)).body[0].voterCount;
    };
    expect(await getCount()).toBe(0);
    await addKeyVoter(election);
    expect(await getCount()).toBe(1);
    await election.update({ sign_in_method: "email" });
    expect(await getCount()).toBeUndefined();
  });
});
