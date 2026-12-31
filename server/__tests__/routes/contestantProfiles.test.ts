import request from "supertest";

import { Contestants, Election, User, sequelize } from "../../models";
import { electionVotersService, keyVotersService } from "../../services";
import {
  addContestant,
  addKeyVoter,
  app,
  schedule,
  sendAs,
  setUpKeyElection,
} from "../fixtures/keyElection";

const PROFILE = "<h3>Education</h3><p>BSc in Economics</p>";
const MANIFESTO = "<p>Better meals</p>";

/** Uses real sessions and models, so it covers everything that someone gets to see. */
describe("contestants' profiles and manifestos", () => {
  const environment = { ...process.env };
  let admin: User;
  let manager: User;
  let stranger: User;
  let election: Election;
  let chidi: Contestants;

  const getPath = (suffix = "", { election_id } = election) =>
    `/election/contestants${suffix}?electionId=${election_id}`;
  const getProfilePath = ({ contestant_id }: Contestants, of?: Election) =>
    getPath(`/${contestant_id}/profile`, of);
  const getManifestoPath = ({ contestant_id }: Contestants, of?: Election) =>
    getPath(`/${contestant_id}/manifesto`, of);
  const ask = (user: User, path = getPath()) => sendAs(user, "get", path);

  /** Asks as a voter who signed in with a Voter ID and Key. */
  const askWithKey = async (path: string) => {
    const voter = await addKeyVoter(election, { name: "Ada" });
    const signIn = await request(app)
      .post("/voter/signin")
      .send({
        electionId: election.election_id,
        voterId: voter.voter_code,
        key: await keyVotersService.issueKey(voter),
      });
    return request(app)
      .get(path)
      .set("Cookie", signIn.get("Set-Cookie") as string[]);
  };

  beforeEach(async () => {
    ({ admin, manager, stranger, election } = await setUpKeyElection());
    await election.update({
      sign_in_method: "email",
      position_order: ["Treasurer", "President"],
    });
    chidi = await addContestant(election, "Chidi");
    await chidi.update({ profile: PROFILE, manifesto: MANIFESTO });
    await addContestant(election, "Halima");
    await addContestant(election, "Kofi", "Treasurer");
  });

  afterAll(async () => {
    process.env = environment;
    await sequelize.close();
  });

  it.each([
    ["before voting", 1, 2],
    ["during voting", -1, 1],
    ["after voting", -2, -1],
  ])("lists the contestants by position %s", async (_when, opens, closes) => {
    await schedule(election, opens, closes);
    const { status, body } = await ask(stranger);

    expect(status).toBe(200);
    expect(body).toEqual({
      organizationName: "Student Union",
      startDate: expect.any(String),
      endDate: expect.any(String),
      ballot: [
        {
          position: "Treasurer",
          contestants: [expect.objectContaining({ firstname: "Kofi" })],
        },
        {
          position: "President",
          contestants: [
            {
              contestant_id: chidi.contestant_id,
              firstname: "Chidi",
              surname: "Eze",
              position: "President",
              picture: "",
            },
            expect.objectContaining({ firstname: "Halima" }),
          ],
        },
      ],
    });
  });

  it("returns a contestant's profile, which is empty when they have none", async () => {
    const { status, body } = await ask(stranger, getProfilePath(chidi));
    expect(status).toBe(200);
    expect(body).toEqual({ profile: PROFILE });

    const kofi = await addContestant(election, "Ama");
    expect((await ask(stranger, getProfilePath(kofi))).body).toEqual({
      profile: "",
    });
  });

  it("returns a contestant's manifesto, which is empty when they have none", async () => {
    const { status, body } = await ask(stranger, getManifestoPath(chidi));
    expect(status).toBe(200);
    expect(body).toEqual({ manifesto: MANIFESTO });

    const ama = await addContestant(election, "Ama");
    expect((await ask(stranger, getManifestoPath(ama))).body).toEqual({
      manifesto: "",
    });
  });

  it("refuses people who aren't on the voter list, but not those who run the election", async () => {
    await electionVotersService.addVoters(election.election_id, [
      "someone@example.com",
    ]);
    for (const path of [
      getPath(),
      getProfilePath(chidi),
      getManifestoPath(chidi),
    ]) {
      const refused = await ask(stranger, path);
      expect(refused.status).toBe(403);
      expect(refused.body.error.code).toBe("NOT_A_VOTER");
      expect((await ask(manager, path)).status).toBe(200);
      expect((await ask(admin, path)).status).toBe(200);
      expect((await request(app).get(path)).status).toBe(401);
    }
  });

  it("lets voters with a Voter ID and Key in before voting opens", async () => {
    await election.update({ sign_in_method: "voter_key" });
    await schedule(election, 1, 2);

    expect((await askWithKey(getPath())).body.ballot).toHaveLength(2);
    expect((await askWithKey(getProfilePath(chidi))).body).toEqual({
      profile: PROFILE,
    });
    expect((await askWithKey(getManifestoPath(chidi))).body).toEqual({
      manifesto: MANIFESTO,
    });
    expect((await ask(stranger)).body.error.code).toBe("NOT_A_VOTER");
  });

  it("doesn't find contestants of another election", async () => {
    const other = await Election.create({
      organization_id: election.organization_id,
      name: "Sports Captains",
    });
    for (const getTextPath of [getProfilePath, getManifestoPath]) {
      const { status, body } = await ask(stranger, getTextPath(chidi, other));
      expect(status).toBe(404);
      expect(body.error.message).toBe("Contestant not found");
    }
  });

  it("needs to know the election", async () => {
    expect((await ask(stranger, "/election/contestants")).status).toBe(400);
  });

  it("leaves profiles and manifestos out of the ballot, where they are not shown", async () => {
    const { body } = await ask(
      stranger,
      `/election/details?electionId=${election.election_id}`,
    );
    const contestants = body.electionData.flatMap(
      (entry: { contestants: object[] }) => entry.contestants,
    );
    expect(contestants).toHaveLength(3);
    contestants.forEach((contestant: object) => {
      expect(contestant).not.toHaveProperty("profile");
      expect(contestant).not.toHaveProperty("manifesto");
    });
  });
});
