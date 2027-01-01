import { Request, Response, NextFunction } from "express";

import * as electionController from "../../controllers/electionController";
import type { AuthenticatedRequest } from "../../controllers/electionController";
import type { UserAttributesWithRoles } from "../../models/user";
import { electionManagementService, electionService } from "../../services";

jest.mock("../../services", () => ({
  electionService: {
    createContestant: jest.fn(),
    getElectionForVoter: jest.fn(),
    findElectionByShortLink: jest.fn(),
    castVote: jest.fn(),
  },
  electionManagementService: { deleteElection: jest.fn() },
}));

describe("electionController", () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    req = { body: {}, file: {} as Express.Multer.File, user: {} };
    res = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe("addNewContestant", () => {
    it("requires an election id", async () => {
      req.body = {};

      await electionController.addNewContestant(
        req as Request,
        res as Response,
        next,
      );

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "An election is required to create a contestant",
          statusCode: 400,
        }),
      );
    });

    it("should create contestant and return 201", async () => {
      req.file = { path: "path/to/file.jpg" } as Express.Multer.File;
      req.body = {
        surname: "Doe",
        firstName: "John",
        post: "President",
        manifesto: "<p>My vision...</p><script>steal()</script>",
        profile: '<h3 onclick="steal()">Education</h3>',
        election_id: "unchecked-election",
      };
      req.electionId = "election-1";

      const newContestant = { id: "1", surname: "Doe" };
      (electionService.createContestant as jest.Mock).mockResolvedValue(
        newContestant,
      );

      await electionController.addNewContestant(
        req as Request,
        res as Response,
        next,
      );

      expect(electionService.createContestant).toHaveBeenCalledWith({
        surname: "Doe",
        firstname: "John",
        position: "President",
        manifesto: "<p>My vision...</p>",
        profile: "<h3>Education</h3>",
        picture: "path/to/file.jpg",
        election_id: "election-1",
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: "success",
        contestant: newContestant,
      });
    });

    it("should call next on error", async () => {
      req.file = { path: "pic.jpg" } as Express.Multer.File;
      (electionService.createContestant as jest.Mock).mockRejectedValue(
        new Error("DB fail"),
      );

      await electionController.addNewContestant(
        req as Request,
        res as Response,
        next,
      );

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("getElectionDetails", () => {
    it("should return the election as the user may see it, with user info", async () => {
      req.user = {
        user_id: "5",
        username: "john",
        role: "user",
      } as UserAttributesWithRoles;
      req.query = { electionId: "election-1" };
      (electionService.getElectionForVoter as jest.Mock).mockResolvedValue({
        electionData: [{ position: "President" }],
        votesShown: false,
      });

      await electionController.getElectionDetails(
        req as AuthenticatedRequest,
        res as Response,
        next,
      );

      expect(electionService.getElectionForVoter).toHaveBeenCalledWith(
        "election-1",
        req.user,
      );
      expect(res.json).toHaveBeenCalledWith({
        electionData: [{ position: "President" }],
        votesShown: false,
        userId: "5",
        username: "john",
        role: "user",
      });
    });

    it("requires an election id to avoid returning cross-election data", async () => {
      await electionController.getElectionDetails(
        req as AuthenticatedRequest,
        res as Response,
        next,
      );

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "An election is required",
      });
      expect(electionService.getElectionForVoter).not.toHaveBeenCalled();
    });

    it("should call next on error", async () => {
      req.query = { electionId: "election-1" };
      (electionService.getElectionForVoter as jest.Mock).mockRejectedValue(
        new Error("DB fail"),
      );

      await electionController.getElectionDetails(
        req as AuthenticatedRequest,
        res as Response,
        next,
      );

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("getElectionByShortLink", () => {
    it("returns the election id resolved from its short-link token", async () => {
      req.params = { shortLink: "_wZCZdux" };
      (electionService.findElectionByShortLink as jest.Mock).mockResolvedValue({
        election_id: "election-1",
        name: "Election A",
      });

      await electionController.getElectionByShortLink(
        req as Request,
        res as Response,
        next,
      );

      expect(electionService.findElectionByShortLink).toHaveBeenCalledWith(
        "_wZCZdux",
      );
      expect(res.json).toHaveBeenCalledWith({
        election_id: "election-1",
        name: "Election A",
      });
    });

    it("returns 404 for invalid tokens", async () => {
      req.params = { shortLink: "bad" };

      await electionController.getElectionByShortLink(
        req as Request,
        res as Response,
        next,
      );

      expect(res.status).toHaveBeenCalledWith(404);
      expect(electionService.findElectionByShortLink).not.toHaveBeenCalled();
    });
  });

  describe("castVote", () => {
    it("should return 400 if request is malformed", async () => {
      req.body = { contestantId: null, electionId: "3" };

      await electionController.castVote(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "malformed request" });
    });

    it("should cast the signed-in user's vote and return updated vote counts", async () => {
      req.user = { user_id: "1" } as Request["user"];
      req.body = { userId: "someone-else", contestantId: "2", electionId: "3" };
      (electionService.castVote as jest.Mock).mockResolvedValue({
        positionVotes: 10,
        contestantVotes: 4,
      });

      await electionController.castVote(req as Request, res as Response, next);

      expect(electionService.castVote).toHaveBeenCalledWith(req.user, "2", "3");
      expect(res.json).toHaveBeenCalledWith({
        positionVotes: 10,
        contestantVotes: 4,
      });
    });

    it("should call next on error", async () => {
      req.body = { contestantId: "2", electionId: "3" };
      (electionService.castVote as jest.Mock).mockRejectedValue(
        new Error("Vote fail"),
      );

      await electionController.castVote(req as Request, res as Response, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("deleteElection", () => {
    const deleteElection =
      electionManagementService.deleteElection as jest.Mock;
    const run = () =>
      electionController.deleteElection(req as Request, res as Response, next);

    it("deletes the election that was checked", async () => {
      req.electionId = "election-1";
      deleteElection.mockResolvedValue(true);

      await run();

      expect(deleteElection).toHaveBeenCalledWith("election-1");
      expect(res.json).toHaveBeenCalledWith({ message: "success" });
    });

    it("deletes nothing when no election is named", async () => {
      await run();

      expect(deleteElection).not.toHaveBeenCalled();
      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({ statusCode: 400 }),
      );
    });

    it("says when there is no such election", async () => {
      req.electionId = "election-1";
      deleteElection.mockResolvedValue(false);

      await run();

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({ statusCode: 404 }),
      );
    });
  });
});
