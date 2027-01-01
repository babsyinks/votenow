"use strict";

import { QueryInterface } from "sequelize";

module.exports = {
  async up(
    queryInterface: QueryInterface,
    Sequelize: typeof import("sequelize"),
  ) {
    const { DATE, ENUM, JSON, STRING, TEXT, UUID } = Sequelize;
    const election_id = {
      type: UUID,
      allowNull: false,
      references: { model: "elections", key: "election_id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    };

    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn(
        "elections",
        "sign_in_method",
        {
          type: ENUM("email", "voter_key"),
          allowNull: false,
          defaultValue: "email",
        },
        { transaction },
      );
      await queryInterface.addColumn(
        "elections",
        "key_channels",
        { type: JSON, allowNull: false, defaultValue: ["email", "sms"] },
        { transaction },
      );

      await queryInterface.createTable(
        "key_voters",
        {
          key_voter_id: { type: UUID, allowNull: false, primaryKey: true },
          ballot_id: { type: UUID, allowNull: false, unique: true },
          election_id,
          voter_code: { type: STRING(8), allowNull: false },
          name: { type: STRING },
          phone: { type: STRING(20) },
          email: { type: STRING },
          key_hash: { type: STRING(64) },
          key_issued_at: { type: DATE },
          email_status: { type: STRING(20) },
          email_message_id: { type: STRING },
          sms_status: { type: STRING(20) },
          sms_message_id: { type: STRING },
          createdAt: { type: DATE, allowNull: false },
          updatedAt: { type: DATE, allowNull: false },
        },
        { transaction },
      );
      for (const column of ["voter_code", "phone", "email"]) {
        await queryInterface.addIndex("key_voters", ["election_id", column], {
          name: `uq_key_voters_election_${column}`,
          unique: true,
          transaction,
        });
      }
      for (const column of ["email_message_id", "sms_message_id"]) {
        await queryInterface.addIndex("key_voters", [column], {
          name: `idx_key_voters_${column}`,
          transaction,
        });
      }

      await queryInterface.createTable(
        "key_voter_events",
        {
          event_id: { type: UUID, allowNull: false, primaryKey: true },
          election_id,
          user_id: {
            type: UUID,
            references: { model: "users", key: "user_id" },
            onUpdate: "CASCADE",
            onDelete: "SET NULL",
          },
          description: { type: TEXT, allowNull: false },
          createdAt: { type: DATE, allowNull: false },
        },
        { transaction },
      );
      await queryInterface.addIndex("key_voter_events", ["election_id"], {
        name: "idx_key_voter_events_election_id",
        transaction,
      });
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.dropTable("key_voter_events", { transaction });
      await queryInterface.dropTable("key_voters", { transaction });
      await queryInterface.removeColumn("elections", "key_channels", {
        transaction,
      });
      await queryInterface.removeColumn("elections", "sign_in_method", {
        transaction,
      });
      await queryInterface.sequelize.query(
        "DROP TYPE IF EXISTS enum_elections_sign_in_method",
        { transaction },
      );
    });
  },
};
