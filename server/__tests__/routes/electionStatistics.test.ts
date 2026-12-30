import request from "supertest";

import { Contestants, Election, User, Votes, sequelize } from "../../models";
import { electionVotersService, keyVotersService } from "../../services";
import {
  addContestant,
  addKeyVoter,
  app,
  schedule,
  sendAs,
  setUpKeyElection,
} from "../fixtures/keyElection";

/** Uses real tokens and models, so it covers everything that someone gets to see. */
describe("election statistics", () => {
  const environment = { ...process.env };
  const first = new Date("2026-12-30T14:03:10.000Z");
  const last = new Date("2026-12-30T16:47:00.000Z");
  let manager: User;
  let stranger: User;
  let election: Election;
  let president: Contestants;
  let treasurer: Contestants;

  const getPath = () =>
    `/election/statistics?electionId=${election.election_id}`;
  const ask = (user: User) => sendAs(user, "get", getPath());

  const vote = (user_id: string, contestant: Contestants, createdAt: Date) =>
    Votes.create({
      user_id,
      contestant_id: contestant.contestant_id,
      position: contestant.position,
      election_id: contestant.election_id,
      createdAt,
    } as Votes);

  beforeEach(async () => {
    ({ manager, stranger, election } = await setUpKeyElection());
    await election.update({ sign_in_method: "email" });
    president = await addContestant(election, "Chidi");
    treasurer = await addContestant(election, "Kofi", "Treasurer");
    await schedule(election, -2, -1);
  });

  afterAll(async () => {
    process.env = environment;
    await sequelize.close();
  });

  it("tells how many people could vote and when votes came in, but not whose", async () => {
    await electionVotersService.addVoters(election.election_id, [
      stranger.email,
      "ben@example.com",
      "cat@example.com",
    ]);
    await vote(stranger.user_id, president, first);
    await vote(manager.user_id, treasurer, last);
    await vote(stranger.user_id, treasurer, last);

    const { status, body } = await ask(stranger);
    expect(status).toBe(200);
    expect(body.electionData).toHaveLength(2);
    expect(body.voting).toEqual({
      permittedCount: 3,
      opensAt: expect.any(String),
      closesAt: expect.any(String),
      firstVoteAt: first.toISOString(),
      halfVotedAt: first.toISOString(),
      lastVoteAt: last.toISOString(),
      periods: [
        { startsAt: "2026-12-30T14:00:00.000Z", voters: 1, votes: 1 },
        { startsAt: "2026-12-30T16:45:00.000Z", voters: 1, votes: 2 },
      ],
    });
    expect(JSON.stringify(body)).not.toContain(manager.user_id);
  });

  it("counts people who voted but are no longer on the list", async () => {
    await electionVotersService.addVoters(election.election_id, [
      stranger.email,
    ]);
    await vote(stranger.user_id, president, first);
    await vote(manager.user_id, president, first);
    expect((await ask(stranger)).body.voting.permittedCount).toBe(2);
  });

  it("doesn't know how many people could vote without a voter list", async () => {
    const { body } = await ask(stranger);
    expect(body.voting).toMatchObject({
      permittedCount: null,
      firstVoteAt: null,
      halfVotedAt: null,
      lastVoteAt: null,
      periods: [],
    });
  });

  it("counts the people with a Voter ID and Key, who can see it too", async () => {
    await election.update({ sign_in_method: "voter_key" });
    const ada = await addKeyVoter(election, { name: "Ada" });
    await addKeyVoter(election, { name: "Ben" });
    const key = await keyVotersService.issueKey(ada);
    const signIn = await request(app).post("/voter/signin").send({
      electionId: election.election_id,
      voterId: ada.voter_code,
      key,
    });
    const { status, body } = await request(app)
      .get(getPath())
      .set("Cookie", signIn.get("Set-Cookie") as string[]);
    expect(status).toBe(200);
    expect(body.voting.permittedCount).toBe(2);
  });

  it("says nothing about how voting goes until it has closed", async () => {
    await schedule(election, -1, 1);
    await vote(manager.user_id, president, first);
    const { status, body } = await ask(stranger);
    expect(status).toBe(200);
    expect(body.voting).toBeNull();
  });

  it("refuses people who may not see the results", async () => {
    await electionVotersService.addVoters(election.election_id, [
      "ben@example.com",
    ]);
    const { status, body } = await ask(stranger);
    expect(status).toBe(403);
    expect(body.error.code).toBe("NOT_A_VOTER");
    expect(body.voting).toBeUndefined();
    expect((await ask(manager)).status).toBe(200);
  });

  it("needs a session and an election", async () => {
    expect((await request(app).get(getPath())).status).toBe(401);
    const { status } = await sendAs(stranger, "get", "/election/statistics");
    expect(status).toBe(400);
  });
});
