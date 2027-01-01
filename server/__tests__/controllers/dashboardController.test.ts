import type { Request, Response } from "express";

import {
  getDashboard,
  getManagementAccess,
} from "../../controllers/dashboardController";
import { dashboardService } from "../../services";

jest.mock("../../services", () => ({
  dashboardService: {
    getDashboardForUser: jest.fn(),
    getManagementAccess: jest.fn(),
  },
}));

const getDashboardForUser = dashboardService.getDashboardForUser as jest.Mock;

describe("dashboardController", () => {
  const profile = {
    username: "ada",
    firstname: "Ada",
    lastname: "Obi",
    email: "ada@example.com",
    role: "user",
    picture: "ada.webp",
  };
  const req = {
    user: { ...profile, user_id: "u1", password: "hash" },
  } as unknown as Request;
  const next = jest.fn();
  let res: Response;

  beforeEach(() => {
    jest.clearAllMocks();
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;
  });

  it("returns the user's details and overview without the password", async () => {
    const overview = {
      canManageElections: false,
      elections: { active: [], upcoming: [], concluded: [] },
    };
    getDashboardForUser.mockResolvedValue(overview);

    await getDashboard(req, res, next);

    expect(getDashboardForUser).toHaveBeenCalledWith(req.user);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ user: profile, ...overview });
  });

  it("passes errors to next", async () => {
    const error = new Error("db down");
    getDashboardForUser.mockRejectedValue(error);

    await getDashboard(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  it("returns the user's name, picture and what they can do in the election manager dashboard", async () => {
    const access = { canManageElections: true, canCreateOrganizations: false };
    (dashboardService.getManagementAccess as jest.Mock).mockResolvedValue(
      access,
    );

    await getManagementAccess(req, res, next);

    expect(dashboardService.getManagementAccess).toHaveBeenCalledWith(req.user);
    expect(res.json).toHaveBeenCalledWith({
      user: {
        username: "ada",
        firstname: "Ada",
        lastname: "Obi",
        picture: "ada.webp",
      },
      ...access,
    });
  });
});
