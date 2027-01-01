import cookieParser from "cookie-parser";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";

import type { Plan } from "../../config/plans";
import { errorHandler } from "../../middleware/errorHandler";
import { Organization, User, UserOrganization, sequelize } from "../../models";
import userManagementRoutes from "../../routes/userManagementRoutes";

const SECRET = "test-secret";
const UNKNOWN_ID = "00000000-0000-4000-8000-000000000000";

describe("userManagementRoutes", () => {
  const app = express();
  app.use(cookieParser());
  app.use("/users", userManagementRoutes);
  app.use(errorHandler);

  const originalSecret = process.env.ACCESS_TOKEN_SECRET;
  let admin: User;
  let ada: User;
  let union: Organization;

  const createUser = (username: string, plan: Plan) =>
    User.create({
      username,
      email: `${username}@Example.com`,
      password: "secret",
      firstname: username,
      lastname: "Obi",
      plan,
    });

  const send = (
    method: "get" | "patch" | "put",
    path: string,
    body?: object,
    user = admin,
  ) =>
    request(app)
      [method](`/users${path}`)
      .set(
        "Cookie",
        `access_token=${jwt.sign({ user: { user_id: user.user_id } }, SECRET)}`,
      )
      .send(body);

  const setRole = (role: string, organizationId = union.organization_id) =>
    send("put", `/${ada.user_id}/organizations/${organizationId}`, { role });

  beforeEach(async () => {
    process.env.ACCESS_TOKEN_SECRET = SECRET;
    await sequelize.sync({ force: true });
    admin = await createUser("root", "admin");
    ada = await createUser("ada", "free");
    union = await Organization.create({ name: "Student Union" });
  });

  afterAll(async () => {
    process.env.ACCESS_TOKEN_SECRET = originalSecret;
    await sequelize.close();
  });

  it("finds users by part of their email, with their organizations", async () => {
    const club = await Organization.create({ name: "Chess Club" });
    await setRole("election-manager");
    await setRole("user", club.organization_id);

    const res = await send("get", "/search?email=ADA@");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      {
        userId: ada.user_id,
        username: "ada",
        firstname: "ada",
        lastname: "Obi",
        email: "ada@Example.com",
        plan: "free",
        organizations: [
          {
            organizationId: club.organization_id,
            name: "Chess Club",
            role: "user",
          },
          {
            organizationId: union.organization_id,
            name: "Student Union",
            role: "election-manager",
          },
        ],
      },
    ]);
  });

  it("returns no users for an empty search", async () => {
    expect((await send("get", "/search?email=%20")).body).toEqual([]);
  });

  it("adds a user to an organization, then promotes and demotes them", async () => {
    for (const role of ["user", "election-manager", "user"]) {
      const res = await setRole(role);

      expect(res.status).toBe(200);
      expect(res.body.organizations).toEqual([
        { organizationId: union.organization_id, name: "Student Union", role },
      ]);
    }
    expect(await UserOrganization.count()).toBe(1);
  });

  it("rejects an unknown role, organization or user", async () => {
    expect((await setRole("admin")).status).toBe(400);
    expect((await setRole("user", UNKNOWN_ID)).status).toBe(404);
    const path = `/${UNKNOWN_ID}/organizations/${union.organization_id}`;
    expect((await send("put", path, { role: "user" })).status).toBe(404);
    expect(await UserOrganization.count()).toBe(0);
  });

  it("changes a user's plan", async () => {
    const res = await send("patch", `/${ada.user_id}/plan`, {
      plan: "premium",
    });

    expect(res.status).toBe(200);
    expect(res.body.plan).toBe("premium");
    expect((await ada.reload()).plan).toBe("premium");
  });

  it("can't make someone an admin or change an admin's plan", async () => {
    const promote = await send("patch", `/${ada.user_id}/plan`, {
      plan: "admin",
    });
    const demote = await send("patch", `/${admin.user_id}/plan`, {
      plan: "free",
    });

    expect([promote.status, demote.status]).toEqual([400, 403]);
    expect((await ada.reload()).plan).toBe("free");
    expect((await admin.reload()).plan).toBe("admin");
  });

  it("is closed to everyone but admins, including paid election managers", async () => {
    await setRole("election-manager");
    await ada.update({ plan: "ultimate" });
    const { user_id } = ada;

    const responses = [
      await send("get", "/search?email=ada", undefined, ada),
      await send("patch", `/${user_id}/plan`, { plan: "basic" }, ada),
      await send(
        "put",
        `/${user_id}/organizations/${union.organization_id}`,
        { role: "user" },
        ada,
      ),
    ];

    expect(responses.map(({ status }) => status)).toEqual([403, 403, 403]);
  });
});
