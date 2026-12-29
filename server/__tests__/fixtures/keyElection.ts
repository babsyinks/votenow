import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";

import { errorHandler } from "../../middleware/errorHandler";
import {
  Contestants,
  Election,
  KeyVoter,
  Organization,
  Timer,
  User,
  UserOrganization,
  sequelize,
} from "../../models";
import routes from "../../routes";
import { generateAccessToken } from "../../utils/tokenGenerators";

export const HOUR = 3600000;

/** Every route, as the real server has them, but without its database connection and port. */
export const app = express();
app.set("trust proxy", 1);
app.use(cookieParser());
app.use(routes);
app.use(errorHandler);

const createUser = (username: string, plan: "free" | "admin" = "free") =>
  User.create({
    username,
    email: `${username}@example.com`,
    password: "secret",
    firstname: username,
    lastname: "Obi",
    plan,
  });

/** An organization with a manager, and an election where voters need a Voter ID and Key. */
export const setUpKeyElection = async () => {
  process.env.ACCESS_TOKEN_SECRET = "access-secret";
  process.env.VOTER_KEY_SECRET = "key-secret";
  await sequelize.sync({ force: true });
  const admin = await createUser("boss", "admin");
  const manager = await createUser("manager");
  const stranger = await createUser("stranger");
  const organization = await Organization.create({ name: "Student Union" });
  await UserOrganization.create({
    user_id: manager.user_id,
    organization_id: organization.organization_id,
    role: "election-manager",
  });
  const election = await Election.create({
    organization_id: organization.organization_id,
    name: "Executive Election",
    sign_in_method: "voter_key",
  });
  return { admin, manager, stranger, organization, election };
};

/** Opens and closes an election the given number of hours from now. */
export const schedule = async (
  { election_id }: Election,
  opens: number,
  closes: number,
) => {
  await Timer.destroy({ where: { election_id } });
  await Timer.create({
    election_id,
    startDate: new Date(Date.now() + opens * HOUR),
    endDate: new Date(Date.now() + closes * HOUR),
  });
};

export const addContestant = (
  { election_id }: Election,
  firstname: string,
  position = "President",
) =>
  Contestants.create({
    election_id,
    firstname,
    surname: "Eze",
    position,
    manifesto: "",
    picture: "",
  });

let codeCount = 0;

/** Adds a voter to an election's list. */
export const addKeyVoter = (
  { election_id }: Election,
  details: Partial<Pick<KeyVoter, "name" | "phone" | "email">> = {},
) =>
  KeyVoter.create({
    election_id,
    voter_code: String(10000000 + ++codeCount),
    name: null,
    phone: null,
    email: null,
    ...details,
  });

/** Sends a request as a user with an account. */
export const sendAs = (
  user: User,
  method: "get" | "post" | "patch" | "delete",
  path: string,
  body?: object,
) =>
  request(app)
    [method](path)
    .set("Cookie", `access_token=${generateAccessToken(user)}`)
    .send(body);
