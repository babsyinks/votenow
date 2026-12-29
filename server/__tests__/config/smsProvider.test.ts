import {
  isSmsAvailable,
  readSmsReport,
  sendSms,
} from "../../config/smsProvider";
import logger from "../../utils/logger";

jest.mock("../../utils/logger", () => ({ error: jest.fn(), warn: jest.fn() }));

describe("smsProvider", () => {
  const environment = { ...process.env };
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();

  const answer = (status: number, body: unknown) =>
    fetchMock.mockResolvedValue({
      ok: status < 400,
      status,
      json: async () => {
        if (body === undefined) throw new SyntaxError("Not JSON");
        return body;
      },
    });

  const send = () => sendSms("+2348031234567", "Key K7PM-9QXT");

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = fetchMock;
    process.env = {
      ...environment,
      BULKSMSNIGERIA_API_TOKEN: "token",
      BULKSMSNIGERIA_SENDER_ID: "VoteNow",
      BULKSMSNIGERIA_BASE_URL: "",
      CLIENT_URL: "https://votenow.ng",
      MESSAGE_REPORT_SECRET: "a&b",
    };
  });

  afterAll(() => {
    process.env = environment;
    global.fetch = originalFetch;
  });

  it("sends a text through the route that reaches Do Not Disturb numbers", async () => {
    answer(200, { data: { message_id: "sms-1" } });
    expect(await send()).toEqual({ messageId: "sms-1", isCharged: true });

    const [url, { headers, body }] = fetchMock.mock.calls[0];
    expect(url).toBe("https://www.bulksmsnigeria.com/api/v2/sms");
    expect(headers.Authorization).toBe("Bearer token");
    expect(JSON.parse(body)).toEqual({
      from: "VoteNow",
      to: "2348031234567",
      body: "Key K7PM-9QXT",
      gateway: "corporate",
      callback_url:
        "https://votenow.ng/api/v1/message-reports/sms?secret=a%26b",
    });
  });

  it("asks for no reports while the app runs on a private address", async () => {
    process.env.CLIENT_URL = "http://localhost:3000";
    process.env.BULKSMSNIGERIA_BASE_URL = "https://sandbox.example/v2";
    answer(200, { data: { id: "sms-2" } });
    expect(await send()).toEqual({ messageId: "sms-2", isCharged: true });
    const [url, { body }] = fetchMock.mock.calls[0];
    expect(url).toBe("https://sandbox.example/v2/sms");
    expect(JSON.parse(body)).not.toHaveProperty("callback_url");
  });

  it.each([
    ["was refused", 422, { error: { message: "Low balance" } }, false],
    ["met an error at the provider", 502, undefined, true],
  ])(
    "tells whether a text that %s was paid for",
    async (_, status, body, isCharged) => {
      answer(status, body);
      expect(await send()).toEqual({ messageId: null, isCharged });
    },
  );

  it("assumes that a text without an answer was paid for, and never logs keys", async () => {
    fetchMock.mockRejectedValue(new Error("Timed out"));
    expect(await send()).toEqual({ messageId: null, isCharged: true });
    const { calls } = (logger.error as jest.Mock).mock;
    expect(calls).toHaveLength(1);
    expect(String(calls)).not.toContain("K7PM");
  });

  it("is available only with an API token and a sender name", () => {
    expect(isSmsAvailable()).toBe(true);
    process.env.BULKSMSNIGERIA_SENDER_ID = "";
    expect(isSmsAvailable()).toBe(false);
  });

  it("reads delivery reports, and ignores anything else", () => {
    const report = (delivery_status: string) =>
      readSmsReport({ message_id: "sms-1", delivery_status });
    expect(report("DELIVRD")).toEqual({
      messageId: "sms-1",
      isDelivered: true,
    });
    expect(report("UNDELIV")).toEqual({
      messageId: "sms-1",
      isDelivered: false,
    });
    [undefined, null, "text", {}, { message_id: 5 }].forEach((body) =>
      expect(readSmsReport(body)).toBeNull(),
    );
  });
});
