import { Op } from "sequelize";

jest.mock("../../utils/randomCodeGenerator", () => ({
  generateRandomDigitsCode: jest.fn(),
  getHashedDigitCode: jest.fn(),
  generateRandomHexCode: jest.fn(),
  getHashedHexCode: jest.fn(),
}));

import type { Models } from "../../models/types/models";
import createCodeService from "../../services/codeService";
import {
  generateRandomDigitsCode,
  getHashedDigitCode,
  generateRandomHexCode,
  getHashedHexCode,
} from "../../utils/randomCodeGenerator";

describe("codeService", () => {
  type CodeType = Models["Code"];

  let Code: CodeType;
  let codeService: ReturnType<typeof createCodeService>;
  const mockedGenerateRandomDigitsCode = jest.mocked(generateRandomDigitsCode);
  const mockedGetHashedDigitCode = jest.mocked(getHashedDigitCode);
  const mockedGenerateRandomHexCode = jest.mocked(generateRandomHexCode);
  const mockedGetHashedHexCode = jest.mocked(getHashedHexCode);
  let mockedCodeFindOne: jest.Mock;

  beforeEach(() => {
    Code = {
      create: jest.fn(),
      destroy: jest.fn(),
      findOne: jest.fn(),
    } as unknown as CodeType;
    codeService = createCodeService(Code);
    mockedCodeFindOne = Code.findOne as jest.Mock;
    jest.clearAllMocks();
  });

  describe("createSignupCode", () => {
    it("should create a signup code and return the raw code", async () => {
      mockedGenerateRandomDigitsCode.mockReturnValue("123456");
      mockedGetHashedDigitCode.mockResolvedValue("hashed123456");

      const email = "test@example.com";
      await expect(codeService.createSignupCode(email)).resolves.toBe("123456");

      expect(mockedGenerateRandomDigitsCode).toHaveBeenCalledTimes(1);
      expect(mockedGetHashedDigitCode).toHaveBeenCalledWith("123456");
      expect(Code.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email,
          codeHash: "hashed123456",
          type: "signup",
        }),
      );
    });

    it("should delete the email's older signup codes before creating one", async () => {
      await codeService.createSignupCode("test@example.com");

      expect(Code.destroy).toHaveBeenCalledWith({
        where: { email: "test@example.com", type: "signup" },
      });
      const [destroyedAt] = (Code.destroy as jest.Mock).mock
        .invocationCallOrder;
      const [createdAt] = (Code.create as jest.Mock).mock.invocationCallOrder;
      expect(destroyedAt).toBeLessThan(createdAt);
    });
  });

  describe("getLatestValidSignupCode", () => {
    it("should return latest valid signup code", async () => {
      const mockCode = { id: 1 };
      mockedCodeFindOne.mockResolvedValue(mockCode);

      const result =
        await codeService.getLatestValidSignupCode("test@example.com");

      expect(mockedCodeFindOne).toHaveBeenCalledWith({
        where: {
          email: "test@example.com",
          type: "signup",
          expiresAt: { [Op.gte]: expect.any(Date) },
        },
        order: [["createdAt", "DESC"]],
      });
      expect(result).toEqual({ id: 1 });
    });

    it("should return null if no code is found", async () => {
      mockedCodeFindOne.mockResolvedValue(null);

      const result =
        await codeService.getLatestValidSignupCode("test@example.com");

      expect(result).toBeNull();
    });
  });

  describe("createResetCode", () => {
    it("should create a reset code and return the raw code", async () => {
      mockedGenerateRandomHexCode.mockReturnValue("abc123");
      mockedGetHashedHexCode.mockReturnValue("hashedabc123");

      const email = "reset@example.com";
      const result = await codeService.createResetCode(email);

      expect(result).toBe("abc123");
      expect(mockedGenerateRandomHexCode).toHaveBeenCalledTimes(1);
      expect(mockedGetHashedHexCode).toHaveBeenCalledWith("abc123");
      expect(Code.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email,
          codeHash: "hashedabc123",
          type: "password_reset",
        }),
      );
    });
  });

  describe("deleteResetCodes", () => {
    it("should delete only the password reset codes of the email", async () => {
      await codeService.deleteResetCodes("reset@example.com");

      expect(Code.destroy).toHaveBeenCalledWith({
        where: { email: "reset@example.com", type: "password_reset" },
      });
    });
  });

  describe("findValidResetCodeRecord", () => {
    it("should find and return valid reset code record", async () => {
      const mockRecord = { id: 99 };
      mockedCodeFindOne.mockResolvedValue(mockRecord);
      mockedGetHashedHexCode.mockReturnValue("hashed123");

      const result = await codeService.findValidResetCodeRecord("123");

      expect(mockedGetHashedHexCode).toHaveBeenCalledWith("123");
      expect(mockedCodeFindOne).toHaveBeenCalledWith({
        where: {
          codeHash: "hashed123",
          expiresAt: { [Op.gt]: expect.any(Date) },
        },
      });
      expect(result).toBe(mockRecord);
    });

    it("should return null if no record found", async () => {
      mockedCodeFindOne.mockResolvedValue(null);
      mockedGetHashedHexCode.mockReturnValue("hashed456");

      const result = await codeService.findValidResetCodeRecord("456");

      expect(result).toBeNull();
    });
  });

  it.each(["createSignupCode", "createResetCode"] as const)(
    "%s should delete the expired codes of every email",
    async (create) => {
      await codeService[create]("test@example.com");

      expect(Code.destroy).toHaveBeenCalledWith({
        where: { expiresAt: { [Op.lt]: expect.any(Date) } },
      });
    },
  );
});
