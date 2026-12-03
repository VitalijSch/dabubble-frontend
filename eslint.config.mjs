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

const AUTH = "src/features/auth";
const AUTH_FLOWS = [
  "login",
  "log-out",
  "sign-up",
  "password-reset",
  "verify-email",
  "confirm-email-change",
];
const AUTH_CARD = "card";
const AUTH_BASICS = ["form", "session"];

const anotherFeatureOnlyThroughItsIndex = {
  regex: "^@/features/[^/]+/",
  message: "Import another feature only through its index.ts.",
};

function forbidImportsFrom(folders, message) {
  return { regex: `^\\.\\./(${folders.join("|")})/`, message };
}

function forbidLayers(layers, message) {
  return { regex: `^(@/|(\\.\\./)+)(${layers.join("|")})(/|$)`, message };
}

function restrictImports(folders, patterns) {
  return {
    files: folders.map((folder) => `${folder}/**/*.{ts,tsx}`),
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [anotherFeatureOnlyThroughItsIndex, ...patterns] },
      ],
    },
  };
}

const insideAuth = (folders) => folders.map((folder) => `${AUTH}/${folder}`);

const featuresMeetOnlyThroughTheirIndex = restrictImports(["src", "e2e"], []);

const componentsNameNoDomain = restrictImports(
  ["src/components"],
  [
    forbidLayers(
      ["app", "features"],
      "components names no domain and imports neither app nor a feature (ADR 0006).",
    ),
  ],
);

const libIsTheLowestLayer = restrictImports(
  ["src/lib"],
  [
    forbidLayers(
      ["app", "features", "components"],
      "lib is the lowest layer and imports neither app, a feature nor components (ADR 0006).",
    ),
  ],
);

const authFlowsStayApart = restrictImports(insideAuth(AUTH_FLOWS), [
  forbidImportsFrom(
    AUTH_FLOWS,
    "An auth flow never imports another flow. Move what both need into form, session or card.",
  ),
]);

const authCardServesEveryFlow = restrictImports(insideAuth([AUTH_CARD]), [
  forbidImportsFrom(AUTH_FLOWS, "The auth card is shared by every flow and imports none of them."),
]);

const authBasicsServeEveryFlow = restrictImports(insideAuth(AUTH_BASICS), [
  forbidImportsFrom(
    [...AUTH_FLOWS, AUTH_CARD],
    "form and session are shared by every auth flow and import neither a flow nor the card.",
  ),
]);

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
  featuresMeetOnlyThroughTheirIndex,
  componentsNameNoDomain,
  libIsTheLowestLayer,
  authFlowsStayApart,
  authCardServesEveryFlow,
  authBasicsServeEveryFlow,
  globalIgnores([...NEXT_BUILD_OUTPUT, ...TEST_REPORTS]),
  prettierMustComeLast,
]);

export default eslintConfig;
