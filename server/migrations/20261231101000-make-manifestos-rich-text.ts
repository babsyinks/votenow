"use strict";
import { QueryInterface, QueryTypes } from "sequelize";

/** Turns every line of a text into a paragraph of HTML. */
const toHtml = (text: string): string =>
  text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line) => {
      const escaped = line
        .trim()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      return `<p>${escaped}</p>`;
    })
    .join("");

/** Turns HTML back into text. Headings, colors and the like are lost. */
const toText = (html: string): string =>
  html
    .replace(/<br\s*\/?>|<\/(p|h3|h4|li)>/g, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();

const changeManifestos = (
  { sequelize }: QueryInterface,
  change: (manifesto: string) => string,
) =>
  sequelize.transaction(async (transaction) => {
    const contestants = await sequelize.query<{
      contestant_id: string;
      manifesto: string;
    }>(
      "SELECT contestant_id, manifesto FROM contestants WHERE manifesto <> ''",
      { type: QueryTypes.SELECT, transaction },
    );
    for (const { contestant_id, manifesto } of contestants) {
      await sequelize.query(
        "UPDATE contestants SET manifesto = :manifesto WHERE contestant_id = :contestant_id",
        {
          replacements: { contestant_id, manifesto: change(manifesto) },
          transaction,
        },
      );
    }
  });

module.exports = {
  async up(queryInterface: QueryInterface) {
    await changeManifestos(queryInterface, toHtml);
  },

  async down(queryInterface: QueryInterface) {
    await changeManifestos(queryInterface, toText);
  },
};
