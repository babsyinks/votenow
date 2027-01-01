import { Model, DataTypes, Sequelize, Optional } from "sequelize";

import type { Models } from "./types/models";

export interface OrganizationAttributes {
  organization_id: string;
  name: string;
  description?: string;
  /** How many texts it can still send. Admins add these once they are paid for. */
  sms_credits: number;
}

export type OrganizationCreationAttributes = Optional<
  OrganizationAttributes,
  "organization_id" | "sms_credits"
>;

export class Organization
  extends Model<OrganizationAttributes, OrganizationCreationAttributes>
  implements OrganizationAttributes
{
  public organization_id!: string;
  public name!: string;
  public description?: string;
  public sms_credits!: number;

  static associate(models: Models) {
    Organization.hasMany(models.Election, { foreignKey: "organization_id" });
    Organization.belongsToMany(models.User, {
      through: models.UserOrganization,
      foreignKey: "organization_id",
      otherKey: "user_id",
    });
  }

  toJSON() {
    return this.get();
  }

  static initModel(sequelize: Sequelize) {
    Organization.init(
      {
        organization_id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        name: { type: DataTypes.STRING, allowNull: false, unique: true },
        description: { type: DataTypes.TEXT },
        sms_credits: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
      },
      {
        sequelize,
        modelName: "Organization",
        tableName: "organizations",
      },
    );
    return Organization;
  }
}
