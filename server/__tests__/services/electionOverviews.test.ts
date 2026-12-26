import {
  Contestants,
  Election,
  ElectionVoter,
  Organization,
  Timer,
  User,
  Votes,
  sequelize,
} from "../../models";
import { electionService } from "../../services";

const HOUR = 3600000;

const addContestant = (
  election: Election,
  firstname: string,
  position: string,
) =>
  Contestants.create({
    election_id: election.election_id,
    firstname,
    surname: "Obi",
    position,
    manifesto: "Better meals",
    picture: "",
  });

const addVote = (user: User, contestant: Contestants) =>
  Votes.create({
    election_id: contestant.election_id,
    user_id: user.user_id,
    contestant_id: contestant.contestant_id,
    position: contestant.position,
  });

describe("getElectionsByOrganization", () => {
  let organization: Organization;

  const createElection = (name: string, organization_id: string) =>
    Election.create({
      organization_id,
      name,
      short_link: `http://localhost:3000/${name}`,
    });

  beforeEach(async () => {
    await sequelize.sync({ force: true });
    organization = await Organization.create({ name: "Student Union" });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it("returns the schedule, the ballot in voting order and the number of voters", async () => {
    const election = await createElection("exec", organization.organization_id);
    const startDate = new Date(Date.now() - HOUR);
    const endDate = new Date(Date.now() + HOUR);
    await Timer.create({
      election_id: election.election_id,
      startDate,
      endDate,
    });
    const custom = await addContestant(election, "Tolu", "Events Officer");
    const president = await addContestant(election, "Ada", "President");
    const [ada, ben] = await Promise.all(
      ["ada", "ben"].map((username) =>
        User.create({
          username,
          email: `${username}@example.com`,
          password: "secret",
          firstname: username,
          lastname: "Obi",
        }),
      ),
    );
    await addVote(ada, president);
    await addVote(ada, custom);
    await addVote(ben, president);

    const [overview] = await electionService.getElectionsByOrganization(
      organization.organization_id,
    );

    expect(overview).toMatchObject({
      election_id: election.election_id,
      name: "exec",
      status: "active_election_live",
      startDate,
      endDate,
      votedCount: 2,
    });
    expect(overview.ballot.map(({ position }) => position)).toEqual([
      "President",
      "Events Officer",
    ]);
    expect(overview.ballot[0].contestants).toEqual([
      expect.objectContaining({ firstname: "Ada", surname: "Obi" }),
    ]);
  });

  it("counts the people on an election's voter list, or those who voted if there are more", async () => {
    const election = await createElection("exec", organization.organization_id);
    const { election_id } = election;
    const contestant = await addContestant(election, "Ada", "President");
    const addListedVoter = (email: string) =>
      ElectionVoter.create({ election_id, email });
    const getOverview = async () =>
      (
        await electionService.getElectionsByOrganization(
          organization.organization_id,
        )
      )[0];
    for (const username of ["ada", "ben"]) {
      await addVote(
        await User.create({
          username,
          email: `${username}@example.com`,
          password: "secret",
          firstname: username,
          lastname: "Obi",
        }),
        contestant,
      );
    }

    expect((await getOverview()).voterCount).toBeUndefined();
    await addListedVoter("ada@example.com");
    expect(await getOverview()).toMatchObject({ votedCount: 2, voterCount: 2 });
    await addListedVoter("ben@example.com");
    await addListedVoter("chi@example.com");
    expect(await getOverview()).toMatchObject({ votedCount: 2, voterCount: 3 });
  });

  it("never reveals who voted", async () => {
    const election = await createElection("exec", organization.organization_id);
    const contestant = await addContestant(election, "Ada", "President");
    const voter = await User.create({
      username: "ben",
      email: "ben@example.com",
      password: "secret",
      firstname: "Ben",
      lastname: "Obi",
    });
    await addVote(voter, contestant);

    const overviews = await electionService.getElectionsByOrganization(
      organization.organization_id,
    );

    expect(JSON.stringify(overviews)).not.toContain(voter.user_id);
  });

  it("returns an election that has not been set up, and none from other organizations", async () => {
    const other = await Organization.create({ name: "Youth Club" });
    await createElection("other", other.organization_id);
    await createElection("new", organization.organization_id);

    expect(
      await electionService.getElectionsByOrganization(
        organization.organization_id,
      ),
    ).toEqual([
      expect.objectContaining({
        name: "new",
        status: "inActive",
        startDate: null,
        endDate: null,
        ballot: [],
        votedCount: 0,
      }),
    ]);
  });
});
