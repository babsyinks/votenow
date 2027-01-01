import { defineConfig } from "eslint/config";
import globals from "globals";
import tsParser from "@typescript-eslint/parser";
import pluginTypeScript from "@typescript-eslint/eslint-plugin";
import pluginReact from "eslint-plugin-react";
import pluginReactHooks from "eslint-plugin-react-hooks";
import pluginImport from "eslint-plugin-import";
import pluginPrettier from "eslint-plugin-prettier";
import pluginJest from "eslint-plugin-jest";
import css from "@eslint/css";

/** A leading underscore, or taking a property out of the rest, says something is unused on purpose. */
const unusedVars = [
  "warn",
  {
    argsIgnorePattern: "^_",
    varsIgnorePattern: "^_",
    destructuredArrayIgnorePattern: "^_",
    ignoreRestSiblings: true,
  },
];

/** Prettier can't break up text, so lines that are long because of it are fine. */
const maxLen = [
  "error",
  {
    code: 100,
    ignoreUrls: true,
    ignoreRegExpLiterals: true,
    ignoreStrings: true,
    ignoreTemplateLiterals: true,
  },
];

export default defineConfig([
  // --- Generated output ---
  {
    ignores: [
      "**/dist/**",
      "**/coverage/**",
      "client/.react-router/**",
      "client/.wrangler/**",
    ],
  },

  // --- Client (React) ---
  {
    files: ["client/**/*.{ts,tsx,js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        project: "./client/tsconfig.json",
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      "@typescript-eslint": pluginTypeScript,
      react: pluginReact,
      "react-hooks": pluginReactHooks,
      import: pluginImport,
      prettier: pluginPrettier,
    },
    rules: {
      ...pluginTypeScript.configs.recommended.rules,
      "prettier/prettier": ["error", { endOfLine: "auto" }],
      semi: ["error", "always"],
      quotes: ["error", "double", { avoidEscape: true }],
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": unusedVars,
      "no-console": "off",
      "max-len": maxLen,
      "react/jsx-uses-react": "error",
      "react/jsx-uses-vars": "error",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "import/order": [
        "warn",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            ["parent", "sibling", "index"],
          ],
          "newlines-between": "always",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],
    },
    settings: {
      react: { version: "detect" },
    },
  },

  // --- Client config files, which tsconfig.json leaves out ---
  {
    files: ["client/*.{js,ts}"],
    languageOptions: { parserOptions: { project: null } },
  },

  // --- Server (Node) ---
  {
    files: ["server/**/*.ts"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parser: tsParser,
      parserOptions: {
        project: "./server/tsconfig.json",
      },
      globals: {
        ...globals.node,
      },
    },
    plugins: {
      "@typescript-eslint": pluginTypeScript,
      import: pluginImport,
      prettier: pluginPrettier,
    },
    rules: {
      ...pluginTypeScript.configs.recommended.rules,
      "prettier/prettier": ["error", { endOfLine: "auto" }],
      semi: ["error", "always"],
      quotes: ["error", "double", { avoidEscape: true }],
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": unusedVars,
      "no-console": "off",
      "max-len": maxLen,
      "import/order": [
        "warn",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            ["parent", "sibling", "index"],
          ],
          "newlines-between": "always",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],
    },
  },

  // --- Jest (tests) ---
  {
    files: ["**/*.{test,spec}.ts", "**/*.{test,spec}.tsx"],
    languageOptions: {
      globals: { ...globals.jest },
    },
    plugins: { jest: pluginJest },
    // Jest is only installed in server/, so its version can't be detected from here.
    settings: { jest: { version: 30 } },
    rules: {
      ...pluginJest.configs.recommended.rules,
      "jest/expect-expect": "warn",
      "jest/no-disabled-tests": "warn",
      "jest/no-identical-title": "error",
      "jest/require-top-level-describe": "off",
    },
  },

  // --- CSS ---
  {
    files: ["**/*.css"],
    plugins: { css },
    language: "css/css",
    rules: {},
  },
]);
