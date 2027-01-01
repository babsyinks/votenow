import { Op } from "sequelize";

import {
  userHasVoted,
  getAllVotesForAPosition,
  getVotesForAContestant,
  getAllContestantsElectionDetails,
} from "../../helpers/electionHelpers";
import createElectionService from "../../services/electionService";
import generateCustomError from "../../utils/generateCustomError";

// Mock dependencies
jest.mock("../../utils/generateCustomError", () =>
  jest.fn((message: string, status: number) => {
    throw new Error(`${status}: ${message}`);
  }),
);

jest.mock("../../helpers/electionHelpers", () => ({
  userHasVoted: jest.fn(),
  getAllVotesForAPosition: jest.fn(),
  getVotesForAContestant: jest.fn(),
  getAllContestantsElectionDetails: jest.fn(),
}));

describe("electionService", () => {
  let electionService: ReturnType<typeof createElectionService>;
  let electionSettingsService: {
    areVotesShown: jest.Mock;
    getVoteCountdown: jest.Mock;
    usesVoterKeys: jest.Mock;
  };
  let electionVotersService: { canVote: jest.Mock };
  let votesService: { getAllVotes: jest.Mock; castVote: jest.Mock };
  let contestantsService: {
    createContestant: jest.Mock;
    findContestantById: jest.Mock;
    getAllContestants: jest.Mock;
  };
  let timerService: { findTimerByElectionId: jest.Mock };
  let ElectionModel: { findAll: jest.Mock; findOne: jest.Mock };

  beforeEach(() => {
    electionSettingsService = {
      areVotesShown: jest.fn().mockResolvedValue(true),
      getVoteCountdown: jest.fn().mockResolvedValue(null),
      usesVoterKeys: jest.fn().mockResolvedValue(false),
    };
    electionVotersService = { canVote: jest.fn().mockResolvedValue(true) };
    votesService = {
      getAllVotes: jest.fn(),
      castVote: jest.fn(),
    };
    contestantsService = {
      createContestant: jest.fn(),
      findContestantById: jest.fn(),
      getAllContestants: jest.fn(),
    };
    timerService = {
      findTimerByElectionId: jest.fn().mockResolvedValue({
        startDate: new Date(Date.now() - 60000),
        endDate: new Date(Date.now() + 60000),
      }),
    };
    ElectionModel = {
      findAll: jest.fn(),
      findOne: jest.fn(),
    };

    jest.clearAllMocks();

    electionService = createElectionService({
      electionSettingsService,
      electionVotersService,
      votesService,
      contestantsService,
      timerService,
      ElectionModel,
    } as unknown as Parameters<typeof createElectionService>[0]);
  });

  describe("createContestant", () => {
    it("calls contestantsService.createContestant with provided data", async () => {
      const contestantData = {
        election_id: "elID",
        surname: "Kane",
        firstname: "John",
        position: "president",
        manifesto: "change",
        picture: "pix.jpeg",
      };
      contestantsService.createContestant.mockResolvedValue(contestantData);

      const result = await electionService.createContestant(contestantData);

      expect(contestantsService.createContestant).toHaveBeenCalledWith(
        contestantData,
      );
      expect(result).toEqual(contestantData);
    });
  });

  describe("findContestant", () => {
    it("calls contestantsService.findContestantById", async () => {
      const contestant = { id: 1 };
      contestantsService.findContestantById.mockResolvedValue(contestant);

      const result = await electionService.findContestant("123");

      expect(contestantsService.findContestantById).toHaveBeenCalledWith("123");
      expect(result).toEqual(contestant);
    });
  });

  describe("findElectionByShortLink", () => {
    it("finds the election by the token at the end of its full short link", async () => {
      const election = { election_id: "election-1" };
      ElectionModel.findOne.mockResolvedValue(election);

      const result = await electionService.findElectionByShortLink("_wZCZdux");

      expect(ElectionModel.findOne).toHaveBeenCalledWith({
        where: { short_link: { [Op.endsWith]: "/_wZCZdux" } },
      });
      expect(result).toBe(election);
    });
  });

  describe("getElectionSummary", () => {
    it("returns empty array if no contestants", async () => {
      contestantsService.getAllContestants.mockResolvedValue([]);
      votesService.getAllVotes.mockResolvedValue([]);

      const result = await electionService.getElectionSummary();

      expect(result).toEqual([]);
    });

    it("returns grouped election details", async () => {
      const contestants = [{ id: 1 }];
      const votes = [{ id: 2 }];
      contestantsService.getAllContestants.mockResolvedValue(contestants);
      votesService.getAllVotes.mockResolvedValue(votes);

      const mockDetails = { grouped: true };
      (getAllContestantsElectionDetails as jest.Mock).mockReturnValue(
        mockDetails,
      );

      const result = await electionService.getElectionSummary();

      expect(getAllContestantsElectionDetails).toHaveBeenCalledWith({
        contestants,
        votes,
      });
      expect(result).toBe(mockDetails);
    });

    it("scopes contestants and votes to the requested election", async () => {
      contestantsService.getAllContestants.mockResolvedValue([]);
      votesService.getAllVotes.mockResolvedValue([]);

      await electionService.getElectionSummary("election-1");

      expect(contestantsService.getAllContestants).toHaveBeenCalledWith(
        "election-1",
      );
      expect(votesService.getAllVotes).toHaveBeenCalledWith("election-1");
    });
  });

  describe("castVote", () => {
    const voter = {
      user_id: "user1",
      email: "voter@example.com",
      role: "user" as const,
    };

    beforeEach(() => {
      contestantsService.findContestantById.mockResolvedValue({
        contestant_id: "contestant1",
        election_id: "ele1",
        position: "president",
      });
    });

    it("throws an error if user already voted for the position", async () => {
      const votes = [{ id: 1 }];
      votesService.getAllVotes.mockResolvedValue(votes);
      (userHasVoted as jest.Mock).mockReturnValue(true);

      await expect(
        electionService.castVote(voter, "contestant1", "ele1"),
      ).rejects.toThrow("403: You have already voted for this position");

      expect(userHasVoted).toHaveBeenCalledWith(votes, "user1", "president");
      expect(generateCustomError).toHaveBeenCalledWith(
        "You have already voted for this position",
        403,
      );
      expect(votesService.castVote).not.toHaveBeenCalled();
    });

    it("casts vote and returns position and contestant votes", async () => {
      const initialVotes = [{ id: 1 }];
      const finalVotes = [{ id: 1 }, { id: 2 }];

      votesService.getAllVotes
        .mockResolvedValueOnce(initialVotes) // before vote
        .mockResolvedValueOnce(finalVotes); // after vote

      (userHasVoted as jest.Mock).mockReturnValue(false);
      (getAllVotesForAPosition as jest.Mock).mockReturnValue(["user1"]);
      (getVotesForAContestant as jest.Mock).mockReturnValue(["user1"]);

      const result = await electionService.castVote(
        voter,
        "contestant1",
        "ele1",
      );

      expect(votesService.castVote).toHaveBeenCalledWith({
        userId: "user1",
        contestantId: "contestant1",
        position: "president",
        electionId: "ele1",
      });
      expect(votesService.getAllVotes).toHaveBeenNthCalledWith(1, "ele1");
      expect(votesService.getAllVotes).toHaveBeenNthCalledWith(2, "ele1");
      expect(result).toEqual({
        positionVotes: ["user1"],
        contestantVotes: ["user1"],
        votesShown: true,
      });
    });
  });
});
