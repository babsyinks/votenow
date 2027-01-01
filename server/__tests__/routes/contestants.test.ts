import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";

import { errorHandler } from "../../middleware/errorHandler";
import {
  Contestants,
  Election,
  Organization,
  User,
  UserOrganization,
  sequelize,
} from "../../models";
import electionRoutes from "../../routes/electionRoutes";
import { generateAccessToken } from "../../utils/tokenGenerators";

// Reads the form like the real upload does, but without sending the picture anywhere.
jest.mock("../../middleware/uploadMedia", () => ({
  upload: jest.requireActual("multer")(),
}));

/**
 * Uses real tokens and models, so it covers the whole way from the form to the saved contestant.
 */
describe("adding contestants", () => {
  const app = express();
  app.use(cookieParser());
  app.use("/election", electionRoutes);
  app.use(errorHandler);

  const { ACCESS_TOKEN_SECRET } = process.env;
  let manager: User;
  let ownElectionId: string;
  let otherElectionId: string;

  const createElection = async (name: string) => {
    const { organization_id } = await Organization.create({ name });
    return Election.create({ organization_id, name });
  };

  /** Names one election in the URL, which is checked, and one in the form. */
  const addContestant = (urlElectionId: string, formElectionId: string) =>
    request(app)
      .post(`/election/contestants?electionId=${urlElectionId}`)
      .set("Cookie", `access_token=${generateAccessToken(manager)}`)
      .field({
        firstName: "Ada",
        surname: "Obi",
        post: "President",
        manifesto: "Better meals",
        election_id: formElectionId,
      });

  const getElectionIds = async () =>
    (await Contestants.findAll()).map(({ election_id }) => election_id);

  beforeEach(async () => {
    process.env.ACCESS_TOKEN_SECRET = "access-secret";
    await sequelize.sync({ force: true });
    manager = await User.create({
      username: "manager",
      email: "manager@example.com",
      password: "secret",
      firstname: "Ada",
      lastname: "Obi",
    });
    const election = await createElection("own");
    ownElectionId = election.election_id;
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

  it("adds a contestant to an election the user manages", async () => {
    const res = await addContestant(ownElectionId, ownElectionId);

    expect(res.status).toBe(201);
    expect(await getElectionIds()).toEqual([ownElectionId]);
  });

  it("never adds a contestant to another organization's election", async () => {
    await addContestant(ownElectionId, otherElectionId);
    expect(await getElectionIds()).not.toContain(otherElectionId);

    expect((await addContestant(otherElectionId, ownElectionId)).status).toBe(
      403,
    );
  });
});
