"use strict";
import { QueryInterface } from "sequelize";
type SequelizeType = typeof import("sequelize");
module.exports = {
  async up(queryInterface: QueryInterface, Sequelize: SequelizeType) {
    await queryInterface.changeColumn("users", "user_id", {
      type: Sequelize.UUID,
      allowNull: false,
      defaultValue: Sequelize.UUIDV4,
    });

    await queryInterface.addConstraint("users", {
      fields: ["user_id"],
      type: "primary key",
      name: "users_pkey",
    });

    await queryInterface.addConstraint("user_organizations", {
      fields: ["user_id"],
      type: "foreign key",
      name: "user_organizations_user_id_fkey",
      references: { table: "users", field: "user_id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.removeConstraint(
      "user_organizations",
      "user_organizations_user_id_fkey",
    );
    await queryInterface.removeConstraint("users", "users_pkey");
  },
};
