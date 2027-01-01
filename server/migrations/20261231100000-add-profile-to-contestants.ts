"use strict";
import { QueryInterface } from "sequelize";

module.exports = {
  async up(
    queryInterface: QueryInterface,
    Sequelize: typeof import("sequelize"),
  ) {
    await queryInterface.addColumn("contestants", "profile", {
      type: Sequelize.TEXT,
      allowNull: false,
      defaultValue: "",
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.removeColumn("contestants", "profile");
  },
};
