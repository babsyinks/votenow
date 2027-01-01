import { Model, DataTypes, Sequelize, Optional } from "sequelize";

export const ORGANIZATION_ROLES = ["user", "election-manager"] as const;

export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];

export interface UserOrganizationAttributes {
  user_id: string;
  organization_id: string;
  role: OrganizationRole;
}

export type UserOrganizationCreationAttributes = Optional<
  UserOrganizationAttributes,
  "role"
>;

export class UserOrganization
  extends Model<UserOrganizationAttributes, UserOrganizationCreationAttributes>
  implements UserOrganizationAttributes
{
  public user_id!: string;
  public organization_id!: string;
  public role!: OrganizationRole;

  toJSON() {
    return this.get();
  }

  static initModel(sequelize: Sequelize) {
    UserOrganization.init(
      {
        user_id: { type: DataTypes.UUID, allowNull: false },
        organization_id: { type: DataTypes.UUID, allowNull: false },
        role: {
          type: DataTypes.ENUM(...ORGANIZATION_ROLES),
          allowNull: false,
          defaultValue: "user",
        },
      },
      {
        sequelize,
        modelName: "UserOrganization",
        tableName: "user_organizations",
        indexes: [
          {
            unique: true,
            fields: ["user_id", "organization_id"],
            name: "uq_user_org_membership",
          },
        ],
      },
    );
    return UserOrganization;
  }
}
