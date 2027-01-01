import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";

import { errorHandler } from "../../middleware/errorHandler";
import { cloudinary } from "../../middleware/uploadMedia";
import {
  Contestants,
  Election,
  ElectionVoter,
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
  cloudinary: { api: { delete_resources: jest.fn() } },
}));

const HOUR = 3600000;
const PICTURES = "https://res.cloudinary.com/demo/image/upload/v1/uploads";
const deleteResources = cloudinary.api.delete_resources as jest.Mock;

describe("finding and deleting elections", () => {
  const app = express();
  app.use(cookieParser());
  app.use("/election", electionRoutes);
  app.use("/admin/elections", electionManagementRoutes);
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

  /** Creates an open election with a contestant, a listed voter and a vote. */
  const createElection = async (organizationName: string, name: string) => {
    const { organization_id } = await Organization.create({
      name: organizationName,
    });
    const election = await Election.create({ organization_id, name });
    const { election_id } = election;
    await Timer.create({
      election_id,
      startDate: new Date(Date.now() - HOUR),
      endDate: new Date(Date.now() + HOUR),
    });
    const { contestant_id } = await Contestants.create({
      election_id,
      firstname: "Chidi",
      surname: "Eze",
      position: "President",
      manifesto: "",
      picture: `${PICTURES}/${encodeURIComponent(name)}.png`,
    });
    await ElectionVoter.create({ election_id, email: admin.email });
    await Votes.create({
      election_id,
      contestant_id,
      user_id: admin.user_id,
      position: "President",
    });
    return election;
  };

  const send = (method: "get" | "delete", path: string, user: User) =>
    request(app)
      [method](path)
      .set("Cookie", `access_token=${generateAccessToken(user)}`);

  const deleteOne = (user: User, body?: object) =>
    send("delete", "/election/delete", user).send(body);

  /** The public IDs of the pictures deleted from Cloudinary, for each request to it. */
  const getDeletedPictures = () =>
    deleteResources.mock.calls.map(([publicIds]: [string[]]) =>
      [...publicIds].sort(),
    );

  /** The names of the elections left, once everything else is known to match them. */
  const getRemaining = async () => {
    const elections = await Election.findAll({ order: ["name"] });
    const ids = elections.map(({ election_id }) => election_id).sort();
    for (const rows of [
      await Votes.findAll(),
      await Contestants.findAll(),
      await Timer.findAll(),
      await ElectionVoter.findAll(),
    ]) {
      expect(rows.map(({ election_id }) => election_id).sort()).toEqual(ids);
    }
    return elections.map(({ name }) => name);
  };

  beforeEach(async () => {
    process.env.ACCESS_TOKEN_SECRET = "access-secret";
    await sequelize.sync({ force: true });
    deleteResources.mockReset().mockResolvedValue({});
    admin = await createUser("boss", "admin");
    manager = await createUser("manager", "free");
    own = await createElection("Student Union", "Executive Election");
    other = await createElection("Youth Club", "Captain Election");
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

  it("lists every election for admins, or those matching a name", async () => {
    const all = await send("get", "/admin/elections", admin);
    expect(all.body).toEqual({
      total: 2,
      elections: [
        {
          electionId: other.election_id,
          name: "Captain Election",
          organizationName: "Youth Club",
          status: "active_election_live",
          showLiveResults: true,
          allowVoteCancelling: false,
          voteCountdownSeconds: 5,
          signInMethod: "email",
          keyChannels: ["email", "sms"],
        },
        expect.objectContaining({ name: "Executive Election" }),
      ],
    });

    const found = await send("get", "/admin/elections?name=%20EXEC", admin);
    expect(found.body).toEqual({
      total: 1,
      elections: [expect.objectContaining({ electionId: own.election_id })],
    });
  });

  it("deletes one election with everything in it, and no other", async () => {
    const res = await deleteOne(admin, { electionId: own.election_id });

    expect(res.status).toBe(200);
    expect(await getRemaining()).toEqual(["Captain Election"]);
    expect(getDeletedPictures()).toEqual([["uploads/Executive Election"]]);
    expect(
      (await deleteOne(admin, { electionId: own.election_id })).status,
    ).toBe(404);
  });

  it("keeps the pictures when the election can't be deleted", async () => {
    jest.spyOn(Election, "destroy").mockRejectedValueOnce(new Error("Offline"));

    const res = await deleteOne(admin, { electionId: own.election_id });

    expect(res.status).toBe(400);
    expect(await getRemaining()).toHaveLength(2);
    expect(deleteResources).not.toHaveBeenCalled();
  });

  it("deletes the election even if Cloudinary can't delete its pictures", async () => {
    deleteResources.mockRejectedValue({ error: { message: "Rate limited" } });

    const res = await deleteOne(admin, { electionId: own.election_id });

    expect(res.status).toBe(200);
    expect(await getRemaining()).toEqual(["Captain Election"]);
  });

  it("lets managers delete only their own elections", async () => {
    expect(
      (await deleteOne(manager, { electionId: other.election_id })).status,
    ).toBe(403);
    expect(await getRemaining()).toHaveLength(2);

    await deleteOne(manager, { electionId: own.election_id });
    expect(await getRemaining()).toEqual(["Captain Election"]);
  });

  it("deletes nothing when no election is named", async () => {
    const { organization_id } = own;

    expect((await deleteOne(admin)).status).toBe(400);
    expect(
      (await deleteOne(manager, { organizationId: organization_id })).status,
    ).toBe(400);
    expect(await getRemaining()).toHaveLength(2);
  });

  it("lets only admins list or delete all elections", async () => {
    for (const method of ["get", "delete"] as const) {
      const res = await send(method, "/admin/elections", manager);
      expect(res.status).toBe(403);
    }
    expect(await getRemaining()).toHaveLength(2);

    const res = await send("delete", "/admin/elections", admin);
    expect(res.body).toEqual({ deletedCount: 2 });
    expect(await getRemaining()).toEqual([]);
    expect(getDeletedPictures()).toEqual([
      ["uploads/Captain Election", "uploads/Executive Election"],
    ]);
    expect(await Organization.count()).toBe(2);
  });
});
