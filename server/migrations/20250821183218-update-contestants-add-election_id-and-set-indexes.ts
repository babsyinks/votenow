"use strict";
import { QueryInterface } from "sequelize";
type SequelizeType = typeof import("sequelize");

const hasIndex = (indexes: object, name: string) =>
  Object.values(indexes).some(
    (index) =>
      typeof index === "object" &&
      index !== null &&
      "name" in index &&
      index.name === name,
  );

module.exports = {
  async up(queryInterface: QueryInterface, Sequelize: SequelizeType) {
    const columns = await queryInterface.describeTable("contestants");
    if (!columns.election_id) {
      await queryInterface.addColumn("contestants", "election_id", {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "elections",
          key: "election_id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      });
    }

    const indexes = await queryInterface.showIndex("contestants");
    if (!hasIndex(indexes, "idx_contestants_election_id")) {
      await queryInterface.addIndex("contestants", ["election_id"], {
        name: "idx_contestants_election_id",
      });
    }
    if (!hasIndex(indexes, "idx_contestants_position")) {
      await queryInterface.addIndex("contestants", ["position"], {
        name: "idx_contestants_position",
      });
    }
  },

  async down(queryInterface: QueryInterface) {
    const indexes = await queryInterface.showIndex("contestants");
    if (hasIndex(indexes, "idx_contestants_election_id")) {
      await queryInterface.removeIndex(
        "contestants",
        "idx_contestants_election_id",
      );
    }
    if (hasIndex(indexes, "idx_contestants_position")) {
      await queryInterface.removeIndex(
        "contestants",
        "idx_contestants_position",
      );
    }

    const columns = await queryInterface.describeTable("contestants");
    if (columns.election_id) {
      await queryInterface.removeColumn("contestants", "election_id");
    }
  },
};
