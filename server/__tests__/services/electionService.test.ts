import { Op } from "sequelize";
import generateCustomError from "../../utils/generateCustomError";
import {
  userHasVoted,
  getAllVotesForAPosition,
  getVotesForAContestant,
  getAllContestantsElectionDetails,
} from "../../helpers/electionHelpers";
import createElectionService from "../../services/electionService";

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
  let electionVotersService: any;
  let votesService: any;
  let contestantsService: any;
  let timerService: any;
  let ElectionModel: any;

  beforeEach(() => {
    electionVotersService = { canVote: jest.fn().mockResolvedValue(true) };
    votesService = {
      getAllVotes: jest.fn(),
      castVote: jest.fn(),
      clearVotes: jest.fn(),
    };
    contestantsService = {
      createContestant: jest.fn(),
      findContestantById: jest.fn(),
      getAllContestants: jest.fn(),
    };
    timerService = {
      clearTimer: jest.fn(),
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
      electionVotersService,
      votesService,
      contestantsService,
      timerService,
      ElectionModel,
    });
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
    const voter = { user_id: "user1", email: "voter@example.com" };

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
      (getAllVotesForAPosition as jest.Mock).mockReturnValue("posVotes");
      (getVotesForAContestant as jest.Mock).mockReturnValue("contestantVotes");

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
        positionVotes: "posVotes",
        contestantVotes: "contestantVotes",
      });
    });
  });

  describe("clearElectionData", () => {
    it("clears votes and timer", async () => {
      await electionService.clearElectionData();

      expect(votesService.clearVotes).toHaveBeenCalled();
      expect(timerService.clearTimer).toHaveBeenCalled();
    });

    it("clears only votes and timers for elections in the organization", async () => {
      ElectionModel.findAll.mockResolvedValue([
        { election_id: "election-1" },
        { election_id: "election-2" },
      ]);

      await electionService.clearElectionData("org-1");

      expect(ElectionModel.findAll).toHaveBeenCalledWith({
        where: { organization_id: "org-1" },
        attributes: ["election_id"],
      });
      expect(votesService.clearVotes).toHaveBeenCalledWith([
        "election-1",
        "election-2",
      ]);
      expect(timerService.clearTimer).toHaveBeenCalledWith([
        "election-1",
        "election-2",
      ]);
    });

    it("does not clear shared data when the organization has no elections", async () => {
      ElectionModel.findAll.mockResolvedValue([]);

      await electionService.clearElectionData("org-1");

      expect(votesService.clearVotes).not.toHaveBeenCalled();
      expect(timerService.clearTimer).not.toHaveBeenCalled();
    });
  });
});
