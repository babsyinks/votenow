import { Model, DataTypes, Sequelize } from "sequelize";

import type { Models } from "./types/models";

export interface ElectionVoterAttributes {
  election_id: string;
  /** Always lower case. The person may not have signed up yet. */
  email: string;
}

/** Someone on an election's voter list. */
export class ElectionVoter
  extends Model<ElectionVoterAttributes>
  implements ElectionVoterAttributes
{
  public election_id!: string;
  public email!: string;

  static associate(models: Models) {
    ElectionVoter.belongsTo(models.Election, {
      foreignKey: "election_id",
      onDelete: "CASCADE",
    });
  }

  toJSON() {
    return this.get();
  }

  static initModel(sequelize: Sequelize) {
    ElectionVoter.init(
      {
        election_id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
          primaryKey: true,
        },
      },
      {
        sequelize,
        modelName: "ElectionVoter",
        tableName: "election_voters",
        indexes: [{ fields: ["email"], name: "idx_election_voters_email" }],
      },
    );
    return ElectionVoter;
  }
}
