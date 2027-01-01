import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";

import { errorHandler } from "../../middleware/errorHandler";
import {
  Election,
  ElectionVoter,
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

/** Uses real tokens and models, so it covers the whole way from the request to the saved list. */
describe("election voters", () => {
  const app = express();
  app.use(cookieParser());
  app.use("/election", electionRoutes);
  app.use(errorHandler);

  const { ACCESS_TOKEN_SECRET } = process.env;
  let manager: User;
  let electionId: string;
  let otherElectionId: string;

  const send = (
    method: "get" | "post" | "delete",
    path = "/election/voters",
    user = manager,
  ) =>
    request(app)
      [method](path)
      .set("Cookie", `access_token=${generateAccessToken(user)}`);

  const save = (emails: unknown, user = manager) =>
    send("post", undefined, user).send({ electionId, emails });

  const upload = (name: string, contents: string, id = electionId) =>
    send("post", `/election/voters/import?electionId=${id}`)
      .field("electionId", electionId)
      .attach("file", Buffer.from(contents), name);

  const getSavedEmails = async () =>
    (await ElectionVoter.findAll({ order: ["email"] })).map((v) => v.email);

  const createUser = (username: string, plan: "free" | "admin" = "free") =>
    User.create({
      username,
      email: `${username}@example.com`,
      password: "secret",
      firstname: username,
      lastname: "Obi",
      plan,
    });

  const createElection = async (name: string) => {
    const { organization_id } = await Organization.create({ name });
    return Election.create({ organization_id, name });
  };

  beforeEach(async () => {
    process.env.ACCESS_TOKEN_SECRET = "access-secret";
    await sequelize.sync({ force: true });
    manager = await createUser("manager");
    const election = await createElection("exec");
    electionId = election.election_id;
    otherElectionId = (await createElection("other")).election_id;
    await UserOrganization.create({
      user_id: manager.user_id,
      organization_id: election.organization_id,
      role: "election-manager",
    });
  });

  afterAll(async () => {
    process.env.ACCESS_TOKEN_SECRET = ACCESS_TOKEN_SECRET;
    await sequelize.close();
  });

  it("saves each person once, whatever the letter case", async () => {
    const first = await save([
      "ada@example.com",
      " Ada@Example.com ",
      "ben@example.com",
    ]);
    expect(first.body).toEqual({ addedCount: 2, voterCount: 2 });

    const second = await save(["BEN@example.com", "chi@example.com"]);
    expect(second.body).toEqual({ addedCount: 1, voterCount: 3 });
    expect(await getSavedEmails()).toEqual([
      "ada@example.com",
      "ben@example.com",
      "chi@example.com",
    ]);
  });

  it.each([
    [["ada@example.com", "ada"], '"ada" is not an email address'],
    [[], "At least one voter email is required"],
    ["ada@example.com", "At least one voter email is required"],
    [[{ email: "ada@example.com" }], "At least one voter email is required"],
  ])("saves nobody when sent %j", async (emails, message) => {
    const res = await save(emails);

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe(message);
    expect(await getSavedEmails()).toEqual([]);
  });

  it("lists the saved voters and lets the manager take one off", async () => {
    await save(["ben@example.com", "ada@example.com"]);
    const list = () => send("get", `/election/voters?electionId=${electionId}`);
    expect((await list()).body.emails).toEqual([
      "ada@example.com",
      "ben@example.com",
    ]);

    await send("delete").send({ electionId, email: "Ada@example.com" });
    expect((await list()).body.emails).toEqual(["ben@example.com"]);
  });

  describe("removing the last voter", () => {
    const remove = (email: string) =>
      send("delete").send({ electionId, email });

    const schedule = (opens: number, closes: number) =>
      Timer.create({
        election_id: electionId,
        startDate: new Date(Date.now() + opens * HOUR),
        endDate: new Date(Date.now() + closes * HOUR),
      });

    it("is refused while voting is open, as anyone could vote then", async () => {
      await schedule(-1, 1);
      await save(["ada@example.com", "ben@example.com"]);
      expect((await remove("ben@example.com")).status).toBe(200);

      const res = await remove("ada@example.com");
      expect(res.status).toBe(409);
      expect(res.body.error.message).toMatch(
        /^The last voter can't be removed/,
      );
      expect((await remove("stranger@example.com")).status).toBe(200);
      expect(await getSavedEmails()).toEqual(["ada@example.com"]);

      await save(["chi@example.com"]);
      expect((await remove("ada@example.com")).status).toBe(200);
      expect(await getSavedEmails()).toEqual(["chi@example.com"]);
    });

    it.each([
      ["before voting opens", [1, 2]],
      ["after voting has closed", [-2, -1]],
      ["without voting dates", null],
    ])("is allowed %s", async (_when, dates) => {
      if (dates) await schedule(dates[0], dates[1]);
      await save(["ada@example.com"]);
      expect((await remove("ada@example.com")).status).toBe(200);
      expect(await getSavedEmails()).toEqual([]);
    });
  });

  it("saves the voters in an uploaded file", async () => {
    await save(["ada@example.com"]);
    const res = await upload(
      "voters.csv",
      "Name,Email\nAda,ada@example.com\nBen,ben@example.com\nChi,",
    );

    expect(res.body).toEqual({ addedCount: 1, voterCount: 2, skippedCount: 1 });
    expect(await getSavedEmails()).toEqual([
      "ada@example.com",
      "ben@example.com",
    ]);
  });

  it("explains when an uploaded file has no emails", async () => {
    const res = await upload("voters.csv", "Name\nAda");

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe(
      "No email addresses were found in this file",
    );
  });

  it("refuses people who don't manage the election", async () => {
    const stranger = await createUser("stranger");

    expect((await save(["ada@example.com"], stranger)).status).toBe(403);
    expect((await upload("v.csv", "a@b.com", otherElectionId)).status).toBe(
      403,
    );
    expect(await getSavedEmails()).toEqual([]);
  });

  it("acts on the election that was checked, whichever others the request names", async () => {
    await ElectionVoter.create({
      election_id: otherElectionId,
      email: "secret@example.com",
    });
    const res = await send(
      "get",
      `/election/voters?electionId=${otherElectionId}`,
    ).send({ election_id: electionId });

    expect(res.body.emails).toEqual([]);
  });

  it("asks admins for an election too", async () => {
    const admin = await createUser("boss", "admin");

    expect((await save(["ada@example.com"], admin)).status).toBe(200);
    const res = await send("get", "/election/voters", admin);
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe("An election is required");
  });
});
