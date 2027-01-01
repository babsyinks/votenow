"use strict";
import { QueryInterface } from "sequelize";

module.exports = {
  async up(
    queryInterface: QueryInterface,
    Sequelize: typeof import("sequelize"),
  ) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn(
        "elections",
        "allow_vote_cancelling",
        { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
        { transaction },
      );
      await queryInterface.addColumn(
        "elections",
        "vote_countdown_seconds",
        { type: Sequelize.INTEGER, allowNull: false, defaultValue: 5 },
        { transaction },
      );
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.removeColumn("elections", "vote_countdown_seconds", {
        transaction,
      });
      await queryInterface.removeColumn("elections", "allow_vote_cancelling", {
        transaction,
      });
    });
  },
};
