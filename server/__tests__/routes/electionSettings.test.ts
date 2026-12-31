import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";

import { errorHandler } from "../../middleware/errorHandler";
import {
  Contestants,
  Election,
  Organization,
  Timer,
  User,
  UserOrganization,
  Votes,
  sequelize,
} from "../../models";
import electionManagementRoutes from "../../routes/electionManagementRoutes";
import electionRoutes from "../../routes/electionRoutes";
import { generateAccessToken } from "../../utils/tokenGenerators";

jest.mock("../../middleware/uploadMedia", () => ({
  upload: { single: () => jest.fn() },
}));

const HOUR = 3600000;

/** Uses real tokens and models, so it covers what voters receive once a setting is saved. */
describe("election settings", () => {
  const app = express();
  app.use(cookieParser());
  app.use("/election", electionRoutes);
  app.use("/admin/elections", electionManagementRoutes);
  app.use(errorHandler);

  const { ACCESS_TOKEN_SECRET } = process.env;
  let admin: User;
  let manager: User;
  let ada: User;
  let ben: User;
  let own: Election;
  let other: Election;
  let chidi: Contestants;
  let halima: Contestants;
  let electionId: string;

  const createUser = (username: string, plan: "free" | "admin" = "free") =>
    User.create({
      username,
      email: `${username}@example.com`,
      password: "secret",
      firstname: username,
      lastname: "Obi",
      plan,
    });

  const createElection = async (organizationName: string) => {
    const { organization_id } = await Organization.create({
      name: organizationName,
    });
    return Election.create({
      organization_id,
      name: `${organizationName} Election`,
    });
  };

  const addContestant = (firstname: string) =>
    Contestants.create({
      election_id: electionId,
      firstname,
      surname: "Eze",
      position: "President",
      manifesto: "",
      picture: "",
    });

  const send = (
    method: "get" | "patch" | "post",
    path: string,
    user: User,
    body?: object,
  ) =>
    request(app)
      [method](path)
      .set("Cookie", `access_token=${generateAccessToken(user)}`)
      .send(body);

  const save = (user: User, body: object) =>
    send("patch", "/election/settings", user, body);

  const vote = (user: User, { contestant_id }: Contestants) =>
    send("post", "/election/vote", user, {
      contestantId: contestant_id,
      electionId,
    });

  /** What a user receives about the election: who voted, and each contestant's votes. */
  const getSeenBy = async (user: User) => {
    const { body } = await send(
      "get",
      `/election/details?electionId=${electionId}`,
      user,
    );
    const [{ positionVotes, contestants }] = body.electionData;
    const votesFor = ({ contestant_id }: Contestants): string[] =>
      contestants.find(
        (contestant: Contestants) => contestant.contestant_id === contestant_id,
      ).votes;
    return {
      votesShown: body.votesShown,
      positionVotes: [...positionVotes].sort(),
      chidi: [...votesFor(chidi)].sort(),
      halima: votesFor(halima),
    };
  };

  beforeEach(async () => {
    process.env.ACCESS_TOKEN_SECRET = "access-secret";
    await sequelize.sync({ force: true });
    admin = await createUser("boss", "admin");
    manager = await createUser("manager");
    ada = await createUser("ada");
    ben = await createUser("ben");
    own = await createElection("Student Union");
    other = await createElection("Youth Club");
    electionId = own.election_id;
    await UserOrganization.create({
      user_id: manager.user_id,
      organization_id: own.organization_id,
      role: "election-manager",
    });
    await Timer.create({
      election_id: electionId,
      startDate: new Date(Date.now() - HOUR),
      endDate: new Date(Date.now() + HOUR),
    });
    chidi = await addContestant("Chidi");
    halima = await addContestant("Halima");
    await vote(ada, chidi);
  });

  afterAll(async () => {
    process.env.ACCESS_TOKEN_SECRET = ACCESS_TOKEN_SECRET;
    await sequelize.close();
  });

  it("shows voters each contestant's votes until told otherwise", async () => {
    const { body } = await vote(ben, chidi);
    expect(body.votesShown).toBe(true);
    expect(body.contestantVotes).toHaveLength(2);
    const seen = await getSeenBy(ben);
    expect(seen).toMatchObject({ votesShown: true, halima: [] });
    expect(seen.positionVotes).toHaveLength(2);
    expect(seen.chidi).toHaveLength(2);
  });

  it("never tells anyone who else voted, or that the same person did twice", async () => {
    const { body } = await vote(ben, chidi);
    const seen = await getSeenBy(ben);
    expect(JSON.stringify([body, seen])).not.toContain(ada.user_id);
    // The people who voted for a position can be counted, but not matched with a contestant.
    expect(new Set(seen.positionVotes).size).toBe(2);
    expect(seen.positionVotes).toContain(ben.user_id);
    expect(seen.positionVotes).toEqual([...body.positionVotes].sort());
    expect(seen.chidi).toEqual([ben.user_id, "hidden"].sort());
  });

  it("sends voters only their own votes while live results are hidden", async () => {
    const saved = await save(manager, { electionId, showLiveResults: false });
    expect(saved.status).toBe(200);

    const { body } = await vote(ben, chidi);
    const own = [ben.user_id];
    expect(body).toEqual({
      votesShown: false,
      positionVotes: own,
      contestantVotes: own,
    });

    const hidden = { votesShown: false, halima: [] };
    expect(await getSeenBy(ben)).toEqual({
      ...hidden,
      positionVotes: own,
      chidi: own,
    });
    expect(await getSeenBy(manager)).toEqual({
      ...hidden,
      positionVotes: [],
      chidi: [],
    });
    expect(await Votes.count()).toBe(2);
  });

  it("shows the results once voting has closed, even if they were hidden", async () => {
    await save(manager, { electionId, showLiveResults: false });
    await Timer.update(
      { endDate: new Date(Date.now() - 1000) },
      { where: { election_id: electionId } },
    );
    const seen = await getSeenBy(ben);
    expect(seen).toMatchObject({ votesShown: true, chidi: ["hidden"] });
    expect(seen.positionVotes).toHaveLength(1);
  });

  it("tells both dashboards what is saved, and lets admins turn it back on", async () => {
    const getSaved = async () => {
      const overviews = await send(
        "get",
        `/election/organization/${own.organization_id}`,
        manager,
      );
      const managed = await send("get", "/admin/elections?name=student", admin);
      return [
        overviews.body[0].show_live_results,
        managed.body.elections[0].showLiveResults,
      ];
    };
    expect(await getSaved()).toEqual([true, true]);
    await save(manager, { electionId, showLiveResults: false });
    expect(await getSaved()).toEqual([false, false]);
    await save(admin, { electionId, showLiveResults: true });
    expect(await getSaved()).toEqual([true, true]);
  });

  it("lets managers change only their own elections, and voters none", async () => {
    const forOther = { electionId: other.election_id, showLiveResults: false };
    expect((await save(manager, forOther)).status).toBe(403);
    expect(
      (await save(ada, { electionId, showLiveResults: false })).status,
    ).toBe(403);
    expect((await other.reload()).show_live_results).toBe(true);
    expect((await own.reload()).show_live_results).toBe(true);
  });

  it("tells voters how long they can cancel a vote for, once that is on", async () => {
    const getCountdown = async () => {
      const path = `/election/details?electionId=${electionId}`;
      return (await send("get", path, ben)).body.voteCountdownSeconds;
    };
    expect(await getCountdown()).toBeNull();
    await save(manager, { electionId, allowVoteCancelling: true });
    expect(await getCountdown()).toBe(5);
    await save(manager, { electionId, voteCountdownSeconds: 12 });
    expect(await getCountdown()).toBe(12);

    // It is remembered for when cancelling is turned on again.
    await save(manager, { electionId, allowVoteCancelling: false });
    expect(await getCountdown()).toBeNull();
    await save(admin, { electionId, allowVoteCancelling: true });
    expect(await getCountdown()).toBe(12);
  });

  it("changes only the settings it is sent, and tells both dashboards", async () => {
    await save(manager, { electionId, showLiveResults: false });
    await save(manager, {
      electionId,
      allowVoteCancelling: true,
      voteCountdownSeconds: 30,
    });
    const path = `/election/organization/${own.organization_id}`;
    expect((await send("get", path, manager)).body[0]).toMatchObject({
      show_live_results: false,
      allow_vote_cancelling: true,
      vote_countdown_seconds: 30,
    });
    const managed = await send("get", "/admin/elections?name=student", admin);
    expect(managed.body.elections[0]).toMatchObject({
      showLiveResults: false,
      allowVoteCancelling: true,
      voteCountdownSeconds: 30,
    });
  });

  it.each([2, 31, 4.5, -5, "10", null])(
    "refuses a countdown of %p seconds, with every other change",
    async (voteCountdownSeconds) => {
      const res = await save(manager, {
        electionId,
        allowVoteCancelling: true,
        voteCountdownSeconds,
      });
      expect(res.status).toBe(400);
      expect(res.body.error.message).toMatch(/from 3 to 30$/);
      expect(await own.reload()).toMatchObject({
        allow_vote_cancelling: false,
        vote_countdown_seconds: 5,
      });
    },
  );

  it("refuses requests without an election or a clear choice", async () => {
    expect((await save(admin, { showLiveResults: false })).status).toBe(400);
    for (const showLiveResults of [undefined, null, "false", 0]) {
      const res = await save(admin, { electionId, showLiveResults });
      expect(res.status).toBe(400);
    }
    for (const allowVoteCancelling of [null, "true", 1]) {
      const res = await save(admin, { electionId, allowVoteCancelling });
      expect(res.status).toBe(400);
    }
    const missing = await save(admin, {
      electionId: "00000000-0000-4000-8000-000000000000",
      showLiveResults: false,
    });
    expect(missing.status).toBe(404);
    expect((await own.reload()).show_live_results).toBe(true);
  });
});
