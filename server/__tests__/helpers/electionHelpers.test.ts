import {
  getAllContestantsElectionDetails,
  userHasVoted,
  getAllVotesForAPosition,
  getVotesForAContestant,
} from "../../helpers/electionHelpers";
import type { VotesAttributes } from "../../models/votes";
import type { ContestantsAttributes } from "../../models/contestants";

describe("electionControllerHelpers", () => {
  let votes: VotesAttributes[];
  let contestants: ContestantsAttributes[];

  beforeEach(() => {
    votes = [
      {
        vote_id: "v1",
        user_id: "u1",
        election_id: "e1",
        contestant_id: "c1",
        position: "president",
      },
      {
        vote_id: "v2",
        user_id: "u2",
        election_id: "e1",
        contestant_id: "c1",
        position: "president",
      },
      {
        vote_id: "v3",
        user_id: "u3",
        election_id: "e1",
        contestant_id: "c2",
        position: "vice president",
      },
      {
        vote_id: "v4",
        user_id: "u4",
        election_id: "e1",
        contestant_id: "c3",
        position: "vice president",
      },
    ];

    contestants = [
      {
        contestant_id: "c1",
        election_id: "e1",
        surname: "Doe",
        firstname: "John",
        position: "president",
        manifesto: "Better future",
        picture: "john.jpg",
      },
      {
        contestant_id: "c2",
        election_id: "e1",
        surname: "Smith",
        firstname: "Jane",
        position: "vice president",
        manifesto: "Unity and progress",
        picture: "jane.jpg",
      },
      {
        contestant_id: "c3",
        election_id: "e1",
        surname: "Brown",
        firstname: "Bob",
        position: "vice president",
        manifesto: "Change now",
        picture: "bob.jpg",
      },
    ];
  });

  describe("getAllVotesForAPosition", () => {
    it("should return all user_ids for given position", () => {
      const result = getAllVotesForAPosition({
        votes,
        contestant: contestants[0],
        position: "president",
      });
      expect(result).toEqual(["u1", "u2"]);
    });

    it("should count votes for the position however it is capitalized", () => {
      votes[1].position = "President";
      ["president", "President"].forEach((position) => {
        expect(getAllVotesForAPosition({ votes, position })).toEqual([
          "u1",
          "u2",
        ]);
      });
    });

    it("should fall back to contestant.position if position param is not given", () => {
      const result = getAllVotesForAPosition({
        votes,
        contestant: contestants[1], // vice president
      });
      expect(result).toEqual(["u3", "u4"]);
    });

    it("should return empty array if no votes for position", () => {
      const result = getAllVotesForAPosition({
        votes,
        contestant: contestants[0],
        position: "non-existent position",
      });
      expect(result).toEqual([]);
    });

    it("should throw an error if both position and contestant are undefined", () => {
      expect(() =>
        getAllVotesForAPosition({
          votes,
        } as any),
      ).toThrow("value set to filter position shouldn't be undefined");
    });
  });

  describe("getVotesForAContestant", () => {
    it("should return all user_ids for given contestant", () => {
      const result = getVotesForAContestant({
        votes,
        contestant: contestants[0],
      });
      expect(result).toEqual(["u1", "u2"]);
    });

    it("should use contestantId param if provided", () => {
      const result = getVotesForAContestant({
        votes,
        contestant: contestants[0],
        contestantId: "c2",
      });
      expect(result).toEqual(["u3"]);
    });

    it("should return empty array if no votes for contestant", () => {
      const result = getVotesForAContestant({
        votes,
        contestant: contestants[0],
        contestantId: "non-existent",
      });
      expect(result).toEqual([]);
    });

    it("should throw an error if both contestant and contestantId are undefined", () => {
      expect(() =>
        getVotesForAContestant({
          votes,
        } as any),
      ).toThrow("value set to filter contestant_id shouldn't be undefined");
    });
  });

  describe("getAllContestantsElectionDetails", () => {
    it("should group contestants by position rank and attach votes", () => {
      const result = getAllContestantsElectionDetails({ contestants, votes });

      expect(result).toHaveLength(2); // president, vice president
      expect(result[0].position).toBe("president");
      expect(result[0].positionVotes).toEqual(["u1", "u2"]);
      expect(result[0].contestants[0].votes).toEqual(["u1", "u2"]);

      expect(result[1].position).toBe("vice president");
      expect(result[1].positionVotes).toEqual(["u3", "u4"]);
      expect(result[1].contestants).toHaveLength(2);
      expect(
        result[1].contestants.find((c) => c.contestant_id === "c3")?.votes,
      ).toEqual(["u4"]);
    });

    it("should ignore null entries in position ranks", () => {
      const contestantsSubset = [contestants[0]];
      const result = getAllContestantsElectionDetails({
        contestants: contestantsSubset,
        votes,
      });
      expect(result).toHaveLength(1);
      expect(result[0].position).toBe("president");
    });

    it("should include custom positions after ranked positions", () => {
      const additionalContestants: ContestantsAttributes[] = [
        {
          ...contestants[0],
          contestant_id: "c4",
          position: "general secretary",
        },
        { ...contestants[0], contestant_id: "c5", position: "Treasurer" },
        { ...contestants[0], contestant_id: "c6", position: "Oluko" },
        { ...contestants[0], contestant_id: "c7", position: "oluko" },
      ];

      const result = getAllContestantsElectionDetails({
        contestants: [...contestants, ...additionalContestants],
        votes: [],
      });

      expect(result.map(({ position }) => position)).toEqual([
        "president",
        "vice president",
        "general secretary",
        "Treasurer",
        "Oluko",
      ]);
      expect(result[3].contestants).toHaveLength(1);
      expect(result[4].contestants).toHaveLength(2);
    });

    it("should add the second contestant in same position", () => {
      const contestants = [
        {
          contestant_id: "c1",
          election_id: "e1",
          surname: "Doe",
          firstname: "John",
          position: "president",
          manifesto: "Manifesto 1",
          picture: "pic1.jpg",
        },
        {
          contestant_id: "c2", // different ID but same position
          election_id: "e1",
          surname: "Smith",
          firstname: "Jane",
          position: "president",
          manifesto: "Manifesto 2",
          picture: "pic2.jpg",
        },
      ];

      const votes = [
        {
          vote_id: "v1",
          user_id: "u1",
          election_id: "e1",
          contestant_id: "c1",
          position: "president",
        },
        {
          vote_id: "v2",
          user_id: "u2",
          election_id: "e1",
          contestant_id: "c2",
          position: "president",
        },
      ];

      const result = getAllContestantsElectionDetails({ contestants, votes });

      expect(result.length).toBe(1);
      expect(result[0].contestants.length).toBe(2);
      expect(result[0].contestants[1].contestant_id).toBe("c2");
    });

    it("should not add a duplicate contestant", () => {
      const contestants = [
        {
          contestant_id: "c1",
          election_id: "e1",
          surname: "Doe",
          firstname: "John",
          position: "president",
          manifesto: "Manifesto 1",
          picture: "pic1.jpg",
        },
        {
          contestant_id: "c1", // same contestant
          election_id: "e1",
          surname: "Doe",
          firstname: "John",
          position: "president",
          manifesto: "Manifesto 1",
          picture: "pic1.jpg",
        },
      ];

      const votes = [
        {
          vote_id: "v1",
          user_id: "u1",
          election_id: "e1",
          contestant_id: "c1",
          position: "president",
        },
      ];

      const result = getAllContestantsElectionDetails({ contestants, votes });

      expect(result.length).toBe(1);
      expect(result[0].contestants.length).toBe(1);
      expect(result[0].contestants[0].contestant_id).toBe("c1");
    });
  });

  describe("userHasVoted", () => {
    it("should return true if user has voted for the position", () => {
      const { user_id, position } = votes[0];
      expect(userHasVoted(votes, user_id, position)).toBe(true);
      expect(userHasVoted(votes, user_id, position.toUpperCase())).toBe(true);
    });

    it("should return false if user has only voted for another position", () => {
      expect(userHasVoted(votes, votes[0].user_id, "Another position")).toBe(
        false,
      );
    });

    it("should return false if user has not voted", () => {
      expect(userHasVoted(votes, "non-existent", votes[0].position)).toBe(
        false,
      );
    });
  });
});
