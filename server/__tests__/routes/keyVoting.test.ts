import request from "supertest";

import {
  Contestants,
  Election,
  KeyVoter,
  User,
  UserOrganization,
  Votes,
  sequelize,
} from "../../models";
import { keyVotersService } from "../../services";
import { generateAccessToken } from "../../utils/tokenGenerators";
import {
  addContestant,
  addKeyVoter,
  app,
  schedule,
  sendAs,
  setUpKeyElection,
} from "../fixtures/keyElection";

/** Uses real sessions and models, so it covers the whole way from a key to the saved vote. */
describe("voting with a Voter ID and Key", () => {
  const environment = { ...process.env };
  let manager: User;
  let stranger: User;
  let election: Election;
  let electionId: string;
  let ada: KeyVoter;
  let key: string;
  let chidi: Contestants;
  let halima: Contestants;
  let network = 0;

  /** Signs in from a network that no other test uses, as failed tries are counted by network. */
  const signIn = (voterId: string, voterKey: string, id = electionId) =>
    request(app)
      .post("/voter/signin")
      .set("X-Forwarded-For", `10.0.0.${network}`)
      .send({ electionId: id, voterId, key: voterKey });

  /** Returns the cookies that a voter's browser would keep. */
  const getCookies = async (voter: KeyVoter, voterKey: string) => {
    const res = await signIn(voter.voter_code, voterKey);
    expect(res.status).toBe(200);
    return res.get("Set-Cookie") as string[];
  };

  const vote = (cookies: string[], { contestant_id }: Contestants) =>
    request(app)
      .post("/election/vote")
      .set("Cookie", cookies)
      .send({ contestantId: contestant_id, electionId });

  const getDetails = (cookies: string[], id = electionId) =>
    request(app)
      .get(`/election/details?electionId=${id}`)
      .set("Cookie", cookies);

  const isSignedIn = async (cookies: string[]) => {
    const res = await request(app)
      .get(`/voter/session?electionId=${electionId}`)
      .set("Cookie", cookies);
    return res.body.isSignedIn;
  };

  beforeEach(async () => {
    network += 1;
    ({ manager, stranger, election } = await setUpKeyElection());
    electionId = election.election_id;
    await schedule(election, -1, 1);
    chidi = await addContestant(election, "Chidi");
    halima = await addContestant(election, "Halima");
    ada = await addKeyVoter(election, { name: "Ada", phone: "+2348031234567" });
    key = await keyVotersService.issueKey(ada);
  });

  afterAll(async () => {
    process.env = environment;
    await sequelize.close();
  });

  it("lets a voter in however they type their codes, and vote once per position", async () => {
    const typedKey = ` ${key.slice(0, 4).toLowerCase()} - ${key.slice(4)}`;
    const { status } = await signIn(`${ada.voter_code} `, typedKey);
    expect(status).toBe(200);

    const cookies = await getCookies(ada, key);
    expect((await vote(cookies, chidi)).status).toBe(200);
    const again = await vote(cookies, halima);
    expect(again.status).toBe(403);
    expect(again.body.error.message).toContain("already voted");
    expect(await Votes.findAll()).toMatchObject([
      { user_id: ada.ballot_id, contestant_id: chidi.contestant_id },
    ]);
  });

  it("shows that they voted, but not for whom, even right after voting", async () => {
    const cookies = await getCookies(ada, key);
    const voted = await vote(cookies, chidi);
    expect(voted.body).toEqual({
      positionVotes: [ada.ballot_id],
      contestantVotes: ["hidden"],
      votesShown: true,
    });

    await election.update({ show_live_results: false });
    const { body } = await getDetails(cookies);
    expect(body).toMatchObject({ votesShown: false, role: "user" });
    const [{ positionVotes, contestants }] = body.electionData;
    expect(positionVotes).toEqual([body.userId]);
    contestants.forEach(({ votes }: { votes: string[] }) =>
      expect(votes).toEqual([]),
    );
  });

  it("gives the same answer to a wrong Voter ID and a wrong key", async () => {
    const answers = [
      await signIn("99999999", key),
      await signIn(ada.voter_code, "WRONGKEY"),
    ];
    answers.forEach((res) => {
      expect(res.status).toBe(401);
      expect(res.body.error.message).toBe("Wrong Voter ID or Key");
      expect(res.get("Set-Cookie")).toBeUndefined();
    });
    expect((await signIn("", key)).status).toBe(400);
  });

  it("refuses keys that were never made, and those of another election", async () => {
    const ben = await addKeyVoter(election);
    expect((await signIn(ben.voter_code, "")).status).toBe(400);
    expect((await signIn(ben.voter_code, "ANYTHING")).status).toBe(401);

    const other = await Election.create({
      organization_id: election.organization_id,
      name: "Other",
      sign_in_method: "voter_key",
    });
    const res = await signIn(ada.voter_code, key, other.election_id);
    expect(res.status).toBe(401);
  });

  it("stops a voter's old key and session once they get a new key", async () => {
    const cookies = await getCookies(ada, key);
    await vote(cookies, chidi);
    expect(await isSignedIn(cookies)).toBe(true);
    // Keys are told apart by when they were made, in milliseconds.
    await new Promise((resolve) => setTimeout(resolve, 5));
    const newKey = await keyVotersService.issueKey(ada);

    expect(await isSignedIn(cookies)).toBe(false);
    const stale = await vote(cookies, halima);
    expect(stale.status).toBe(403);
    expect(stale.body.error.message).toContain("session has ended");
    expect((await signIn(ada.voter_code, key)).status).toBe(401);

    const newCookies = await getCookies(ada, newKey);
    expect((await vote(newCookies, halima)).status).toBe(403);
    expect(await Votes.count()).toBe(1);
  });

  it("stops guessing after ten wrong tries for a voter", async () => {
    for (let i = 0; i < 10; i++) {
      expect((await signIn(ada.voter_code, `WRONG${i}`)).status).toBe(401);
    }
    const res = await signIn(ada.voter_code, key);
    expect(res.status).toBe(429);
    expect(res.body.error.message).toContain("Too many wrong tries");

    // Others on the same network aren't held up.
    const ben = await addKeyVoter(election);
    const bensKey = await keyVotersService.issueKey(ben);
    expect((await signIn(ben.voter_code, bensKey)).status).toBe(200);
  });

  it("doesn't let a voter's session open anything that needs an account", async () => {
    const cookies = await getCookies(ada, key);
    const asAccount = cookies.map((cookie) =>
      cookie.replace("voter_token", "access_token"),
    );
    const paths = [
      "/dashboard",
      "/admin/organizations",
      `/election/key-voters?electionId=${electionId}`,
      `/election/voters?electionId=${electionId}`,
    ];
    for (const path of paths) {
      for (const cookie of [cookies, asAccount]) {
        const { status } = await request(app).get(path).set("Cookie", cookie);
        expect([path, status]).toEqual([path, 401]);
      }
    }
  });

  it("only lets the session into its own election", async () => {
    const cookies = await getCookies(ada, key);
    const other = await Election.create({
      organization_id: election.organization_id,
      name: "Other",
      sign_in_method: "voter_key",
    });
    expect((await getDetails(cookies, other.election_id)).status).toBe(403);
  });

  it("refuses votes from accounts, and doesn't show them the ballot", async () => {
    const res = await sendAs(stranger, "post", "/election/vote", {
      contestantId: chidi.contestant_id,
      electionId,
    });
    expect(res.status).toBe(403);
    expect(res.body.error.message).toContain("needs a Voter ID and Key");
    const path = `/election/details?electionId=${electionId}`;
    const details = await sendAs(stranger, "get", path);
    expect(details.status).toBe(403);
    expect(details.body.error.code).toBe("NOT_A_VOTER");
  });

  it("keeps the account on this device signed in, before and after", async () => {
    const account = `access_token=${generateAccessToken(manager)}`;
    const cookies = [...(await getCookies(ada, key)), account];
    expect((await getDetails(cookies)).body.userId).toBe(ada.ballot_id);
    expect((await vote(cookies, chidi)).status).toBe(200);

    const signedOut = await request(app)
      .post("/voter/signout")
      .set("Cookie", cookies);
    expect(signedOut.get("Set-Cookie")).toEqual([
      expect.stringMatching(/^voter_token=;/),
    ]);
    expect((await getDetails([account])).body.userId).toBe(manager.user_id);
  });

  it("is closed before and after voting, but still shows the final results", async () => {
    const cookies = await getCookies(ada, key);
    await vote(cookies, chidi);
    await schedule(election, -2, -1);
    expect((await vote(cookies, halima)).body.error.message).toBe(
      "Voting has closed",
    );
    const { body } = await getDetails(cookies);
    expect(body.votesShown).toBe(true);
    expect(JSON.stringify(body.electionData[0].contestants)).not.toContain(
      ada.ballot_id,
    );
  });

  it("isn't open to everyone when nobody is on the list", async () => {
    await ada.destroy();
    const res = await sendAs(stranger, "post", "/election/vote", {
      contestantId: chidi.contestant_id,
      electionId,
    });
    expect(res.status).toBe(403);
  });

  it("tells the voting page how to sign in, and only its managers' dashboards list it once it ends", async () => {
    const shortLink = election.short_link?.split("/").pop();
    const { body } = await request(app).get(
      `/election/short-link/${shortLink}`,
    );
    expect(body.signInMethod).toBe("voter_key");

    const getListed = async (user: User) =>
      (await sendAs(user, "get", "/dashboard")).body.elections;
    await UserOrganization.create({
      user_id: stranger.user_id,
      organization_id: election.organization_id,
      role: "user",
    });
    expect((await getListed(stranger)).active).toEqual([]);
    expect((await getListed(manager)).active).toEqual([]);
    await schedule(election, -2, -1);
    expect((await getListed(stranger)).concluded).toEqual([]);
    expect((await getListed(manager)).concluded).toHaveLength(1);
  });
});
