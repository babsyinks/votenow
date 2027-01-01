import {
  getFirstVoteTimes,
  getVotingPeriods,
} from "../../helpers/votingPeriods";

const vote = (voterId: string, time: string) => ({
  voterId,
  castAt: new Date(`2026-12-30T${time}Z`),
});

describe("getFirstVoteTimes", () => {
  it("returns one time for every voter, from the first to the last", () => {
    const votes = [
      vote("ben", "15:00:00"),
      vote("ada", "14:30:00"),
      vote("ada", "14:00:00"),
    ];
    expect(getFirstVoteTimes(votes)).toEqual([
      votes[2].castAt,
      votes[0].castAt,
    ]);
  });
});

describe("getVotingPeriods", () => {
  it("counts votes per 15 minutes, in order", () => {
    expect(
      getVotingPeriods([
        vote("ben", "16:15:00"),
        vote("ada", "14:00:00"),
        vote("cat", "14:14:59.999"),
        vote("dan", "14:15:00"),
      ]),
    ).toEqual([
      { startsAt: new Date("2026-12-30T14:00:00Z"), voters: 2, votes: 2 },
      { startsAt: new Date("2026-12-30T14:15:00Z"), voters: 1, votes: 1 },
      { startsAt: new Date("2026-12-30T16:15:00Z"), voters: 1, votes: 1 },
    ]);
  });

  it("counts everyone once, when their first vote came in", () => {
    const periods = getVotingPeriods([
      vote("ada", "14:20:00"),
      vote("ada", "14:14:00"),
      vote("ada", "14:14:30"),
    ]);
    expect(periods.map(({ voters, votes }) => [voters, votes])).toEqual([
      [1, 2],
      [0, 1],
    ]);
  });

  it("returns nothing when nobody voted", () => {
    expect(getVotingPeriods([])).toEqual([]);
  });
});
