import bcrypt from "bcryptjs";
import type { Response } from "express";

import {
  hashPassWord,
  generateTokensAndSendResponse,
  generateTokensAndRedirect,
} from "../../helpers/authHelpers";
import type { UserAttributesWithRoles } from "../../models/user";
import {
  setAccessTokenOnCookie,
  setRefreshTokenOnCookie,
} from "../../utils/setCookies";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../utils/tokenGenerators";

jest.mock("bcryptjs");
jest.mock("../../utils/setCookies", () => ({
  setAccessTokenOnCookie: jest.fn(),
  setRefreshTokenOnCookie: jest.fn(),
}));
jest.mock("../../utils/tokenGenerators", () => ({
  generateAccessToken: jest.fn(),
  generateRefreshToken: jest.fn(),
}));

describe("authHelpers", () => {
  let mockedGenerateAccessToken = jest.mocked(generateAccessToken);
  let mockedGenerateRefreshToken = jest.mocked(generateRefreshToken);
  let mockedSetAccessTokenOnCookie = jest.mocked(setAccessTokenOnCookie);
  let mockedSetRefreshTokenOnCookie = jest.mocked(setRefreshTokenOnCookie);
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("hashPassWord", () => {
    test("should generate salt and hash the password", async () => {
      (bcrypt.genSalt as jest.Mock).mockResolvedValue("salt123");
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword");

      const result = await hashPassWord("myPassword");

      expect(bcrypt.genSalt).toHaveBeenCalledWith(10);
      expect(bcrypt.hash).toHaveBeenCalledWith("myPassword", "salt123");
      expect(result).toBe("hashedPassword");
    });
  });

  describe("generateTokensAndSendResponse", () => {
    let user: UserAttributesWithRoles, res: Response;

    beforeEach(() => {
      mockedGenerateAccessToken.mockReturnValue("access123");
      mockedGenerateRefreshToken.mockReturnValue("refresh456");

      res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      } as unknown as Response;

      mockedSetAccessTokenOnCookie.mockImplementation(({ res }) => res);
      mockedSetRefreshTokenOnCookie.mockImplementation(({ res }) => res);

      user = {
        username: "John",
        firstname: "JohnBull",
        lastname: "Bill",
        user_id: "1",
        email: "email@mail.com",
        plan: "admin",
        password: "hidden",
        role: "admin",
      };
    });

    const expectTokensOnCookies = () => {
      expect(mockedSetAccessTokenOnCookie).toHaveBeenCalledWith({
        res,
        accessToken: "access123",
      });
      expect(mockedSetRefreshTokenOnCookie).toHaveBeenCalledWith({
        res,
        refreshToken: "refresh456",
      });
    };

    test("should generate tokens, set cookies, and send response for admin", () => {
      generateTokensAndSendResponse({ res, user });

      expect(mockedGenerateAccessToken).toHaveBeenCalledWith(user);
      expect(mockedGenerateRefreshToken).toHaveBeenCalledWith(user);
      expectTokensOnCookies();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        isAuthenticated: true,
        user: {
          username: "John",
          userId: "1",
          role: "admin",
        },
      });
    });

    test("should generate tokens, set cookies, and send response for user", () => {
      user.plan = "free";
      generateTokensAndSendResponse({ res, user });

      expect(mockedGenerateAccessToken).toHaveBeenCalledWith(user);
      expect(mockedGenerateRefreshToken).toHaveBeenCalledWith(user);
      expectTokensOnCookies();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        isAuthenticated: true,
        user: {
          username: "John",
          userId: "1",
          role: "user",
        },
      });
    });
  });

  describe("generateTokensAndRedirect", () => {
    test("should generate tokens, set cookies, and redirect", () => {
      mockedGenerateAccessToken.mockReturnValue("access789");
      mockedGenerateRefreshToken.mockReturnValue("refresh987");

      const redirectUri = "/";

      const res = {
        cookie: jest.fn().mockReturnThis(),
        redirect: jest.fn(),
      } as unknown as Response;

      mockedSetAccessTokenOnCookie.mockImplementation(
        ({ res, accessToken }) => {
          expect(accessToken).toBe("access789");
          return res;
        },
      );

      mockedSetRefreshTokenOnCookie.mockImplementation(
        ({ res, refreshToken }) => {
          expect(refreshToken).toBe("refresh987");
          return res;
        },
      );

      const user: UserAttributesWithRoles = {
        username: "Jane",
        firstname: "Janet",
        lastname: "Marr",
        user_id: "2",
        email: "janet@mail.com",
        plan: "free",
        password: "hidden",
        role: "user",
      };

      generateTokensAndRedirect({ res, user, redirectUri });

      expect(mockedGenerateAccessToken).toHaveBeenCalledWith(user);
      expect(mockedGenerateRefreshToken).toHaveBeenCalledWith(user);
      expect(res.redirect).toHaveBeenCalledWith(redirectUri);
    });
  });
});
