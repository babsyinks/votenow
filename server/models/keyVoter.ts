import { Model, DataTypes, Sequelize, Optional } from "sequelize";

import type { Models } from "./types/models";

/** How far a message with a voter's codes got. It is null when none was sent this way. */
export type KeyMessageStatus = "queued" | "sent" | "delivered" | "failed";

export interface KeyVoterAttributes {
  key_voter_id: string;
  /** What their votes are saved under. Never send it to managers. */
  ballot_id: string;
  election_id: string;
  /** Their "Voter ID": 8 digits, unique in the election. */
  voter_code: string;
  name: string | null;
  /** In international format, e.g. "+2348031234567". */
  phone: string | null;
  /** Always lower case. */
  email: string | null;
  /** The key itself is never saved. */
  key_hash: string | null;
  key_issued_at: Date | null;
  email_status: KeyMessageStatus | null;
  email_message_id: string | null;
  sms_status: KeyMessageStatus | null;
  sms_message_id: string | null;
}

export type KeyVoterCreationAttributes = Optional<
  KeyVoterAttributes,
  | "key_voter_id"
  | "ballot_id"
  | "key_hash"
  | "key_issued_at"
  | "email_status"
  | "email_message_id"
  | "sms_status"
  | "sms_message_id"
>;

/** Someone who votes with a Voter ID and Key instead of an account. */
export class KeyVoter
  extends Model<KeyVoterAttributes, KeyVoterCreationAttributes>
  implements KeyVoterAttributes
{
  public key_voter_id!: string;
  public ballot_id!: string;
  public election_id!: string;
  public voter_code!: string;
  public name!: string | null;
  public phone!: string | null;
  public email!: string | null;
  public key_hash!: string | null;
  public key_issued_at!: Date | null;
  public email_status!: KeyMessageStatus | null;
  public email_message_id!: string | null;
  public sms_status!: KeyMessageStatus | null;
  public sms_message_id!: string | null;

  static associate(models: Models) {
    KeyVoter.belongsTo(models.Election, {
      foreignKey: "election_id",
      onDelete: "CASCADE",
    });
  }

  toJSON() {
    return this.get();
  }

  static initModel(sequelize: Sequelize) {
    const inElection = (column: string) => ({
      unique: true,
      fields: ["election_id", column],
      name: `uq_key_voters_election_${column}`,
    });
    KeyVoter.init(
      {
        key_voter_id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        ballot_id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          allowNull: false,
          unique: true,
        },
        election_id: { type: DataTypes.UUID, allowNull: false },
        voter_code: { type: DataTypes.STRING(8), allowNull: false },
        name: { type: DataTypes.STRING },
        phone: { type: DataTypes.STRING(20) },
        email: { type: DataTypes.STRING },
        key_hash: { type: DataTypes.STRING(64) },
        key_issued_at: { type: DataTypes.DATE },
        email_status: { type: DataTypes.STRING(20) },
        email_message_id: { type: DataTypes.STRING },
        sms_status: { type: DataTypes.STRING(20) },
        sms_message_id: { type: DataTypes.STRING },
      },
      {
        sequelize,
        modelName: "KeyVoter",
        tableName: "key_voters",
        indexes: [
          inElection("voter_code"),
          inElection("phone"),
          inElection("email"),
          {
            fields: ["email_message_id"],
            name: "idx_key_voters_email_message_id",
          },
          { fields: ["sms_message_id"], name: "idx_key_voters_sms_message_id" },
        ],
      },
    );
    return KeyVoter;
  }
}
