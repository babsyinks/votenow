"use strict";

import { QueryInterface } from "sequelize";

module.exports = {
  async up(
    queryInterface: QueryInterface,
    Sequelize: typeof import("sequelize"),
  ) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        "election_voters",
        {
          election_id: {
            type: Sequelize.UUID,
            allowNull: false,
            primaryKey: true,
            references: { model: "elections", key: "election_id" },
            onUpdate: "CASCADE",
            onDelete: "CASCADE",
          },
          email: {
            type: Sequelize.STRING,
            allowNull: false,
            primaryKey: true,
          },
          createdAt: { type: Sequelize.DATE, allowNull: false },
          updatedAt: { type: Sequelize.DATE, allowNull: false },
        },
        { transaction },
      );
      await queryInterface.addIndex("election_voters", ["email"], {
        name: "idx_election_voters_email",
        transaction,
      });
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.dropTable("election_voters");
  },
};
