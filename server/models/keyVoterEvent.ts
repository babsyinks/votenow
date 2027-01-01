import { Model, DataTypes, Sequelize, Optional } from "sequelize";

import type { Models } from "./types/models";

export interface KeyVoterEventAttributes {
  event_id: string;
  election_id: string;
  /** Who did it. Missing once their account is deleted. */
  user_id: string | null;
  /** What they did, to be read after their name, e.g. "added Ada Obi (+2348031234567)". */
  description: string;
}

export type KeyVoterEventCreationAttributes = Optional<
  KeyVoterEventAttributes,
  "event_id"
>;

/** Something a manager or admin did to an election's Voter ID and Key voters. */
export class KeyVoterEvent
  extends Model<KeyVoterEventAttributes, KeyVoterEventCreationAttributes>
  implements KeyVoterEventAttributes
{
  public event_id!: string;
  public election_id!: string;
  public user_id!: string | null;
  public description!: string;
  public readonly createdAt!: Date;

  static associate(models: Models) {
    KeyVoterEvent.belongsTo(models.Election, {
      foreignKey: "election_id",
      onDelete: "CASCADE",
    });
    KeyVoterEvent.belongsTo(models.User, {
      foreignKey: "user_id",
      onDelete: "SET NULL",
    });
  }

  toJSON() {
    return this.get();
  }

  static initModel(sequelize: Sequelize) {
    KeyVoterEvent.init(
      {
        event_id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        election_id: { type: DataTypes.UUID, allowNull: false },
        user_id: { type: DataTypes.UUID },
        description: { type: DataTypes.TEXT, allowNull: false },
      },
      {
        sequelize,
        modelName: "KeyVoterEvent",
        tableName: "key_voter_events",
        updatedAt: false,
        indexes: [
          { fields: ["election_id"], name: "idx_key_voter_events_election_id" },
        ],
      },
    );
    return KeyVoterEvent;
  }
}
