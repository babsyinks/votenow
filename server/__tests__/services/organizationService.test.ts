import { Op } from "sequelize";

import { Contestants } from "../../models/contestants";
import { Election } from "../../models/election";
import { Organization } from "../../models/organization";
import { UserOrganization } from "../../models/userOrganization";
import { Votes } from "../../models/votes";
import { createOrganizationService } from "../../services/organizationService";

jest.mock("../../models", () => ({
  sequelize: {
    transaction: jest.fn((run: (transaction: object) => unknown) => run({})),
  },
}));

describe("organizationService", () => {
  let OrganizationModel: jest.Mocked<typeof Organization>;
  let UserOrganizationModel: jest.Mocked<typeof UserOrganization>;
  let ElectionModel: jest.Mocked<typeof Election>;
  let VotesModel: jest.Mocked<typeof Votes>;
  let ContestantsModel: jest.Mocked<typeof Contestants>;
  let service: ReturnType<typeof createOrganizationService>;

  beforeEach(() => {
    OrganizationModel = {
      create: jest.fn(),
      findAll: jest.fn(),
      findByPk: jest.fn(),
      update: jest.fn(),
      destroy: jest.fn(),
    } as unknown as jest.Mocked<typeof Organization>;

    UserOrganizationModel = {
      create: jest.fn(),
      destroy: jest.fn(),
      findAll: jest.fn(),
    } as unknown as jest.Mocked<typeof UserOrganization>;

    ElectionModel = {
      findAll: jest.fn().mockResolvedValue([]),
      destroy: jest.fn(),
    } as unknown as jest.Mocked<typeof Election>;

    VotesModel = {
      destroy: jest.fn(),
    } as unknown as jest.Mocked<typeof Votes>;

    ContestantsModel = {
      findAll: jest.fn().mockResolvedValue([]),
    } as unknown as jest.Mocked<typeof Contestants>;

    service = createOrganizationService(
      OrganizationModel,
      UserOrganizationModel,
      ElectionModel,
      VotesModel,
      ContestantsModel,
    );

    jest.clearAllMocks();
  });

  describe("createOrganization", () => {
    it("creates an organization and assigns user to it", async () => {
      const mockOrg = {
        organization_id: "org-123",
        toJSON: jest
          .fn()
          .mockReturnValue({ organization_id: "org-123", name: "Test Org" }),
      };

      (OrganizationModel.create as jest.Mock).mockResolvedValue(mockOrg);
      (UserOrganizationModel.create as jest.Mock).mockResolvedValue({});

      const result = await service.createOrganization({
        userId: "user-1",
        name: "Test Org",
        description: "Test description",
        role: "user",
      });

      expect(OrganizationModel.create).toHaveBeenCalledWith(
        { name: "Test Org", description: "Test description" },
        { transaction: {} },
      );

      expect(UserOrganizationModel.create).toHaveBeenCalledWith(
        {
          user_id: "user-1",
          organization_id: "org-123",
          role: "user",
        },
        { transaction: {} },
      );

      expect(result).toEqual({ organization_id: "org-123", name: "Test Org" });
    });

    it("creates an organization and assigns election-manager role to it", async () => {
      const mockOrg = {
        organization_id: "org-123",
        toJSON: jest
          .fn()
          .mockReturnValue({ organization_id: "org-123", name: "Test Org" }),
      };

      (OrganizationModel.create as jest.Mock).mockResolvedValue(mockOrg);
      (UserOrganizationModel.create as jest.Mock).mockResolvedValue({});

      const result = await service.createOrganization({
        userId: "user-1",
        name: "Test Org",
        description: "Test description",
      });

      expect(OrganizationModel.create).toHaveBeenCalledWith(
        { name: "Test Org", description: "Test description" },
        { transaction: {} },
      );

      expect(UserOrganizationModel.create).toHaveBeenCalledWith(
        {
          user_id: "user-1",
          organization_id: "org-123",
          role: "election-manager",
        },
        { transaction: {} },
      );

      expect(result).toEqual({ organization_id: "org-123", name: "Test Org" });
    });
  });

  describe("getOrganizationsForUser", () => {
    it("returns only organizations associated with the user's memberships", async () => {
      (UserOrganizationModel.findAll as jest.Mock).mockResolvedValue([
        { organization_id: "1" },
      ]);
      const orgs = [
        {
          toJSON: jest
            .fn()
            .mockReturnValue({ organization_id: "1", name: "Org1" }),
        },
      ];
      (OrganizationModel.findAll as jest.Mock).mockResolvedValue(orgs);

      const result = await service.getOrganizationsForUser("user-1");

      expect(UserOrganizationModel.findAll).toHaveBeenCalledWith({
        where: { user_id: "user-1" },
        attributes: ["organization_id"],
      });
      expect(OrganizationModel.findAll).toHaveBeenCalledWith({
        where: { organization_id: { [Op.in]: ["1"] } },
      });
      expect(result).toEqual([{ organization_id: "1", name: "Org1" }]);
    });

    it("can return only organizations where the user has a role", async () => {
      (UserOrganizationModel.findAll as jest.Mock).mockResolvedValue([]);

      await service.getOrganizationsForUser("user-1", "election-manager");

      expect(UserOrganizationModel.findAll).toHaveBeenCalledWith({
        where: { user_id: "user-1", role: "election-manager" },
        attributes: ["organization_id"],
      });
    });

    it("does not query organizations when the user has no memberships", async () => {
      (UserOrganizationModel.findAll as jest.Mock).mockResolvedValue([]);

      const result = await service.getOrganizationsForUser("user-1");

      expect(OrganizationModel.findAll).not.toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });

  describe("getOrganizationById", () => {
    it("returns organization if found", async () => {
      const org = {
        toJSON: jest
          .fn()
          .mockReturnValue({ organization_id: "123", name: "Org1" }),
      };
      (OrganizationModel.findByPk as jest.Mock).mockResolvedValue(org);

      const result = await service.getOrganizationById("123");

      expect(OrganizationModel.findByPk).toHaveBeenCalledWith("123");
      expect(result).toEqual({ organization_id: "123", name: "Org1" });
    });

    it("returns null if not found", async () => {
      (OrganizationModel.findByPk as jest.Mock).mockResolvedValue(null);

      const result = await service.getOrganizationById("not-found");

      expect(result).toBeNull();
    });
  });

  describe("updateOrganization", () => {
    it("updates and returns updated organization", async () => {
      const updatedOrg = {
        toJSON: jest
          .fn()
          .mockReturnValue({ organization_id: "123", name: "Updated Org" }),
      };
      (OrganizationModel.update as jest.Mock).mockResolvedValue([1]);
      (OrganizationModel.findByPk as jest.Mock).mockResolvedValue(updatedOrg);

      const result = await service.updateOrganization("123", {
        name: "Updated Org",
      });

      expect(OrganizationModel.update).toHaveBeenCalledWith(
        { name: "Updated Org" },
        { where: { organization_id: "123" } },
      );

      expect(result).toEqual({ organization_id: "123", name: "Updated Org" });
    });

    it("returns null if no organization updated", async () => {
      (OrganizationModel.update as jest.Mock).mockResolvedValue([0]);

      const result = await service.updateOrganization("999", {
        name: "Nothing",
      });

      expect(result).toBeNull();
    });
  });

  describe("deleteOrganization", () => {
    it("deletes votes, elections, user orgs, and organization", async () => {
      (ElectionModel.findAll as jest.Mock).mockResolvedValue([
        { election_id: "e1" },
        { election_id: "e2" },
      ]);
      (ElectionModel.destroy as jest.Mock).mockResolvedValue(1);
      (UserOrganizationModel.destroy as jest.Mock).mockResolvedValue(1);
      (OrganizationModel.destroy as jest.Mock).mockResolvedValue(1);

      const result = await service.deleteOrganization("org-123");

      // The database doesn't link votes to elections, so it would keep them.
      expect(ElectionModel.findAll).toHaveBeenCalledWith(
        expect.objectContaining({ where: { organization_id: "org-123" } }),
      );
      expect(VotesModel.destroy).toHaveBeenCalledWith({
        where: { election_id: ["e1", "e2"] },
        transaction: {},
      });

      expect(ElectionModel.destroy).toHaveBeenCalledWith({
        where: { organization_id: "org-123" },
        transaction: {},
      });

      expect(UserOrganizationModel.destroy).toHaveBeenCalledWith({
        where: { organization_id: "org-123" },
        transaction: {},
      });

      expect(OrganizationModel.destroy).toHaveBeenCalledWith({
        where: { organization_id: "org-123" },
        transaction: {},
      });

      expect(result).toBe(true);
    });

    it("returns false if organization not deleted", async () => {
      (ElectionModel.destroy as jest.Mock).mockResolvedValue(0);
      (UserOrganizationModel.destroy as jest.Mock).mockResolvedValue(0);
      (OrganizationModel.destroy as jest.Mock).mockResolvedValue(0);

      const result = await service.deleteOrganization("missing-org");

      expect(result).toBe(false);
    });
  });
});
