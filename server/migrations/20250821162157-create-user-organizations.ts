"use strict";
import { QueryInterface } from "sequelize";

module.exports = {
  /** The link to users is added once users.user_id becomes the primary key. */
  async up(
    queryInterface: QueryInterface,
    Sequelize: typeof import("sequelize"),
  ) {
    await queryInterface.createTable("user_organizations", {
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "organizations",
          key: "organization_id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      role: {
        type: Sequelize.ENUM("user", "election-manager"),
        allowNull: false,
        defaultValue: "user",
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },
    });

    // unique index to prevent duplicate memberships
    await queryInterface.addConstraint("user_organizations", {
      fields: ["user_id", "organization_id"],
      type: "unique",
      name: "uq_user_org_membership",
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.dropTable("user_organizations");
    await queryInterface.sequelize.query(
      "DROP TYPE IF EXISTS enum_user_organizations_role;",
    );
  },
};
