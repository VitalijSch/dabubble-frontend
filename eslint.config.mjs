import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const NEXT_BUILD_OUTPUT = [".next/**", "out/**", "build/**", "next-env.d.ts"];
const TEST_REPORTS = ["coverage/**", "playwright-report/**", "test-results/**"];
const TEST_FILES = ["**/*.test.{ts,tsx}", "e2e/**/*.ts"];
const prettierMustComeLast = prettier;

const safetyChecksStayOn = {
  linterOptions: { noInlineConfig: true },
  rules: {
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-non-null-assertion": "error",
    "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
    "@typescript-eslint/ban-ts-comment": [
      "error",
      { "ts-expect-error": true, "ts-ignore": true, "ts-nocheck": true },
    ],
    "no-empty": ["error", { allowEmptyCatch: false }],
  },
};

const everyTestRuns = {
  files: TEST_FILES,
  rules: {
    "no-restricted-syntax": [
      "error",
      {
        selector:
          "CallExpression > MemberExpression.callee[property.name=/^(only|skip|todo|fixme)$/]",
        message: "Every test runs: no only, skip, todo or fixme.",
      },
    ],
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  safetyChecksStayOn,
  everyTestRuns,
  globalIgnores([...NEXT_BUILD_OUTPUT, ...TEST_REPORTS]),
  prettierMustComeLast,
]);

export default eslintConfig;
