const ES_MODULES =
  "htmlparser2|domhandler|domutils|dom-serializer|domelementtype|entities";

/** @type {import('jest').Config} */
module.exports = {
  rootDir: ".",
  testEnvironment: "node",
  coverageProvider: "v8",
  transform: {
    // sanitize-html needs these packages, which are only published as ES modules
    [`/node_modules/(${ES_MODULES})/.+\\.js$`]: [
      "ts-jest",
      { tsconfig: { allowJs: true, isolatedModules: true, module: "commonjs" } },
    ],
    "^.+\\.[tj]s$": "ts-jest",
  },
  transformIgnorePatterns: [`/node_modules/(?!(${ES_MODULES})/)`],
  moduleFileExtensions: ["ts", "js", "json"],
  testMatch: ["<rootDir>/__tests__/**/*.test.ts", "<rootDir>/__tests__/**/*.spec.ts"],
  collectCoverageFrom: [
    "**/*.ts",
    "!**/node_modules/**",
    "!**/dist/**",
    "!**/coverage/**",
    "!models/index.ts",
    "!migrations/**",
  ],
};
