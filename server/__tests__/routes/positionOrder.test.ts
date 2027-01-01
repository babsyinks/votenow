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
  sequelize,
} from "../../models";
import electionRoutes from "../../routes/electionRoutes";
import { generateAccessToken } from "../../utils/tokenGenerators";

jest.mock("../../middleware/uploadMedia", () => ({
  upload: { single: () => jest.fn() },
}));

const HOUR = 3600000;
const ORDER = ["General Secretary", "Treasurer", "President"];

describe("ordering an election's positions", () => {
  const app = express();
  app.use(cookieParser());
  app.use("/election", electionRoutes);
  app.use(errorHandler);

  const { ACCESS_TOKEN_SECRET } = process.env;
  let admin: User;
  let manager: User;
  let own: Election;
  let other: Election;

  const createUser = (username: string, plan: "free" | "admin") =>
    User.create({
      username,
      email: `${username}@example.com`,
      password: "secret",
      firstname: username,
      lastname: "Obi",
      plan,
    });

  /** Creates an election with one contestant for each position. */
  const createElection = async (organizationName: string) => {
    const { organization_id } = await Organization.create({
      name: organizationName,
    });
    const election = await Election.create({
      organization_id,
      name: `${organizationName} Election`,
    });
    for (const position of ["President", "Treasurer", "General Secretary"]) {
      await Contestants.create({
        election_id: election.election_id,
        firstname: "Chidi",
        surname: "Eze",
        position,
        manifesto: "",
        picture: "",
      });
    }
    return election;
  };

  const cookieFor = (user: User) => `access_token=${generateAccessToken(user)}`;

  const saveOrder = (user: User, body: object) =>
    request(app)
      .put("/election/positions/order")
      .set("Cookie", cookieFor(user))
      .send(body);

  const get = (path: string) =>
    request(app).get(path).set("Cookie", cookieFor(manager));

  /** The positions as the dashboards and as voters see them, which must be the same. */
  const getPositions = async (election: Election) => {
    const toNames = (ballot: { position: string }[]) =>
      ballot.map(({ position }) => position);
    const details = await get(
      `/election/details?electionId=${election.election_id}`,
    );
    const overviews = await request(app)
      .get(`/election/organization/${election.organization_id}`)
      .set("Cookie", cookieFor(admin));
    const seenByVoters = toNames(details.body.electionData);
    expect(toNames(overviews.body[0].ballot)).toEqual(seenByVoters);
    return seenByVoters;
  };

  beforeEach(async () => {
    process.env.ACCESS_TOKEN_SECRET = "access-secret";
    await sequelize.sync({ force: true });
    admin = await createUser("boss", "admin");
    manager = await createUser("manager", "free");
    own = await createElection("Student Union");
    other = await createElection("Youth Club");
    await UserOrganization.create({
      user_id: manager.user_id,
      organization_id: own.organization_id,
      role: "election-manager",
    });
  });

  afterAll(async () => {
    process.env.ACCESS_TOKEN_SECRET = ACCESS_TOKEN_SECRET;
    await sequelize.close();
  });

  it("shows voters the order that managers and admins save", async () => {
    const usual = ["President", "General Secretary", "Treasurer"];
    expect(await getPositions(own)).toEqual(usual);

    const { election_id: electionId } = own;
    const saved = await saveOrder(manager, { electionId, positions: ORDER });
    expect(saved.status).toBe(200);
    expect(await getPositions(own)).toEqual(ORDER);
    expect(await getPositions(other)).toEqual(usual);

    const positions = [...ORDER].reverse();
    await saveOrder(admin, { electionId, positions });
    expect(await getPositions(own)).toEqual(positions);
  });

  it("lets managers order only their own elections", async () => {
    const { election_id: electionId } = other;
    const res = await saveOrder(manager, { electionId, positions: ORDER });
    expect(res.status).toBe(403);
    expect((await other.reload()).position_order).toBeFalsy();
  });

  it("keeps the order while people are voting", async () => {
    const { election_id: electionId } = own;
    await Timer.create({
      election_id: electionId,
      startDate: new Date(Date.now() - HOUR),
      endDate: new Date(Date.now() + HOUR),
    });
    const res = await saveOrder(manager, { electionId, positions: ORDER });
    expect(res.status).toBe(403);
    expect((await own.reload()).position_order).toBeFalsy();
  });

  it("refuses requests without an election or a list of names", async () => {
    const { election_id: electionId } = own;
    expect((await saveOrder(admin, { positions: ORDER })).status).toBe(400);
    for (const positions of [undefined, "President", [1], [" "]]) {
      const res = await saveOrder(admin, { electionId, positions });
      expect(res.status).toBe(400);
    }
    const missing = await saveOrder(admin, {
      electionId: "00000000-0000-4000-8000-000000000000",
      positions: ORDER,
    });
    expect(missing.status).toBe(404);
  });
});
