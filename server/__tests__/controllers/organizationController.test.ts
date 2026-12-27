import type { Request, Response } from "express";

import {
  createOrganization,
  getOrganizations,
  getOrganization,
  updateOrganization,
  deleteOrganization,
} from "../../controllers/organizationController";
import { organizationService } from "../../services";

jest.mock("../../services", () => ({
  organizationService: {
    createOrganization: jest.fn(),
    getOrganizationsForUser: jest.fn(),
    getOrganizationById: jest.fn(),
    updateOrganization: jest.fn(),
    deleteOrganization: jest.fn(),
  },
}));

describe("organizationController", () => {
  let req: Request<{ id: string }>;
  let res: Response;
  let next: jest.Mock;

  beforeEach(() => {
    req = { body: {}, params: {}, query: {} } as typeof req;
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe("createOrganization", () => {
    const org = { organization_id: "1", name: "Test Org" };
    const create = organizationService.createOrganization as jest.Mock;

    beforeEach(() => {
      req.user = { user_id: "user-1", role: "user" };
      req.body = { name: "Test Org", description: "Desc" };
      create.mockResolvedValue(org);
    });

    it("makes the signed-in user the manager, ignoring any user or role sent", async () => {
      req.body = { ...req.body, userId: "someone-else", role: "user" };

      await createOrganization(req, res, next);

      expect(create).toHaveBeenCalledWith({
        name: "Test Org",
        description: "Desc",
        userId: "user-1",
        role: "election-manager",
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(org);
    });

    it("calls next on error", async () => {
      const error = new Error("DB error");
      create.mockRejectedValue(error);

      await createOrganization(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("getOrganizations", () => {
    it("returns organizations for the authenticated user", async () => {
      const organizations = [{ organization_id: "org-1", name: "Org1" }];
      req.user = { user_id: "user-1" };
      (
        organizationService.getOrganizationsForUser as jest.Mock
      ).mockResolvedValue(organizations);

      await getOrganizations(req, res, next);

      expect(organizationService.getOrganizationsForUser).toHaveBeenCalledWith(
        "user-1",
        undefined,
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(organizations);
    });

    it("filters by the role in the query, ignoring unknown roles", async () => {
      const getForUser = organizationService.getOrganizationsForUser;
      req.user = { user_id: "user-1" };

      req.query = { role: "election-manager" };
      await getOrganizations(req, res, next);
      expect(getForUser).toHaveBeenLastCalledWith("user-1", "election-manager");

      req.query = { role: "owner" };
      await getOrganizations(req, res, next);
      expect(getForUser).toHaveBeenLastCalledWith("user-1", undefined);
    });

    it("calls next on error", async () => {
      const error = new Error("DB error");
      req.user = { user_id: "user-1" };
      (
        organizationService.getOrganizationsForUser as jest.Mock
      ).mockRejectedValue(error);

      await getOrganizations(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("getOrganization", () => {
    it("returns 200 and organization if found", async () => {
      const org = { organization_id: "1", name: "Org1" };
      req.params.id = "1";
      (organizationService.getOrganizationById as jest.Mock).mockResolvedValue(
        org,
      );

      await getOrganization(req, res, next);

      expect(organizationService.getOrganizationById).toHaveBeenCalledWith("1");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(org);
    });

    it("returns 404 if not found", async () => {
      req.params.id = "1";
      (organizationService.getOrganizationById as jest.Mock).mockResolvedValue(
        null,
      );

      await getOrganization(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        error: "Organization not found",
      });
    });

    it("calls next on error", async () => {
      const error = new Error("Unexpected");
      (organizationService.getOrganizationById as jest.Mock).mockRejectedValue(
        error,
      );

      await getOrganization(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("updateOrganization", () => {
    it("returns 200 with updated org and ignores other fields", async () => {
      const updated = { organization_id: "1", name: "Updated Org" };
      req.params.id = "1";
      req.body = { name: "Updated Org", organization_id: "2" };
      (organizationService.updateOrganization as jest.Mock).mockResolvedValue(
        updated,
      );

      await updateOrganization(req, res, next);

      expect(organizationService.updateOrganization).toHaveBeenCalledWith("1", {
        name: "Updated Org",
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(updated);
    });

    it("returns 404 if not found", async () => {
      req.params.id = "99";
      req.body = { name: "Nothing" };
      (organizationService.updateOrganization as jest.Mock).mockResolvedValue(
        null,
      );

      await updateOrganization(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        error: "Organization not found",
      });
    });

    it("calls next on error", async () => {
      const error = new Error("DB issue");
      (organizationService.updateOrganization as jest.Mock).mockRejectedValue(
        error,
      );

      await updateOrganization(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("deleteOrganization", () => {
    it("returns 200 if deleted", async () => {
      req.params.id = "1";
      (organizationService.deleteOrganization as jest.Mock).mockResolvedValue(
        true,
      );

      await deleteOrganization(req, res, next);

      expect(organizationService.deleteOrganization).toHaveBeenCalledWith("1");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Organization deleted successfully",
      });
    });

    it("returns 404 if not deleted", async () => {
      req.params.id = "1";
      (organizationService.deleteOrganization as jest.Mock).mockResolvedValue(
        false,
      );

      await deleteOrganization(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        error: "Organization not found",
      });
    });

    it("calls next on error", async () => {
      const error = new Error("DB error");
      (organizationService.deleteOrganization as jest.Mock).mockRejectedValue(
        error,
      );

      await deleteOrganization(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
