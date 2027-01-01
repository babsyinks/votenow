"use strict";

import { nanoid } from "nanoid";
import slugify from "slugify";

import electionHooks from "../../hooks/electionHooks";
import type { Election, ElectionAttributes } from "../../models/election";
import logger from "../../utils/logger";

jest.mock("slugify");
jest.mock("nanoid");
jest.mock("../../utils/logger");

describe("electionHooks", () => {
  const mockedSlugify = jest.mocked(slugify);
  const mockedNanoId = jest.mocked(nanoid);
  let baseElectionConf: ElectionAttributes;

  beforeEach(() => {
    jest.clearAllMocks();
    baseElectionConf = {
      name: "My Test Election",
      election_id: "eId",
      organization_id: "oId",
      mode: "live",
      show_live_results: true,
      allow_vote_cancelling: false,
      vote_countdown_seconds: 5,
      sign_in_method: "email",
      key_channels: ["email", "sms"],
    };
    process.env.CLIENT_URL = "http://client.test";
  });

  describe("beforeCreate", () => {
    test("generates slug and short_link when not provided", async () => {
      const election: ElectionAttributes = baseElectionConf;

      mockedSlugify.mockReturnValue("my-test-election");
      mockedNanoId.mockReturnValue("abcd1234");

      await electionHooks.beforeCreate(election);

      expect(mockedSlugify).toHaveBeenCalledWith("My Test Election", {
        lower: true,
        strict: true,
      });
      expect(mockedNanoId).toHaveBeenCalledWith(8);

      expect(election.slug).toBe("my-test-election");
      expect(election.short_link).toBe("http://client.test/abcd1234");
    });

    test("does not overwrite slug and short_link if already provided", async () => {
      const election: ElectionAttributes = {
        ...baseElectionConf,
        slug: "custom-slug",
        short_link: "http://custom.link/xyz",
      };

      await electionHooks.beforeCreate(election);

      expect(mockedSlugify).not.toHaveBeenCalled();
      expect(mockedNanoId).not.toHaveBeenCalled();

      expect(election.slug).toBe("custom-slug");
      expect(election.short_link).toBe("http://custom.link/xyz");
    });
  });

  describe("beforeUpdate", () => {
    const update = async (changedField: string) => {
      const election = {
        ...baseElectionConf,
        slug: "old-name",
        short_link: "http://client.test/abcd1234",
        changed: (field: string) => field === changedField,
      } as unknown as Election;
      mockedSlugify.mockReturnValue("my-test-election");
      await electionHooks.beforeUpdate(election);
      return election;
    };

    test("matches the slug to a new name but keeps the short_link", async () => {
      expect(await update("name")).toMatchObject({
        slug: "my-test-election",
        short_link: "http://client.test/abcd1234",
      });
    });

    test("keeps the slug when something else changed", async () => {
      expect((await update("mode")).slug).toBe("old-name");
    });
  });

  describe("afterCreate", () => {
    test("logs election slug and short_link", async () => {
      const election = {
        ...baseElectionConf,
        slug: "my-slug",
        short_link: "http://client.test/short",
      };

      await electionHooks.afterCreate(election);

      expect(logger.info).toHaveBeenCalledWith(
        "Election created: my-slug, short link: http://client.test/short",
      );
    });
  });
});
