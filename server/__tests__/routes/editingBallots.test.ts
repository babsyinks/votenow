import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";

import { errorHandler } from "../../middleware/errorHandler";
import { cloudinary } from "../../middleware/uploadMedia";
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
import electionRoutes from "../../routes/electionRoutes";
import { electionService } from "../../services";
import { generateAccessToken } from "../../utils/tokenGenerators";

// Reads the form like the real upload does, but only pretends to save the picture.
jest.mock("../../middleware/uploadMedia", () => ({
  upload: jest.requireActual("multer")({
    storage: {
      _handleFile: (
        _req: unknown,
        file: Express.Multer.File,
        done: (error: null, info: { path: string }) => void,
      ) => {
        file.stream.resume();
        file.stream.on("end", () => done(null, { path: "new.png" }));
      },
    },
  }),
  cloudinary: { api: { delete_resources: jest.fn() } },
}));

const HOUR = 3600000;
const deleteResources = cloudinary.api.delete_resources as jest.Mock;
const ADA_PICTURE =
  "https://res.cloudinary.com/demo/image/upload/v1/uploads/ada.png";
/** When voting opens and closes, in hours from now. */
const SCHEDULES = {
  upcoming: [1, 2],
  live: [-1, 1],
  concluded: [-2, -1],
} as const;

describe("editing an election's positions and contestants", () => {
  const app = express();
  app.use(cookieParser());
  app.use("/election", electionRoutes);
  app.use(errorHandler);

  const { ACCESS_TOKEN_SECRET } = process.env;
  let manager: User;
  let own: Election;
  let other: Election;
  let ada: Contestants;
  let ben: Contestants;
  let stranger: Contestants;

  const createElection = async (name: string) => {
    const { organization_id } = await Organization.create({ name });
    return Election.create({ organization_id, name });
  };

  const addContestant = (
    { election_id }: Election,
    firstname: string,
    position: string,
  ) =>
    Contestants.create({
      election_id,
      firstname,
      surname: "Obi",
      position,
      manifesto: "Better meals",
      picture: "old.png",
    });

  const schedule = (status: keyof typeof SCHEDULES) => {
    const [startDate, endDate] = SCHEDULES[status].map(
      (hours) => new Date(Date.now() + hours * HOUR),
    );
    return Timer.create({ election_id: own.election_id, startDate, endDate });
  };

  const voteFor = ({ election_id, contestant_id, position }: Contestants) =>
    Votes.create({
      election_id,
      contestant_id,
      position,
      user_id: manager.user_id,
    });

  const send = (
    method: "patch" | "delete" | "put",
    path: string,
    election: Election = own,
  ) =>
    request(app)
      [method](`/election${path}?electionId=${election.election_id}`)
      .set("Cookie", `access_token=${generateAccessToken(manager)}`);

  const rename = (position: string, name?: string) =>
    send("patch", "/positions").send({ position, name });

  const deletePosition = (position?: string) =>
    send("delete", "/positions").send({ position });

  const editContestant = (
    { contestant_id }: Contestants,
    changes: Record<string, string> = {},
    election?: Election,
  ) =>
    send("patch", `/contestants/${contestant_id}`, election).field({
      firstName: "Adaeze",
      surname: "Eze",
      post: "President",
      manifesto: "<p>Open <strong>budgets</strong></p>",
      profile: "<h3>Education</h3><p>BSc in Economics</p>",
      ...changes,
    });

  const deleteContestant = (
    { contestant_id }: Contestants,
    election?: Election,
  ) => send("delete", `/contestants/${contestant_id}`, election);

  /** The election as the dashboards see it. */
  const getOverview = async () =>
    (await electionService.getElectionsByOrganization(own.organization_id))[0];

  beforeEach(async () => {
    process.env.ACCESS_TOKEN_SECRET = "access-secret";
    await sequelize.sync({ force: true });
    deleteResources.mockReset().mockResolvedValue({});
    manager = await User.create({
      username: "manager",
      email: "manager@example.com",
      password: "secret",
      firstname: "Ada",
      lastname: "Obi",
    });
    own = await createElection("own");
    other = await createElection("other");
    await UserOrganization.create({
      user_id: manager.user_id,
      organization_id: own.organization_id,
      role: "election-manager",
    });
    ada = await addContestant(own, "Ada", "President");
    ben = await addContestant(own, "Ben", "president");
    stranger = await addContestant(other, "Chi", "President");
    await own.update({ position_order: ["Treasurer", "President"] });
  });

  afterAll(async () => {
    process.env.ACCESS_TOKEN_SECRET = ACCESS_TOKEN_SECRET;
    await sequelize.close();
  });

  it("lists positions without contestants too, and only once each", async () => {
    const { positions, ballot } = await getOverview();
    expect(positions).toEqual(["Treasurer", "President"]);
    expect(ballot.map(({ position }) => position)).toEqual(["President"]);
  });

  it("renames a position in place, for its contestants and their votes", async () => {
    await voteFor(ada);
    await voteFor(stranger);

    expect((await rename("President", " Chair ")).status).toBe(200);

    const { positions, ballot } = await getOverview();
    expect(positions).toEqual(["Treasurer", "Chair"]);
    expect(ballot[0].contestants.map(({ position }) => position)).toEqual([
      "Chair",
      "Chair",
    ]);
    const votes = await Votes.findAll();
    expect(
      votes.find(({ contestant_id }) => contestant_id === ada.contestant_id),
    ).toHaveProperty("position", "Chair");
    expect((await stranger.reload()).position).toBe("President");
    expect(
      votes.find(({ election_id }) => election_id === other.election_id),
    ).toHaveProperty("position", "President");
  });

  it("refuses names that are empty or taken, and unknown positions", async () => {
    expect((await rename("President", "treasurer")).status).toBe(409);
    expect((await rename("President", " ")).status).toBe(400);
    expect((await rename("President")).status).toBe(400);
    expect((await rename("Librarian", "Chair")).status).toBe(404);
    expect((await getOverview()).positions).toEqual(["Treasurer", "President"]);

    expect((await rename("President", "PRESIDENT")).status).toBe(200);
    expect((await getOverview()).positions).toEqual(["Treasurer", "PRESIDENT"]);
  });

  it("deletes a position only once it has no contestants", async () => {
    const refused = await deletePosition("President");
    expect(refused.status).toBe(409);
    expect(refused.body.error.message).toBe(
      "Remove all contestants for President before deleting this position",
    );

    await deleteContestant(ada);
    await deleteContestant(ben);
    expect((await getOverview()).positions).toEqual(["Treasurer", "President"]);
    expect((await deletePosition("President")).status).toBe(200);
    expect((await getOverview()).positions).toEqual(["Treasurer"]);
    expect((await deletePosition()).status).toBe(400);
  });

  it("edits a contestant, and keeps the picture unless there is a new one", async () => {
    await ada.update({ picture: ADA_PICTURE });
    expect((await editContestant(ada)).status).toBe(200);
    expect(await ada.reload()).toMatchObject({
      firstname: "Adaeze",
      surname: "Eze",
      position: "President",
      manifesto: "<p>Open <strong>budgets</strong></p>",
      profile: "<h3>Education</h3><p>BSc in Economics</p>",
      picture: ADA_PICTURE,
      election_id: own.election_id,
    });
    expect(deleteResources).not.toHaveBeenCalled();

    await editContestant(ada, { manifesto: "", profile: "<p></p>" }).attach(
      "picture",
      Buffer.from("face"),
      "face.png",
    );
    expect(await ada.reload()).toMatchObject({
      manifesto: "",
      profile: "",
      picture: "new.png",
    });
    expect(deleteResources.mock.calls).toEqual([
      [["uploads/ada"], { invalidate: true }],
    ]);
  });

  it("keeps the old picture when the edit is refused", async () => {
    await ada.update({ picture: ADA_PICTURE });
    await voteFor(ada);

    const res = await editContestant(ada, { post: "Treasurer" }).attach(
      "picture",
      Buffer.from("face"),
      "face.png",
    );

    expect(res.status).toBe(409);
    expect((await ada.reload()).picture).toBe(ADA_PICTURE);
    expect(deleteResources).not.toHaveBeenCalled();
  });

  it("refuses to leave a contestant without a name or position", async () => {
    for (const field of ["firstName", "surname", "post"]) {
      expect((await editContestant(ada, { [field]: " " })).status).toBe(400);
    }
    expect((await ada.reload()).firstname).toBe("Ada");
  });

  it("keeps a position on the list when its last contestant moves or is deleted", async () => {
    await own.update({ position_order: null });
    await deleteContestant(ben);
    await editContestant(ada, { post: "Treasurer" });
    const { positions, ballot } = await getOverview();
    expect(positions).toEqual(["President", "Treasurer"]);
    expect(ballot.map(({ position }) => position)).toEqual(["Treasurer"]);
  });

  it("deletes a contestant with their votes, and nobody else", async () => {
    await voteFor(ada);
    await voteFor(stranger);
    await ada.update({ picture: ADA_PICTURE });
    expect((await deleteContestant(ada)).status).toBe(200);
    expect(deleteResources.mock.calls).toEqual([
      [["uploads/ada"], { invalidate: true }],
    ]);

    const left = await Contestants.findAll({ order: ["firstname"] });
    expect(left.map(({ firstname }) => firstname)).toEqual(["Ben", "Chi"]);
    expect(
      (await Votes.findAll()).map(({ contestant_id }) => contestant_id),
    ).toEqual([stranger.contestant_id]);
    expect((await deleteContestant(ada)).status).toBe(404);
  });

  it("keeps contestants in their position once people have voted for them", async () => {
    await voteFor(ada);
    expect((await editContestant(ada, { post: "Treasurer" })).status).toBe(409);
    expect((await editContestant(ada)).status).toBe(200);
    expect(await ada.reload()).toMatchObject({
      firstname: "Adaeze",
      position: "President",
    });
  });

  it("allows changes until voting opens", async () => {
    await schedule("upcoming");
    expect((await editContestant(ada)).status).toBe(200);
    expect((await rename("President", "Chair")).status).toBe(200);
    expect((await deleteContestant(ada)).status).toBe(200);
  });

  it.each(["live", "concluded"] as const)(
    "refuses to change contestants or their position in a %s election",
    async (status) => {
      await schedule(status);
      expect((await editContestant(ada)).status).toBe(403);
      expect((await deleteContestant(ada)).status).toBe(403);
      expect((await rename("President", "Chair")).status).toBe(403);
      const { positions, ballot } = await getOverview();
      expect(positions).toEqual(["Treasurer", "President"]);
      expect(ballot[0].contestants).toHaveLength(2);
      expect((await ada.reload()).firstname).toBe("Ada");
    },
  );

  it("doesn't delete positions while people are voting", async () => {
    await schedule("live");
    expect((await deletePosition("Treasurer")).status).toBe(403);
  });

  it("never touches another organization's election", async () => {
    expect((await editContestant(stranger, {}, other)).status).toBe(403);
    expect((await deleteContestant(stranger, other)).status).toBe(403);
    // Naming their own election doesn't let them reach a contestant in another one.
    expect((await editContestant(stranger)).status).toBe(404);
    expect((await deleteContestant(stranger)).status).toBe(404);
    expect(await stranger.reload()).toMatchObject({ firstname: "Chi" });
  });
});
