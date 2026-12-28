import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";

import { errorHandler } from "../../middleware/errorHandler";
import { cloudinary } from "../../middleware/uploadMedia";
import { MAX_PICTURE_SIZE } from "../../middleware/uploadProfilePicture";
import { User, sequelize } from "../../models";
import dashboardRoutes from "../../routes/dashboardRoutes";
import profileRoutes from "../../routes/profileRoutes";
import { generateAccessToken } from "../../utils/tokenGenerators";

jest.mock("../../middleware/uploadMedia", () => ({
  cloudinary: { uploader: { upload_stream: jest.fn() } },
}));
jest.mock("../../utils/logger", () => ({
  __esModule: true,
  default: { error: jest.fn() },
}));

type UploadDone = (error?: object, saved?: { secure_url: string }) => void;

const NEW_PICTURE = "https://res.cloudinary.com/demo/ada.webp";
const uploadStream = cloudinary.uploader.upload_stream as jest.Mock;

describe("profileRoutes", () => {
  const app = express();
  app.use(cookieParser());
  app.use("/dashboard", dashboardRoutes);
  app.use("/profile", profileRoutes);
  app.use(errorHandler);

  const { ACCESS_TOKEN_SECRET } = process.env;
  const names = { firstname: "Adaeze", lastname: "Eze" };
  let ada: User;
  let uploaded: Buffer | undefined;

  const createUser = (username: string) =>
    User.create({
      username,
      email: `${username}@example.com`,
      password: "secret",
      firstname: "Ada",
      lastname: "Obi",
      picture: "old.webp",
    });

  const cookie = () => `access_token=${generateAccessToken(ada)}`;

  const save = (fields: Record<string, string> = names) =>
    request(app).patch("/profile").set("Cookie", cookie()).field(fields);

  const saveWithPicture = (size: number, contentType = "image/jpeg") =>
    save().attach("picture", Buffer.alloc(size, 1), {
      filename: "ada.jpg",
      contentType,
    });

  /** Makes Cloudinary answer uploads with the given arguments. */
  const answerUploads = (...answer: Parameters<UploadDone>) =>
    uploadStream.mockImplementation((_options: object, done: UploadDone) => ({
      end: (picture: Buffer) => {
        uploaded = picture;
        done(...answer);
      },
    }));

  beforeEach(async () => {
    jest.clearAllMocks();
    uploaded = undefined;
    answerUploads(undefined, { secure_url: NEW_PICTURE });
    process.env.ACCESS_TOKEN_SECRET = "access-secret";
    await sequelize.sync({ force: true });
    ada = await createUser("ada");
  });

  afterAll(async () => {
    process.env.ACCESS_TOKEN_SECRET = ACCESS_TOKEN_SECRET;
    await sequelize.close();
  });

  it("changes only the signed-in user's name, and keeps their picture", async () => {
    const ben = await createUser("ben");

    const res = await save({
      firstname: " Adaeze ",
      lastname: "Eze",
      user_id: ben.user_id,
      email: "new@example.com",
      plan: "admin",
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      user: {
        ...names,
        username: "ada",
        email: "ada@example.com",
        role: "user",
        picture: "old.webp",
      },
    });
    expect(await ada.reload()).toMatchObject({
      ...names,
      email: "ada@example.com",
      plan: "free",
    });
    expect((await ben.reload()).firstname).toBe("Ada");
    expect(uploadStream).not.toHaveBeenCalled();
  });

  it("saves a picture of up to 500 KB and shows it on the dashboard", async () => {
    const res = await saveWithPicture(MAX_PICTURE_SIZE);

    expect(res.status).toBe(200);
    expect(res.body.user.picture).toBe(NEW_PICTURE);
    expect(uploaded).toHaveLength(500 * 1024);
    expect(uploadStream).toHaveBeenCalledWith(
      expect.objectContaining({ public_id: ada.user_id }),
      expect.any(Function),
    );

    for (const path of ["/dashboard", "/dashboard/management-access"]) {
      const { body } = await request(app).get(path).set("Cookie", cookie());
      expect(body.user).toMatchObject({ ...names, picture: NEW_PICTURE });
    }
  });

  it.each([
    ["heavier than 500 KB", MAX_PICTURE_SIZE + 1, "image/jpeg"],
    ["of another type", 10, "image/svg+xml"],
  ])("refuses a file %s, and changes nothing", async (_reason, size, type) => {
    expect((await saveWithPicture(size, type)).status).toBe(400);
    expect(uploadStream).not.toHaveBeenCalled();
    expect(await ada.reload()).toMatchObject({
      firstname: "Ada",
      picture: "old.webp",
    });
  });

  it.each([
    [400, 400, "This file isn't a picture we can open"],
    [401, 502, "Could not save your picture. Try again later"],
  ])(
    "changes nothing when Cloudinary answers with %i",
    async (http_code, status, message) => {
      answerUploads({ http_code, message: "Invalid api_key 123" });

      const res = await saveWithPicture(10);

      expect(res.status).toBe(status);
      expect(res.body.error.message).toBe(message);
      expect(await ada.reload()).toMatchObject({
        firstname: "Ada",
        picture: "old.webp",
      });
    },
  );

  it("refuses a missing, empty or overlong name before saving the picture", async () => {
    const invalid = [
      { lastname: "Eze" },
      { firstname: "Ada", lastname: " " },
      { firstname: "A".repeat(101), lastname: "Eze" },
    ];
    for (const fields of invalid) {
      const res = await save(fields as Record<string, string>).attach(
        "picture",
        Buffer.from("face"),
        { filename: "ada.png", contentType: "image/png" },
      );
      expect(res.status).toBe(400);
    }
    expect(uploadStream).not.toHaveBeenCalled();
    expect((await ada.reload()).lastname).toBe("Obi");
  });

  it("is closed to people who aren't signed in", async () => {
    const res = await request(app).patch("/profile").field(names);
    expect(res.status).toBe(401);
  });
});
