import { getOAuthCallbackUrl } from "../../helpers/getOAuthCallbackUrl";

describe("getOAuthCallbackUrl", () => {
  const { NODE_ENV, CLIENT_URL } = process.env;

  beforeEach(() => {
    process.env.CLIENT_URL = "https://vote.example.com";
  });

  afterEach(() => {
    process.env.NODE_ENV = NODE_ENV;
    if (CLIENT_URL === undefined) delete process.env.CLIENT_URL;
    else process.env.CLIENT_URL = CLIENT_URL;
  });

  it("uses the site's address in production", () => {
    process.env.NODE_ENV = "production";
    expect(getOAuthCallbackUrl("google")).toBe(
      "https://vote.example.com/api/v1/oauth/google/callback",
    );
  });

  it("depends on the request elsewhere", () => {
    process.env.NODE_ENV = "development";
    expect(getOAuthCallbackUrl("github")).toBe("/api/v1/oauth/github/callback");
  });
});
