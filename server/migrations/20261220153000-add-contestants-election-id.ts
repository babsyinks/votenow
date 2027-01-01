"use strict";

import { QueryInterface } from "sequelize";

module.exports = {
  async up(
    queryInterface: QueryInterface,
    Sequelize: typeof import("sequelize"),
  ) {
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
      await queryInterface.addIndex("contestants", ["election_id"], {
        name: "idx_contestants_election_id",
      });
    }
  },

  async down(queryInterface: QueryInterface) {
    const columns = await queryInterface.describeTable("contestants");
    if (columns.election_id) {
      await queryInterface.removeIndex(
        "contestants",
        "idx_contestants_election_id",
      );
      await queryInterface.removeColumn("contestants", "election_id");
    }
  },
};
