import cookieParser from "cookie-parser";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";

import { errorHandler } from "../../middleware/errorHandler";
import { Organization, User, UserOrganization, sequelize } from "../../models";
import organizationRoutes from "../../routes/organizationRoutes";
import { organizationService } from "../../services";

const SECRET = "test-secret";

describe("organizationRoutes", () => {
  const app = express();
  app.use(cookieParser());
  app.use(organizationRoutes);
  app.use(errorHandler);

  const originalSecret = process.env.ACCESS_TOKEN_SECRET;
  let organization: Organization;
  let user: User;
  let updateOrganization: jest.SpyInstance;

  const joinAs = (org: Organization, role: "user" | "election-manager") =>
    UserOrganization.create({
      user_id: user.user_id,
      organization_id: org.organization_id,
      role,
    });

  const authCookie = () =>
    `access_token=${jwt.sign({ user: { user_id: user.user_id } }, SECRET)}`;

  const rename = () =>
    request(app)
      .patch(`/organization/${organization.organization_id}`)
      .set("Cookie", authCookie())
      .send({ name: "Renamed" });

  const create = () =>
    request(app).post("/").set("Cookie", authCookie()).send({ name: "New" });

  beforeEach(async () => {
    process.env.ACCESS_TOKEN_SECRET = SECRET;
    await sequelize.sync({ force: true });
    organization = await Organization.create({ name: "Student Union" });
    user = await User.create({
      username: "ada",
      email: "ada@example.com",
      password: "secret",
      firstname: "Ada",
      lastname: "Obi",
    });
    updateOrganization = jest
      .spyOn(organizationService, "updateOrganization")
      .mockResolvedValue(organization);
  });

  afterEach(() => jest.restoreAllMocks());

  afterAll(async () => {
    process.env.ACCESS_TOKEN_SECRET = originalSecret;
    await sequelize.close();
  });

  it("rejects creating an organization without signing in", async () => {
    const res = await request(app)
      .post("/")
      .send({ name: "Org", userId: "u1", role: "election-manager" });

    expect(res.status).toBe(401);
    expect(await Organization.count()).toBe(1);
  });

  it.each(["basic", "standard", "premium", "ultimate", "admin"] as const)(
    "lets a user on the %s plan create an organization and manage it",
    async (plan) => {
      await user.update({ plan });

      const res = await create();

      expect(res.status).toBe(201);
      const membership = await UserOrganization.findOne({
        where: { organization_id: res.body.organization_id },
      });
      expect(membership).toMatchObject({
        user_id: user.user_id,
        role: "election-manager",
      });
    },
  );

  it("stops free users from creating one, even if they manage another", async () => {
    await joinAs(organization, "election-manager");

    expect((await create()).status).toBe(403);
    expect(await Organization.count()).toBe(1);
  });

  it.each([
    ["get", "/search?name=a"],
    ["post", "/admin"],
  ] as const)("keeps %s %s for admins", async (method, path) => {
    await user.update({ plan: "ultimate" });
    await joinAs(organization, "election-manager");

    const res = await request(app)[method](path).set("Cookie", authCookie());

    expect(res.status).toBe(403);
  });

  it("explains when an organization's name is taken", async () => {
    await user.update({ plan: "admin" });
    const name = organization.name;
    updateOrganization.mockRestore();
    const other = await Organization.create({ name: "Other" });
    const send = (method: "post" | "patch", path: string, body: object) =>
      request(app)[method](path).set("Cookie", authCookie()).send(body);

    const responses = [
      await send("post", "/", { name }),
      await send("post", "/admin", { name, managerEmail: user.email }),
      await send("patch", `/organization/${other.organization_id}`, { name }),
    ];

    responses.forEach(({ status, body }) => {
      expect(status).toBe(409);
      expect(body.error.message).toBe(
        "An organization with this name already exists",
      );
    });
  });

  it("explains when the manager's email is unknown", async () => {
    await user.update({ plan: "admin" });

    const res = await request(app)
      .post("/admin")
      .set("Cookie", authCookie())
      .send({ name: "New", managerEmail: "nobody@example.com" });

    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe(
      "No user found with that manager email",
    );
  });

  it("lets an organization's manager edit it", async () => {
    await joinAs(organization, "election-manager");

    expect((await rename()).status).toBe(200);
    expect(updateOrganization).toHaveBeenCalled();
  });

  it("stops an ordinary member from editing it", async () => {
    await joinAs(organization, "user");

    expect((await rename()).status).toBe(403);
    expect(updateOrganization).not.toHaveBeenCalled();
  });

  it("stops another organization's manager from editing it", async () => {
    const other = await Organization.create({ name: "Other" });
    await joinAs(other, "election-manager");

    expect((await rename()).status).toBe(403);
    expect(updateOrganization).not.toHaveBeenCalled();
  });
});
