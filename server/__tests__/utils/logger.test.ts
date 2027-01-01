import path from "path";

import type * as Winston from "winston";

jest.mock("fs");

jest.mock("winston", () => {
  const actual = jest.requireActual("winston");

  class ConsoleStub {
    constructor(opts: object) {
      Object.assign(this, opts, { __isStub: true });
    }
  }

  return {
    ...actual,
    transports: {
      ...actual.transports,
      Console: ConsoleStub,
    },
    createLogger: jest.fn().mockReturnValue({
      info: jest.fn(),
      error: jest.fn(),
      transports: [],
    }),
    format: {
      ...actual.format,
      combine: jest.fn((...args) => args),
      timestamp: jest.fn(() => "timestamp()"),
      printf: jest.fn((fn) => fn),
      errors: jest.fn(() => "errors()"),
      json: jest.fn(() => "json()"),
    },
  };
});

jest.mock("winston-daily-rotate-file", () => {
  return jest.fn().mockImplementation(function DailyRotateFile(
    this: object,
    opts,
  ) {
    Object.assign(this, opts, { __isStub: true });
  });
});

describe("logger", () => {
  let fs: { existsSync: jest.Mock; mkdirSync: jest.Mock };
  let winston: typeof Winston;
  let DailyRotateFile: jest.Mock;
  const logDirPath = path.join(__dirname, "..", "..", "logs");

  beforeEach(() => {
    jest.resetModules();
    fs = jest.requireMock("fs");
    winston = jest.requireMock("winston");
    DailyRotateFile = jest.requireMock("winston-daily-rotate-file");
  });

  it("should create the log directory if it does not exist", async () => {
    fs.existsSync.mockReturnValue(false);

    await import("../../utils/logger");

    expect(fs.existsSync).toHaveBeenCalledWith(logDirPath);
    expect(fs.mkdirSync).toHaveBeenCalledWith(logDirPath);
  });

  it("should not create the log directory if it exists", async () => {
    fs.existsSync.mockReturnValue(true);

    await import("../../utils/logger");

    expect(fs.existsSync).toHaveBeenCalledWith(logDirPath);
    expect(fs.mkdirSync).not.toHaveBeenCalled();
  });

  it("should configure the logger with correct transports and format in development", async () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "development";
    fs.existsSync.mockReturnValue(true);

    await import("../../utils/logger");

    expect(winston.createLogger).toHaveBeenCalledWith(
      expect.objectContaining({
        level: "info",
        format: ["timestamp()", "errors()", expect.any(Function)],
        transports: expect.arrayContaining([
          expect.any(winston.transports.Console),
          expect.any(DailyRotateFile),
          expect.any(DailyRotateFile),
        ]),
        exitOnError: false,
      }),
    );
    expect(DailyRotateFile).toHaveBeenCalledTimes(2);

    process.env.NODE_ENV = originalEnv;
  });

  it("should configure the logger with correct transports and format in production", async () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    fs.existsSync.mockReturnValue(true);

    await import("../../utils/logger");

    expect(winston.createLogger).toHaveBeenCalledWith(
      expect.objectContaining({
        level: "info",
        format: ["timestamp()", "errors()", "json()"],
        transports: expect.arrayContaining([
          expect.any(winston.transports.Console),
          expect.any(DailyRotateFile),
          expect.any(DailyRotateFile),
        ]),
        exitOnError: false,
      }),
    );
    expect(DailyRotateFile).toHaveBeenCalledTimes(2);

    process.env.NODE_ENV = originalEnv;
  });

  it("should expose info and error methods", async () => {
    fs.existsSync.mockReturnValue(true);

    const { default: logger } = await import("../../utils/logger");

    logger.info("Test info");
    logger.error("Test error");

    expect(logger.info).toHaveBeenCalledWith("Test info");
    expect(logger.error).toHaveBeenCalledWith("Test error");
  });

  it("should use the custom devFormat in development", async () => {
    const loggerModule = await import("../../utils/logger");
    // The winston mock returns the formatting function itself.
    const devFormat = loggerModule.devFormat as unknown as (
      info: object,
    ) => string;

    const logMessage = devFormat({
      level: "info",
      message: "Test message",
      timestamp: "2025-08-11 10:00:00",
    });

    expect(logMessage).toBe("2025-08-11 10:00:00 [INFO] Test message");

    const error = new Error("Boom");
    const errorLog = devFormat({
      level: "error",
      message: error.message,
      stack: error.stack,
      timestamp: "2025-08-11 10:05:00",
    });

    expect(errorLog).toContain(error.stack?.split("\n")[0]);
  });
});
