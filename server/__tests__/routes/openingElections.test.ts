import request from "supertest";

import {
  Election,
  Organization,
  User,
  UserOrganization,
  sequelize,
} from "../../models";
import { electionVotersService } from "../../services";
import {
  addContestant,
  app,
  schedule,
  sendAs,
  setUpKeyElection,
} from "../fixtures/keyElection";

/** Uses real tokens and models, so it covers everything that someone gets to see. */
describe("opening an election", () => {
  const environment = { ...process.env };
  let admin: User;
  let manager: User;
  let voter: User;
  let stranger: User;
  let election: Election;

  /** Asks for what the voting page and the results page show. */
  const ask = (user: User) =>
    sendAs(user, "get", `/election/details?electionId=${election.election_id}`);

  const allow = ({ email }: User) =>
    electionVotersService.addVoters(election.election_id, [email]);

  beforeEach(async () => {
    ({ admin, manager, stranger, election } = await setUpKeyElection());
    await election.update({ sign_in_method: "email" });
    voter = await User.create({
      username: "ada",
      email: "Ada@Example.com",
      password: "secret",
      firstname: "Ada",
      lastname: "Obi",
    });
    await addContestant(election, "Chidi");
    await schedule(election, -1, 1);
  });

  afterAll(async () => {
    process.env = environment;
    await sequelize.close();
  });

  it("shows the contestants to the people on the voter list, and to nobody else", async () => {
    await allow(voter);
    const allowed = await ask(voter);
    expect(allowed.status).toBe(200);
    expect(JSON.stringify(allowed.body)).toContain("Chidi");

    const refused = await ask(stranger);
    expect(refused.status).toBe(403);
    expect(refused.body.error).toEqual({
      message: "Your email is not on this election's voter list",
      code: "NOT_A_VOTER",
    });
    expect(JSON.stringify(refused.body)).not.toContain("Chidi");
  });

  it.each([
    ["before voting opens", [1, 2]],
    ["after voting has closed", [-2, -1]],
  ])("refuses strangers %s too", async (_when, hours) => {
    await allow(voter);
    await schedule(election, hours[0], hours[1]);
    expect((await ask(voter)).status).toBe(200);
    const refused = await ask(stranger);
    expect(refused.status).toBe(403);
    expect(refused.body.electionData).toBeUndefined();
  });

  it("lets everyone with an account in while there is no voter list", async () => {
    expect((await ask(stranger)).status).toBe(200);
  });

  it("lets admins and the election's own managers check it", async () => {
    await allow(voter);
    expect((await ask(admin)).status).toBe(200);
    expect((await ask(manager)).status).toBe(200);

    // Managing another organization isn't enough, and neither is belonging to this one.
    const where = { user_id: manager.user_id };
    const other = await Organization.create({ name: "Youth Club" });
    await UserOrganization.update(
      { organization_id: other.organization_id },
      { where },
    );
    expect((await ask(manager)).status).toBe(403);
    await UserOrganization.update(
      { organization_id: election.organization_id, role: "user" },
      { where },
    );
    expect((await ask(manager)).status).toBe(403);
  });

  it("doesn't take a missing session for a missing permission", async () => {
    await allow(voter);
    const { status, body } = await request(app).get(
      `/election/details?electionId=${election.election_id}`,
    );
    expect(status).toBe(401);
    expect(JSON.stringify(body)).not.toContain("NOT_A_VOTER");
  });
});
