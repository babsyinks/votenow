import { Model, DataTypes, Sequelize, Optional } from "sequelize";

import type { Models } from "./types/models";
import { DEFAULT_KEY_CHANNELS, type KeyChannel } from "../config/keyChannels";
import { DEFAULT_VOTE_COUNTDOWN } from "../config/voteCountdown";
import electionHooks from "../hooks/electionHooks";

/** How people prove who they are: with an account, or with a Voter ID and Key. */
export type SignInMethod = "email" | "voter_key";

export interface ElectionAttributes {
  election_id: string;
  organization_id: string;
  name: string;
  mode: "demo" | "live";
  slug?: string;
  short_link?: string;
  /** The names of the positions in the order voters see them. Missing until it is first saved. */
  position_order?: string[] | null;
  /** Whether voters see vote counts, for positions and contestants, while voting is open. */
  show_live_results: boolean;
  /** Whether a countdown runs before a vote is sent, during which the voter can cancel it. */
  allow_vote_cancelling: boolean;
  /** How long that countdown is. It is kept while cancelling is off. */
  vote_countdown_seconds: number;
  sign_in_method: SignInMethod;
  /** The ways an admin allows for giving voters their Voter ID and Key. */
  key_channels: KeyChannel[];
}

export type ElectionCreationAttributes = Optional<
  ElectionAttributes,
  | "election_id"
  | "mode"
  | "slug"
  | "short_link"
  | "position_order"
  | "show_live_results"
  | "allow_vote_cancelling"
  | "vote_countdown_seconds"
  | "sign_in_method"
  | "key_channels"
>;

export class Election
  extends Model<ElectionAttributes, ElectionCreationAttributes>
  implements ElectionAttributes
{
  public election_id!: string;
  public organization_id!: string;
  public name!: string;
  public mode!: "demo" | "live";
  public slug?: string;
  public short_link?: string;
  public position_order?: string[] | null;
  public show_live_results!: boolean;
  public allow_vote_cancelling!: boolean;
  public vote_countdown_seconds!: number;
  public sign_in_method!: SignInMethod;
  public key_channels!: KeyChannel[];

  static associate(models: Models) {
    Election.belongsTo(models.Organization, { foreignKey: "organization_id" });
    Election.hasMany(models.Contestants, { foreignKey: "election_id" });
    Election.hasMany(models.Votes, { foreignKey: "election_id" });
    Election.hasOne(models.Timer, { foreignKey: "election_id" });
  }

  toJSON() {
    return this.get();
  }

  static initModel(sequelize: Sequelize) {
    Election.init(
      {
        election_id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        organization_id: { type: DataTypes.UUID, allowNull: false },
        name: { type: DataTypes.STRING, allowNull: false },
        mode: {
          type: DataTypes.ENUM("demo", "live"),
          allowNull: false,
          defaultValue: "demo",
        },
        slug: { type: DataTypes.STRING, unique: true },
        short_link: { type: DataTypes.STRING },
        position_order: { type: DataTypes.JSON },
        show_live_results: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        allow_vote_cancelling: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        vote_countdown_seconds: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: DEFAULT_VOTE_COUNTDOWN,
        },
        sign_in_method: {
          type: DataTypes.ENUM("email", "voter_key"),
          allowNull: false,
          defaultValue: "email",
        },
        key_channels: {
          type: DataTypes.JSON,
          allowNull: false,
          defaultValue: DEFAULT_KEY_CHANNELS,
        },
      },
      {
        sequelize,
        modelName: "Election",
        tableName: "elections",
        indexes: [{ fields: ["organization_id"] }],
        hooks: {
          beforeCreate: electionHooks.beforeCreate,
          beforeUpdate: electionHooks.beforeUpdate,
          afterCreate: electionHooks.afterCreate,
        },
      },
    );
    return Election;
  }
}
