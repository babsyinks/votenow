"use strict";
import { QueryInterface } from "sequelize";
type SequelizeType = typeof import("sequelize");
module.exports = {
  async up(queryInterface: QueryInterface, Sequelize: SequelizeType) {
    await queryInterface.addColumn("users", "isAdmin", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });

    // No earlier migration creates role, so only older databases have it.
    const columns = await queryInterface.describeTable("users");
    if (columns.role) {
      await queryInterface.sequelize.query(`
        UPDATE users
        SET "isAdmin" = CASE
          WHEN role = 'admin' THEN true
          ELSE false
        END
      `);

      await queryInterface.removeColumn("users", "role");
      await queryInterface.sequelize.query(
        "DROP TYPE IF EXISTS enum_users_role;",
      );
    }

    await queryInterface.addIndex("users", ["username"], {
      unique: true,
      name: "users_username_unique",
    });

    await queryInterface.addIndex("users", ["email"], {
      unique: true,
      name: "users_email_unique",
    });
  },

  async down(queryInterface: QueryInterface, Sequelize: SequelizeType) {
    await queryInterface.removeIndex("users", "users_username_unique");
    await queryInterface.removeIndex("users", "users_email_unique");

    await queryInterface.addColumn("users", "role", {
      type: Sequelize.ENUM("user", "admin"),
      allowNull: false,
      defaultValue: "user",
    });

    await queryInterface.sequelize.query(`
      UPDATE users
      SET role = CASE
        WHEN "isAdmin" = true THEN 'admin'::enum_users_role
        ELSE 'user'::enum_users_role
      END
    `);

    await queryInterface.removeColumn("users", "isAdmin");
  },
};
