import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";

import { errorHandler } from "../../middleware/errorHandler";
import {
  Contestants,
  Election,
  ElectionVoter,
  Organization,
  Timer,
  User,
  Votes,
  sequelize,
} from "../../models";
import electionRoutes from "../../routes/electionRoutes";
import { generateAccessToken } from "../../utils/tokenGenerators";

jest.mock("../../middleware/uploadMedia", () => ({
  upload: { single: () => jest.fn() },
}));

const HOUR = 3600000;

/** Uses real tokens and models, so it covers the whole way from the request to the saved vote. */
describe("voting", () => {
  const app = express();
  app.use(cookieParser());
  app.use("/election", electionRoutes);
  app.use(errorHandler);

  const { ACCESS_TOKEN_SECRET } = process.env;
  let ada: User;
  let ben: User;
  let organization: Organization;
  let election: Election;

  const createUser = (username: string) =>
    User.create({
      username,
      email: `${username}@example.com`,
      password: "secret",
      firstname: username,
      lastname: "Obi",
    });

  const createElection = (name: string) =>
    Election.create({ organization_id: organization.organization_id, name });

  /** Opens and closes an election the given number of hours from now. */
  const schedule = ({ election_id }: Election, opens: number, closes: number) =>
    Timer.create({
      election_id,
      startDate: new Date(Date.now() + opens * HOUR),
      endDate: new Date(Date.now() + closes * HOUR),
    });

  const addContestant = (
    { election_id }: Election,
    firstname: string,
    position: string,
  ) =>
    Contestants.create({
      election_id,
      firstname,
      surname: "Obi",
      position,
      manifesto: "Better meals",
      picture: "",
    });

  const vote = (voter: User, contestant: Contestants, extra: object = {}) =>
    request(app)
      .post("/election/vote")
      .set("Cookie", `access_token=${generateAccessToken(voter)}`)
      .send({
        contestantId: contestant.contestant_id,
        electionId: contestant.election_id,
        ...extra,
      });

  beforeEach(async () => {
    process.env.ACCESS_TOKEN_SECRET = "access-secret";
    await sequelize.sync({ force: true });
    [ada, ben] = [await createUser("ada"), await createUser("ben")];
    organization = await Organization.create({ name: "Student Union" });
    election = await createElection("exec");
  });

  afterAll(async () => {
    process.env.ACCESS_TOKEN_SECRET = ACCESS_TOKEN_SECRET;
    await sequelize.close();
  });

  describe("in an open election", () => {
    let president: Contestants;
    let rival: Contestants;
    let treasurer: Contestants;

    beforeEach(async () => {
      await schedule(election, -1, 1);
      president = await addContestant(election, "Chidi", "President");
      rival = await addContestant(election, "Halima", "president");
      treasurer = await addContestant(election, "Kofi", "Treasurer");
    });

    it("lets a voter vote once for every position", async () => {
      expect((await vote(ada, president)).status).toBe(200);
      const res = await vote(ada, treasurer);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        positionVotes: [ada.user_id],
        contestantVotes: [ada.user_id],
        votesShown: true,
      });
      expect(await Votes.count()).toBe(2);
    });

    it("refuses a second vote for the same position", async () => {
      await vote(ada, president);
      const res = await vote(ada, rival);

      expect(res.status).toBe(403);
      expect(res.body.error.message).toBe(
        "You have already voted for this position",
      );
      expect(await Votes.count()).toBe(1);
    });

    it("ignores a made-up position, which would allow extra votes", async () => {
      await vote(ada, president);
      const res = await vote(ada, president, { position: "Made up" });

      expect(res.status).toBe(403);
      expect(await Votes.count()).toBe(1);
    });

    it("records the vote for the signed-in user, whoever the request names", async () => {
      const res = await vote(ada, president, { userId: ben.user_id });

      expect(res.status).toBe(200);
      const votes = await Votes.findAll();
      expect(votes.map(({ user_id }) => user_id)).toEqual([ada.user_id]);
    });

    it("lets only the people on the voter list vote once there is one", async () => {
      await ada.update({ email: "Ada@Example.com" });
      await ElectionVoter.create({
        election_id: election.election_id,
        email: "ada@example.com",
      });

      expect((await vote(ada, president)).status).toBe(200);
      const res = await vote(ben, president);
      expect(res.status).toBe(403);
      expect(res.body.error.message).toBe(
        "Your email is not on this election's voter list",
      );
      expect(await Votes.count()).toBe(1);
    });

    it("refuses a contestant from another election", async () => {
      const other = await createElection("other");
      const outsider = await addContestant(other, "Ngozi", "Chair");
      const res = await vote(ada, outsider, {
        electionId: election.election_id,
      });

      expect(res.status).toBe(404);
      expect(await Votes.count()).toBe(0);
    });
  });

  it.each([
    ["before it opens", [1, 2], "Voting has not opened yet"],
    ["after it closes", [-2, -1], "Voting has closed"],
    ["without voting dates", null, "This election has no voting dates yet"],
  ])("refuses votes %s", async (_when, hours, message) => {
    if (hours) await schedule(election, hours[0], hours[1]);
    const president = await addContestant(election, "Chidi", "President");
    const res = await vote(ada, president);

    expect(res.status).toBe(403);
    expect(res.body.error.message).toBe(message);
    expect(await Votes.count()).toBe(0);
  });
});
