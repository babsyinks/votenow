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
import electionRoutes from "../../routes/electionRoutes";
import organizationManagementRoutes from "../../routes/organizationManagementRoutes";
import organizationRoutes from "../../routes/organizationRoutes";
import { generateAccessToken } from "../../utils/tokenGenerators";

jest.mock("../../middleware/uploadMedia", () => ({
  upload: { single: () => jest.fn() },
  cloudinary: { api: { delete_resources: jest.fn() } },
}));

const HOUR = 3600000;
const PICTURES = "https://res.cloudinary.com/demo/image/upload/v1/uploads";
const deleteResources = cloudinary.api.delete_resources as jest.Mock;

describe("renaming and deleting organizations and elections", () => {
  const app = express();
  app.use(cookieParser());
  app.use("/admin/organizations", organizationManagementRoutes);
  app.use("/election", electionRoutes);
  app.use("/organization", organizationRoutes);
  app.use(errorHandler);

  const { ACCESS_TOKEN_SECRET } = process.env;
  let admin: User;
  let manager: User;
  let union: Organization;
  let club: Organization;

  const createUser = (username: string, plan: "free" | "admin") =>
    User.create({
      username,
      email: `${username}@example.com`,
      password: "secret",
      firstname: username,
      lastname: "Obi",
      plan,
    });

  /** Adds an open election with a contestant, a listed voter and a vote. */
  const addElection = async (
    { organization_id }: Organization,
    name: string,
  ) => {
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
      picture: `${PICTURES}/${name}.png`,
    });
    await ElectionVoter.create({ election_id, email: manager.email });
    await Votes.create({
      election_id,
      contestant_id,
      user_id: manager.user_id,
      position: "President",
    });
    return election;
  };

  const send = (
    method: "get" | "patch" | "delete",
    path: string,
    user: User,
    body?: object,
  ) =>
    request(app)
      [method](path)
      .set("Cookie", `access_token=${generateAccessToken(user)}`)
      .send(body);

  const urlOf = ({ organization_id }: Organization) =>
    `/organization/organization/${organization_id}`;

  beforeEach(async () => {
    process.env.ACCESS_TOKEN_SECRET = "access-secret";
    await sequelize.sync({ force: true });
    deleteResources.mockReset().mockResolvedValue({});
    admin = await createUser("boss", "admin");
    manager = await createUser("manager", "free");
    union = await Organization.create({ name: "Student Union" });
    club = await Organization.create({ name: "Youth Club" });
    for (const { organization_id } of [union, club]) {
      await UserOrganization.create({
        user_id: manager.user_id,
        organization_id,
        role:
          organization_id === union.organization_id
            ? "election-manager"
            : "user",
      });
    }
  });

  afterAll(async () => {
    process.env.ACCESS_TOKEN_SECRET = ACCESS_TOKEN_SECRET;
    await sequelize.close();
  });

  it("lists every organization for admins, or those matching a name", async () => {
    await addElection(union, "Executive");
    const { election_id } = await addElection(union, "Captain");
    await Timer.destroy({ where: { election_id } });

    const all = await send("get", "/admin/organizations", admin);
    expect(all.body).toEqual({
      total: 2,
      organizations: [
        {
          organizationId: union.organization_id,
          name: "Student Union",
          electionCount: 2,
          hasLiveElection: true,
          smsCredits: 0,
        },
        {
          organizationId: club.organization_id,
          name: "Youth Club",
          electionCount: 0,
          hasLiveElection: false,
          smsCredits: 0,
        },
      ],
    });

    const found = await send("get", "/admin/organizations?name=%20CLUB", admin);
    expect(found.body).toMatchObject({
      total: 1,
      organizations: [{ name: "Youth Club" }],
    });
    expect((await send("get", "/admin/organizations", manager)).status).toBe(
      403,
    );
  });

  it("deletes an organization with everything in it, but no user", async () => {
    await addElection(union, "Executive");
    await addElection(union, "Captain");
    const kept = await addElection(club, "Board");

    expect((await send("delete", urlOf(union), manager)).status).toBe(200);

    expect((await Organization.findAll()).map(({ name }) => name)).toEqual([
      "Youth Club",
    ]);
    for (const rows of [
      await Election.findAll(),
      await Contestants.findAll(),
      await Timer.findAll(),
      await ElectionVoter.findAll(),
      await Votes.findAll(),
    ]) {
      expect(rows.map(({ election_id }) => election_id)).toEqual([
        kept.election_id,
      ]);
    }
    expect(deleteResources).toHaveBeenCalledTimes(1);
    const [publicIds] = deleteResources.mock.calls[0] as [string[]];
    expect([...publicIds].sort()).toEqual([
      "uploads/Captain",
      "uploads/Executive",
    ]);
    const memberships = await UserOrganization.findAll();
    expect(memberships.map(({ organization_id }) => organization_id)).toEqual([
      club.organization_id,
    ]);
    expect(await User.count()).toBe(2);
    expect((await send("delete", urlOf(union), admin)).status).toBe(404);
  });

  it("lets managers rename and delete only what they manage", async () => {
    const { election_id: electionId } = await addElection(club, "Board");
    const name = "Taken over";

    expect((await send("delete", urlOf(club), manager)).status).toBe(403);
    expect((await send("patch", urlOf(club), manager, { name })).status).toBe(
      403,
    );
    expect(
      (await send("patch", "/election", manager, { electionId, name })).status,
    ).toBe(403);
    expect((await club.reload()).name).toBe("Youth Club");
    expect(await Election.count({ where: { name: "Board" } })).toBe(1);
  });

  it("renames an organization", async () => {
    const res = await send("patch", urlOf(union), manager, { name: " Guild " });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Guild");
    expect((await union.reload()).name).toBe("Guild");

    expect(
      (await send("patch", urlOf(union), manager, { name: " " })).status,
    ).toBe(400);
    expect((await union.reload()).name).toBe("Guild");
  });

  it("renames an election without changing its voting link", async () => {
    const election = await addElection(union, "Executive");
    const { election_id: electionId, short_link } = election;

    const res = await send("patch", "/election", manager, {
      electionId,
      name: " Council ",
    });
    expect(res.status).toBe(200);
    expect(await election.reload()).toMatchObject({
      name: "Council",
      slug: "council",
      short_link,
    });
    // The old name can be used again.
    await addElection(union, "Executive");
  });

  it("explains why an election can't be renamed", async () => {
    const { election_id: electionId } = await addElection(union, "Executive");
    await addElection(union, "Captain");
    const rename = (body: object) => send("patch", "/election", admin, body);

    const taken = await rename({ electionId, name: "Captain" });
    expect(taken.status).toBe(409);
    expect(taken.body.error.message).toBe(
      "Another election already uses this name",
    );
    expect((await rename({ electionId, name: "" })).status).toBe(400);
    expect((await rename({ name: "Council" })).status).toBe(400);
    expect(
      (
        await rename({
          electionId: "00000000-0000-4000-8000-000000000000",
          name: "Council",
        })
      ).status,
    ).toBe(404);
  });
});
