import {
  Contestants,
  Election,
  ElectionVoter,
  Organization,
  Timer,
  User,
  UserOrganization,
  Votes,
  sequelize,
} from "../../models";
import createDashboardService from "../../services/dashboardService";
import createElectionVotersService from "../../services/electionVotersService";

const HOUR = 3600000;
const service = createDashboardService({
  electionVotersService: createElectionVotersService({
    ElectionVoterModel: ElectionVoter,
    TimerModel: Timer,
  }),
  ElectionModel: Election,
  OrganizationModel: Organization,
  TimerModel: Timer,
  UserOrganizationModel: UserOrganization,
  VotesModel: Votes,
});

const createUser = (username: string) =>
  User.create({
    username,
    email: `${username}@example.com`,
    password: "secret",
    firstname: "Ada",
    lastname: "Obi",
  });

const createElection = async (
  organization: Organization,
  name: string,
  schedule?: [number, number],
) => {
  const election = await Election.create({
    organization_id: organization.organization_id,
    name,
    short_link: `http://localhost:3000/${name}`,
  });
  if (schedule) {
    await Timer.create({
      election_id: election.election_id,
      startDate: new Date(Date.now() + schedule[0] * HOUR),
      endDate: new Date(Date.now() + schedule[1] * HOUR),
    });
  }
  return election;
};

const names = (elections: { name: string }[]) => elections.map((e) => e.name);

describe("dashboardService", () => {
  let user: User;
  let organization: Organization;

  beforeEach(async () => {
    await sequelize.sync({ force: true });
    user = await createUser("ada");
    organization = await Organization.create({ name: "Student Union" });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it("returns empty groups for a user with no organization or votes", async () => {
    await createElection(organization, "private", [-1, 1]);

    expect(await service.getDashboardForUser(user)).toEqual({
      canManageElections: false,
      elections: { active: [], upcoming: [], concluded: [] },
    });
  });

  it("groups and orders the elections of the user's organizations", async () => {
    await UserOrganization.create({
      user_id: user.user_id,
      organization_id: organization.organization_id,
      role: "user",
    });
    await createElection(organization, "closes-later", [-1, 5]);
    await createElection(organization, "closes-first", [-1, 1]);
    await createElection(organization, "upcoming", [1, 2]);
    await createElection(organization, "ended-first", [-9, -8]);
    await createElection(organization, "ended-last", [-3, -2]);
    await createElection(organization, "unscheduled");

    const { elections, canManageElections } =
      await service.getDashboardForUser(user);

    expect(canManageElections).toBe(false);
    expect(names(elections.active)).toEqual(["closes-first", "closes-later"]);
    expect(names(elections.upcoming)).toEqual(["upcoming"]);
    expect(names(elections.concluded)).toEqual(["ended-last", "ended-first"]);
    expect(elections.upcoming[0]).toMatchObject({
      organizationName: "Student Union",
      shortLink: "upcoming",
      contestantCount: 0,
    });
  });

  it("counts the contestants of each election", async () => {
    await UserOrganization.create({
      user_id: user.user_id,
      organization_id: organization.organization_id,
      role: "user",
    });
    const election = await createElection(organization, "open", [-1, 1]);
    for (const firstname of ["Ada", "Ben"]) {
      await Contestants.create({
        election_id: election.election_id,
        firstname,
        surname: "Obi",
        position: "President",
        manifesto: "",
        picture: "",
      });
    }

    const { elections } = await service.getDashboardForUser(user);

    expect(elections.active).toHaveLength(1);
    expect(elections.active[0].contestantCount).toBe(2);
  });

  it.each([
    ["free", undefined, false, false],
    ["free", "user", false, false],
    ["free", "election-manager", true, false],
    ["basic", undefined, true, true],
    ["ultimate", "user", true, true],
    ["admin", undefined, true, true],
  ] as const)(
    "gives a %s user with organization role %s the right management access",
    async (plan, role, canManageElections, canCreateOrganizations) => {
      await user.update({ plan });
      if (role) {
        await UserOrganization.create({
          user_id: user.user_id,
          organization_id: organization.organization_id,
          role,
        });
      }

      expect(await service.getManagementAccess(user)).toEqual({
        canManageElections,
        canCreateOrganizations,
      });
      const overview = await service.getDashboardForUser(user);
      expect(overview.canManageElections).toBe(canManageElections);
    },
  );

  it("shows only listed voters an election that has a voter list, and managers its results", async () => {
    const membership = await UserOrganization.create({
      user_id: user.user_id,
      organization_id: organization.organization_id,
      role: "user",
    });
    const club = await Organization.create({ name: "Chess Club" });
    const addToList = ({ election_id }: Election, email: string) =>
      ElectionVoter.create({ election_id, email });
    await createElection(organization, "open-to-all", [-1, 5]);
    await addToList(
      await createElection(organization, "for-others", [-1, 5]),
      "ben@example.com",
    );
    await addToList(
      await createElection(organization, "ended", [-2, -1]),
      "ben@example.com",
    );
    await addToList(await createElection(club, "invited", [1, 2]), user.email);

    const { elections } = await service.getDashboardForUser(user);

    expect(names(elections.active)).toEqual(["open-to-all"]);
    expect(names(elections.upcoming)).toEqual(["invited"]);
    expect(names(elections.concluded)).toEqual([]);

    await membership.update({ role: "election-manager" });
    const managed = (await service.getDashboardForUser(user)).elections;
    expect(names(managed.active)).toEqual(["open-to-all"]);
    expect(names(managed.concluded)).toEqual(["ended"]);
  });

  it("includes an election the user voted in without belonging to its organization", async () => {
    const election = await createElection(organization, "voted", [-2, -1]);
    const contestant = await Contestants.create({
      firstname: "Ola",
      surname: "Ade",
      position: "president",
      manifesto: "",
      picture: "",
      election_id: election.election_id,
    });
    for (const position of ["president", "secretary"]) {
      await Votes.create({
        user_id: user.user_id,
        election_id: election.election_id,
        contestant_id: contestant.contestant_id,
        position,
      });
    }

    const { elections } = await service.getDashboardForUser(user);
    expect(names(elections.concluded)).toEqual(["voted"]);

    // Someone who was taken off the list after voting can't open the election anymore.
    await ElectionVoter.create({
      election_id: election.election_id,
      email: "ben@example.com",
    });
    const later = (await service.getDashboardForUser(user)).elections;
    expect(names(later.concluded)).toEqual([]);
  });
});
