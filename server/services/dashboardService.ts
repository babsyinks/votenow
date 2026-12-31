import { Op } from "sequelize";

import type { ElectionVotersService } from "./electionVotersService";
import { canCreateOrganizations } from "../config/plans";
import { getElectionStatus } from "../helpers/electionStatus";
import type { Contestants } from "../models/contestants";
import type { Election } from "../models/election";
import type { Organization } from "../models/organization";
import type { Timer } from "../models/timer";
import type { UserAttributes } from "../models/user";
import type { UserOrganization } from "../models/userOrganization";
import type { Votes } from "../models/votes";

export interface DashboardElection {
  electionId: string;
  name: string;
  organizationName: string;
  /** The code that identifies the election in client URLs, e.g. "/<shortLink>/vote". */
  shortLink: string;
  startDate: Date;
  endDate: Date;
  contestantCount: number;
}

/** What a user can do in the election manager dashboard. */
export interface ManagementAccess {
  /** They can open it: they are on a paid plan or manage an organization. */
  canManageElections: boolean;
  canCreateOrganizations: boolean;
}

export interface DashboardOverview {
  canManageElections: boolean;
  elections: {
    active: DashboardElection[];
    upcoming: DashboardElection[];
    concluded: DashboardElection[];
  };
}

type AccessUser = Pick<UserAttributes, "user_id" | "plan">;
type DashboardUser = AccessUser & Pick<UserAttributes, "email">;

interface DashboardServiceDependencies {
  electionVotersService: ElectionVotersService;
  ElectionModel: typeof Election;
  OrganizationModel: typeof Organization;
  TimerModel: typeof Timer;
  UserOrganizationModel: typeof UserOrganization;
  VotesModel: typeof Votes;
}

const toDashboardElection = (
  election: Election,
  timer: Timer,
): DashboardElection => {
  const organization = election.get("Organization") as Organization | undefined;
  const contestants = election.get("Contestants") as Contestants[];
  return {
    electionId: election.election_id,
    name: election.name,
    organizationName: organization?.name ?? "",
    shortLink: election.short_link?.split("/").pop() ?? "",
    startDate: timer.startDate as Date,
    endDate: timer.endDate as Date,
    contestantCount: contestants.length,
  };
};

const time = (date?: Date): number => (date ? new Date(date).getTime() : 0);

export const createDashboardService = ({
  electionVotersService,
  ElectionModel,
  OrganizationModel,
  TimerModel,
  UserOrganizationModel,
  VotesModel,
}: DashboardServiceDependencies) => {
  return {
    async getManagementAccess({
      user_id,
      plan,
    }: AccessUser): Promise<ManagementAccess> {
      const canCreate = canCreateOrganizations(plan);
      const canManageElections =
        canCreate ||
        (await UserOrganizationModel.count({
          where: { user_id, role: "election-manager" },
        })) > 0;
      return { canManageElections, canCreateOrganizations: canCreate };
    },

    /**
     * Groups by status the elections of every organization the user belongs to, together with any
     * other election they have voted in or are on the voter list of. Elections without a schedule
     * are left out, and so are those that won't let the user vote, as they can't open those either.
     * Nobody can vote with an account where a Voter ID and Key are needed. Managers still get the
     * results of every election they manage.
     */
    async getDashboardForUser(user: DashboardUser): Promise<DashboardOverview> {
      const userId = user.user_id;
      const [access, memberships, votes, listedElectionIds] = await Promise.all(
        [
          this.getManagementAccess(user),
          UserOrganizationModel.findAll({
            where: { user_id: userId },
            attributes: ["organization_id", "role"],
          }),
          VotesModel.findAll({
            where: { user_id: userId },
            attributes: ["election_id"],
          }),
          electionVotersService.getElectionIdsForEmail(user.email),
        ],
      );
      const organizationIds = memberships.map((m) => m.organization_id);
      const managedOrganizationIds = memberships
        .filter(({ role }) => role === "election-manager")
        .map((m) => m.organization_id);
      const ownElectionIds = [
        ...new Set([...votes.map((v) => v.election_id), ...listedElectionIds]),
      ];

      const elections = await ElectionModel.findAll({
        where: {
          [Op.or]: [
            { organization_id: { [Op.in]: organizationIds } },
            { election_id: { [Op.in]: ownElectionIds } },
          ],
        },
        include: [
          { model: OrganizationModel, attributes: ["name"] },
          { model: TimerModel, attributes: ["startDate", "endDate"] },
          { association: "Contestants", attributes: ["contestant_id"] },
        ],
      });

      const voterCounts = await electionVotersService.countByElection(
        elections.map(({ election_id }) => election_id),
      );

      const groups: DashboardOverview["elections"] = {
        active: [],
        upcoming: [],
        concluded: [],
      };
      elections.forEach((election) => {
        const timer = election.get("Timer") as Timer | null;
        const status = getElectionStatus(timer);
        if (!timer || status === "inActive") return;

        const isShutOut =
          election.sign_in_method === "voter_key" ||
          (voterCounts.has(election.election_id) &&
            !listedElectionIds.includes(election.election_id));
        const canCheckResults =
          status === "active_election_ended" &&
          managedOrganizationIds.includes(election.organization_id);
        if (isShutOut && !canCheckResults) return;

        const item = toDashboardElection(election, timer);
        if (status === "active_election_live") groups.active.push(item);
        else if (status === "active_election_ended")
          groups.concluded.push(item);
        else groups.upcoming.push(item);
      });

      groups.active.sort((a, b) => time(a.endDate) - time(b.endDate));
      groups.upcoming.sort((a, b) => time(a.startDate) - time(b.startDate));
      groups.concluded.sort((a, b) => time(b.endDate) - time(a.endDate));

      return {
        canManageElections: access.canManageElections,
        elections: groups,
      };
    },
  };
};

export type DashboardService = ReturnType<typeof createDashboardService>;
export default createDashboardService;
