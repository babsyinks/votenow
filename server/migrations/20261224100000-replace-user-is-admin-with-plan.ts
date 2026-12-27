"use strict";

import { QueryInterface } from "sequelize";

module.exports = {
  async up(
    queryInterface: QueryInterface,
    Sequelize: typeof import("sequelize"),
  ) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn(
        "users",
        "plan",
        {
          type: Sequelize.ENUM(
            "free",
            "basic",
            "standard",
            "premium",
            "ultimate",
            "admin",
          ),
          allowNull: false,
          defaultValue: "free",
        },
        { transaction },
      );
      await queryInterface.sequelize.query(
        "UPDATE users SET plan = 'admin' WHERE \"isAdmin\" = true",
        { transaction },
      );
      await queryInterface.removeColumn("users", "isAdmin", { transaction });
    });
  },

  /** Paid plans are lost: isAdmin can only tell admins from everyone else. */
  async down(
    queryInterface: QueryInterface,
    Sequelize: typeof import("sequelize"),
  ) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn(
        "users",
        "isAdmin",
        {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        { transaction },
      );
      await queryInterface.sequelize.query(
        "UPDATE users SET \"isAdmin\" = true WHERE plan = 'admin'",
        { transaction },
      );
      await queryInterface.removeColumn("users", "plan", { transaction });
      await queryInterface.sequelize.query(
        "DROP TYPE IF EXISTS enum_users_plan",
        { transaction },
      );
    });
  },
};
