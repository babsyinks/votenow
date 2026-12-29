import { Op, col, fn, where } from "sequelize";

import { getElectionStatus } from "../helpers/electionStatus";
import type { Election } from "../models/election";
import type { Organization } from "../models/organization";
import type { Timer } from "../models/timer";

const MAX_LISTED_ORGANIZATIONS = 50;

/** The details of an organization that admins see when they look for one. */
export interface ManagedOrganization {
  organizationId: string;
  name: string;
  electionCount: number;
  /** Whether people are voting in one of its elections now. */
  hasLiveElection: boolean;
  smsCredits: number;
}

export interface ManagedOrganizationList {
  organizations: ManagedOrganization[];
  /** How many organizations match, including any beyond those listed. */
  total: number;
}

interface OrganizationManagementServiceDependencies {
  OrganizationModel: typeof Organization;
  ElectionModel: typeof Election;
  TimerModel: typeof Timer;
}

const toManagedOrganization = (
  organization: Organization,
): ManagedOrganization => {
  const elections = organization.get("Elections") as Election[];
  return {
    organizationId: organization.organization_id,
    name: organization.name,
    electionCount: elections.length,
    hasLiveElection: elections.some(
      (election) =>
        getElectionStatus(election.get("Timer") as Timer | null) ===
        "active_election_live",
    ),
    smsCredits: organization.sms_credits,
  };
};

export const createOrganizationManagementService = ({
  OrganizationModel,
  ElectionModel,
  TimerModel,
}: OrganizationManagementServiceDependencies) => ({
  /** Lists organizations by name, or those whose name contains the given text, ignoring case. */
  async listOrganizations(name = ""): Promise<ManagedOrganizationList> {
    const { rows, count } = await OrganizationModel.findAndCountAll({
      where: where(fn("LOWER", col("Organization.name")), {
        [Op.like]: `%${name.toLowerCase()}%`,
      }),
      include: [
        {
          model: ElectionModel,
          attributes: ["election_id"],
          include: [
            { model: TimerModel, attributes: ["startDate", "endDate"] },
          ],
        },
      ],
      // Counts each organization once, however many elections it has.
      distinct: true,
      order: [
        ["name", "ASC"],
        ["organization_id", "ASC"],
      ],
      limit: MAX_LISTED_ORGANIZATIONS,
    });
    return { organizations: rows.map(toManagedOrganization), total: count };
  },
});

export type OrganizationManagementService = ReturnType<
  typeof createOrganizationManagementService
>;
export default createOrganizationManagementService;
