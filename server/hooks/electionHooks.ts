import { nanoid } from "nanoid";
import slugify from "slugify";

import type { Election, ElectionAttributes } from "../models/election";
import logger from "../utils/logger";

const toSlug = (name: string): string =>
  slugify(name, { lower: true, strict: true });

const electionHooks = {
  async beforeCreate(election: ElectionAttributes): Promise<void> {
    if (!election.slug) {
      election.slug = toSlug(election.name);
    }

    if (!election.short_link) {
      election.short_link = `${process.env.CLIENT_URL}/${nanoid(8)}`;
    }
  },

  /** Frees the slug of the old name. The short link stays, because voters may already have it. */
  async beforeUpdate(election: Election): Promise<void> {
    if (election.changed("name")) election.slug = toSlug(election.name);
  },

  async afterCreate(election: ElectionAttributes): Promise<void> {
    logger.info(
      `Election created: ${election.slug}, short link: ${election.short_link}`,
    );
  },
};

export default electionHooks;
