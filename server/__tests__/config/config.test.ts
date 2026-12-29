import databaseCredentials from "../../config/config";

describe("Database config", () => {
  it("should export an object with development, test, and production keys", () => {
    expect(databaseCredentials).toHaveProperty("development");
    expect(databaseCredentials).toHaveProperty("test");
    expect(databaseCredentials).toHaveProperty("production");
  });

  it("should have correct development config", () => {
    expect(databaseCredentials.development).toEqual({
      username: "postgres",
      password: "postgres",
      database: "votingAppDB",
      host: "127.0.0.1",
      port: 5432,
      dialect: "postgres",
    });
  });

  it("takes the development host from DB_HOST when it is set", () => {
    process.env.DB_HOST = "postgres";
    jest.isolateModules(() => {
      const { default: config } = jest.requireActual("../../config/config");
      expect(config.development.host).toBe("postgres");
    });
    delete process.env.DB_HOST;
  });

  it("takes the development port from DB_PORT when it is set", () => {
    process.env.DB_PORT = "5433";
    jest.isolateModules(() => {
      const { default: config } = jest.requireActual("../../config/config");
      expect(config.development.port).toBe(5433);
    });
    delete process.env.DB_PORT;
  });

  it("should have correct test config", () => {
    expect(databaseCredentials.test).toEqual({
      username: "root",
      password: "test",
      database: "database_test",
      host: "127.0.0.1",
      dialect: "postgres",
    });
  });

  it("should have correct production config", () => {
    expect(databaseCredentials.production).toMatchObject({
      use_env_variable: "DATABASE_URL",
      dialect: "postgres",
      protocol: "postgres",
    });

    expect(databaseCredentials.production.dialectOptions).toHaveProperty("ssl");
    expect(databaseCredentials.production.dialectOptions.ssl).toMatchObject({
      require: true,
      rejectUnauthorized: false,
    });
  });
});
