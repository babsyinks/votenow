"use strict";
import { QueryInterface } from "sequelize";

module.exports = {
  async up(
    queryInterface: QueryInterface,
    Sequelize: typeof import("sequelize"),
  ) {
    await queryInterface.addColumn("elections", "position_order", {
      type: Sequelize.JSON,
      allowNull: true,
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.removeColumn("elections", "position_order");
  },
};
