import request from "supertest";

import sendEmail from "../../helpers/sendEmail";
import {
  Election,
  KeyVoter,
  Organization,
  User,
  sequelize,
} from "../../models";
import { keySendingService } from "../../services";
import {
  addKeyVoter,
  app,
  sendAs,
  setUpKeyElection,
} from "../fixtures/keyElection";

jest.mock("../../helpers/sendEmail", () => jest.fn());

jest.mock("../../config/smsProvider", () => ({
  ...jest.requireActual("../../config/smsProvider"),
  SMS_INTERVAL: 0,
}));

const PATH = "/election/key-voters";
const PHONE = "+2348031234567";
const KEY_PATTERN = /[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}/;

const sendEmailMock = sendEmail as jest.MockedFunction<typeof sendEmail>;

/** Uses real tokens and models. Only the email and SMS providers are replaced. */
describe("sending keys", () => {
  const environment = { ...process.env };
  const fetchMock = jest.fn();
  const originalFetch = global.fetch;
  let admin: User;
  let manager: User;
  let organization: Organization;
  let election: Election;
  let electionId: string;

  const answerSms = (status: number, body: object) =>
    fetchMock.mockImplementation(async () => ({
      ok: status < 400,
      status,
      json: async () => body,
    }));

  /** Asks to send keys, and waits until the queue is empty. */
  const send = async (body: object) => {
    const res = await sendAs(manager, "post", `${PATH}/send`, {
      electionId,
      group: "all",
      ...body,
    });
    await keySendingService.processQueue();
    return res;
  };

  const getStatuses = async () => {
    const path = `${PATH}?electionId=${electionId}`;
    const { body } = await sendAs(manager, "get", path);
    return Object.fromEntries(
      body.voters.map(({ name, status }: { name: string; status: string }) => [
        name,
        status,
      ]),
    );
  };

  const getCredits = async () => (await organization.reload()).sms_credits;

  const getTexts = (): { to: string; body: string }[] =>
    fetchMock.mock.calls.map(([, { body }]) => JSON.parse(body));

  const findKey = (text: string) => text.match(KEY_PATTERN)?.[0];

  beforeEach(async () => {
    ({ admin, manager, organization, election } = await setUpKeyElection());
    electionId = election.election_id;
    await organization.update({ sms_credits: 5 });
    process.env.BULKSMSNIGERIA_API_TOKEN = "token";
    process.env.BULKSMSNIGERIA_SENDER_ID = "VoteNow";
    process.env.MESSAGE_REPORT_SECRET = "report-secret";
    global.fetch = fetchMock;
    answerSms(200, { data: { message_id: "sms-1" } });
    sendEmailMock.mockReset().mockResolvedValue("<email-1>");
    fetchMock.mockClear();
  });

  afterAll(async () => {
    process.env = environment;
    global.fetch = originalFetch;
    await sequelize.close();
  });

  it("sends the same key by email and SMS, without showing it to the manager", async () => {
    const voter = await addKeyVoter(election, {
      name: "Ada",
      phone: PHONE,
      email: "ada@example.com",
    });
    const res = await send({ channels: ["email", "sms"] });
    expect(res.body).toEqual({ queuedCount: 1, unreachableCount: 0 });

    const [{ toEmail, htmlContent }] = sendEmailMock.mock.calls[0];
    const [text] = getTexts();
    const key = findKey(text.body) as string;
    expect(toEmail).toBe("ada@example.com");
    expect(text.to).toBe("2348031234567");
    expect(key).toBeDefined();
    expect(htmlContent).toContain(key);
    for (const sent of [htmlContent, text.body]) {
      expect(sent).toContain(voter.voter_code);
    }

    expect(await getStatuses()).toEqual({ Ada: "sent" });
    expect(await getCredits()).toBe(4);
    const path = `${PATH}/history?electionId=${electionId}`;
    const history = await sendAs(manager, "get", path);
    expect(history.body.history[0].description).toBe(
      `sent a new key to Ada (${PHONE}, ada@example.com) by Email and SMS`,
    );
    const answers = JSON.stringify([res.body, history.body]);
    expect(answers).not.toContain(key);
    expect(answers).not.toContain(voter.voter_code);

    const saved = await voter.reload();
    expect(JSON.stringify(saved)).not.toContain(key.replace("-", ""));
  });

  it("saves credits by only texting voters without an email", async () => {
    await addKeyVoter(election, {
      name: "Ada",
      phone: PHONE,
      email: "ada@example.com",
    });
    await addKeyVoter(election, { name: "Ben", phone: "+2348031234568" });
    await addKeyVoter(election, { name: "Chi", phone: "+442079460958" });
    const res = await send({
      channels: ["email", "sms"],
      onlyTextWithoutEmail: true,
    });
    expect(res.body).toEqual({ queuedCount: 2, unreachableCount: 1 });
    expect(sendEmailMock).toHaveBeenCalledTimes(1);
    expect(getTexts().map(({ to }) => to)).toEqual(["2348031234568"]);
    expect(await getStatuses()).toEqual({
      Ada: "sent",
      Ben: "sent",
      Chi: "unsent",
    });
  });

  it("only sends to the chosen group or voter", async () => {
    const ada = await addKeyVoter(election, { name: "Ada", email: "a@b.com" });
    await send({ channels: ["email"], group: "unsent" });
    await addKeyVoter(election, { name: "Ben", email: "b@b.com" });
    await send({ channels: ["email"], group: "unsent" });
    await send({
      channels: ["email"],
      group: undefined,
      keyVoterId: ada.key_voter_id,
    });
    expect(sendEmailMock.mock.calls.map(([{ toEmail }]) => toEmail)).toEqual([
      "a@b.com",
      "b@b.com",
      "a@b.com",
    ]);
  });

  it("says who a message could not be sent to, so they can be tried again", async () => {
    await addKeyVoter(election, { name: "Ada", email: "ada@example.com" });
    await addKeyVoter(election, { name: "Ben", email: "ben@example.com" });
    sendEmailMock.mockImplementation(async ({ toEmail }) =>
      toEmail.startsWith("ada") ? null : "<email-2>",
    );
    await send({ channels: ["email"] });
    expect(await getStatuses()).toEqual({ Ada: "failed", Ben: "sent" });

    sendEmailMock.mockClear().mockResolvedValue("<email-3>");
    await send({ channels: ["email"], group: "failed" });
    expect(sendEmailMock).toHaveBeenCalledTimes(1);
    expect(await getStatuses()).toEqual({ Ada: "sent", Ben: "sent" });
  });

  it("sends voters a fresh key if the server stopped before they got theirs", async () => {
    const ada = await addKeyVoter(election, { email: "ada@example.com" });
    await ada.update({ email_status: "queued", key_hash: "from before" });
    await keySendingService.processQueue();
    expect(sendEmailMock).toHaveBeenCalledTimes(1);
    expect(await ada.reload()).toMatchObject({
      email_status: "sent",
      key_hash: expect.not.stringMatching("from before"),
    });
  });

  it("refuses without a way to send, or one that is turned off", async () => {
    await addKeyVoter(election, { email: "ada@example.com" });
    expect((await send({ channels: ["file"] })).status).toBe(400);
    expect((await send({})).status).toBe(400);

    await election.update({ key_channels: ["sms"] });
    const res = await send({ channels: ["email"] });
    expect(res.status).toBe(403);
    expect(res.body.error.message).toContain("Email is turned off");
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  describe("SMS credits", () => {
    const addTextable = async (count: number) => {
      for (let i = 0; i < count; i++) {
        await addKeyVoter(election, { phone: `+23480312345${10 + i}` });
      }
    };

    const addCredits = (user: User, amount: unknown) =>
      sendAs(
        user,
        "post",
        `/admin/organizations/${organization.organization_id}/sms-credits`,
        { amount },
      );

    it("refuses before sending anything if there are too few", async () => {
      await addTextable(6);
      const res = await send({ channels: ["sms"] });
      expect(res.status).toBe(409);
      expect(res.body.error.message).toContain("6 SMS credits, but only 5");
      expect(fetchMock).not.toHaveBeenCalled();
      expect(await getCredits()).toBe(5);
    });

    it("gives a credit back if the provider refuses a text", async () => {
      await addTextable(1);
      answerSms(422, { error: { message: "Bad number" } });
      await send({ channels: ["sms"] });
      expect(await getCredits()).toBe(5);
      expect(Object.values(await getStatuses())).toEqual(["failed"]);
    });

    it("never goes below zero, even if credits are taken away while sending", async () => {
      await addTextable(3);
      fetchMock.mockImplementationOnce(async () => {
        await organization.update({ sms_credits: 1 });
        return { ok: true, status: 200, json: async () => ({ data: {} }) };
      });
      await send({ channels: ["sms"] });
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(await getCredits()).toBe(0);
    });

    it("refuses texts when the provider is not set up", async () => {
      await addTextable(1);
      delete process.env.BULKSMSNIGERIA_API_TOKEN;
      expect((await send({ channels: ["sms"] })).status).toBe(503);
    });

    it("lets only admins add credits, or take back too many", async () => {
      expect((await addCredits(manager, 100)).status).toBe(403);
      expect((await addCredits(admin, 100)).body).toEqual({ smsCredits: 105 });
      expect((await addCredits(admin, -5)).body).toEqual({ smsCredits: 100 });
      expect((await addCredits(admin, -101)).status).toBe(409);
      for (const amount of [0, 1.5, "10", null, 1e9]) {
        expect((await addCredits(admin, amount)).status).toBe(400);
      }
      expect(await getCredits()).toBe(100);
    });
  });

  describe("handing keys over", () => {
    const download = (body: object = { group: "unsent" }) =>
      sendAs(manager, "post", `${PATH}/file`, { electionId, ...body });

    const share = ({ key_voter_id: keyVoterId }: KeyVoter) =>
      sendAs(manager, "post", `${PATH}/whatsapp`, { electionId, keyVoterId });

    it("refuses both ways until an admin allows them", async () => {
      const ada = await addKeyVoter(election, { name: "Ada", phone: PHONE });
      for (const res of [await download(), await share(ada)]) {
        expect(res.status).toBe(403);
        expect(res.body.error.message).toContain("Contact VoteNow");
      }
      expect((await ada.reload()).key_hash).toBeNull();
    });

    it("gives the codes for a file, and leaves out voters who have a key", async () => {
      await election.update({ key_channels: ["file"] });
      const ada = await addKeyVoter(election, { name: "Ada" });
      const ben = await addKeyVoter(election, { name: "Ben", phone: PHONE });
      await ben.update({ key_issued_at: new Date(), key_hash: "earlier" });

      const { body } = await download();
      expect(body.keys).toEqual([
        {
          name: "Ada",
          phone: null,
          email: null,
          voterId: ada.voter_code,
          key: expect.stringMatching(/^\w{4}-\w{4}$/),
          link: expect.stringContaining(`#${ada.voter_code}-`),
          message: expect.stringContaining("Executive Election"),
        },
      ]);
      expect(await getStatuses()).toEqual({
        Ada: "handedOver",
        Ben: "handedOver",
      });
      expect((await ben.reload()).key_hash).toBe("earlier");
      expect((await download()).status).toBe(409);
      expect((await download({ group: "all" })).body.keys).toHaveLength(2);
    });

    it("gives one voter's codes for WhatsApp", async () => {
      await election.update({ key_channels: ["whatsapp"] });
      const ada = await addKeyVoter(election, { name: "Ada", phone: PHONE });
      const { body } = await share(ada);
      expect(body.phone).toBe(PHONE);
      expect(body.message).toContain(ada.voter_code);
      expect(body.message).toMatch(KEY_PATTERN);
    });
  });

  describe("delivery reports", () => {
    const report = (path: string, body: object, secret = "report-secret") =>
      request(app)
        .post(`/message-reports/${path}`)
        .set("Authorization", `Bearer ${secret}`)
        .send(body);

    const reportEmail = (event: string) =>
      report("email", { event, "message-id": "<email-1>" });

    it("notes whether an email arrived", async () => {
      await addKeyVoter(election, { name: "Ada", email: "ada@example.com" });
      await send({ channels: ["email"] });
      await reportEmail("opened");
      expect(await getStatuses()).toEqual({ Ada: "sent" });
      await reportEmail("hard_bounce");
      expect(await getStatuses()).toEqual({ Ada: "failed" });
      await reportEmail("delivered");
      expect(await getStatuses()).toEqual({ Ada: "delivered" });
      await reportEmail("soft_bounce");
      expect(await getStatuses()).toEqual({ Ada: "delivered" });
    });

    it("notes whether a text arrived", async () => {
      await addKeyVoter(election, { name: "Ada", phone: PHONE });
      await send({ channels: ["sms"] });
      const res = await request(app)
        .post("/message-reports/sms?secret=report-secret")
        .send({ message_id: "sms-1", delivery_status: "DELIVRD" });
      expect(res.status).toBe(200);
      expect(await getStatuses()).toEqual({ Ada: "delivered" });
    });

    it("ignores reports without the secret", async () => {
      await addKeyVoter(election, { name: "Ada", email: "ada@example.com" });
      await send({ channels: ["email"] });
      const body = { event: "hard_bounce", "message-id": "<email-1>" };
      expect((await report("email", body, "guess")).status).toBe(403);
      delete process.env.MESSAGE_REPORT_SECRET;
      expect((await report("email", body, "undefined")).status).toBe(403);
      expect(await getStatuses()).toEqual({ Ada: "sent" });
    });
  });
});
