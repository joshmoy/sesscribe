import type { Config } from "jest";

const config: Config = {
  moduleFileExtensions: ["js", "json", "ts"],
  rootDir: ".",
  testEnvironment: "node",
  testRegex: ".*\\.spec\\.ts$",
  transform: {
    "^.+\\.(t|j)s$": "ts-jest",
  },
  moduleNameMapper: {
    "^@sesscribe/common$": "<rootDir>/libs/common/src",
    "^@sesscribe/config$": "<rootDir>/libs/config/src",
    "^@sesscribe/database$": "<rootDir>/libs/database/src",
    "^@sesscribe/domain$": "<rootDir>/libs/domain/src",
    "^@sesscribe/integrations$": "<rootDir>/libs/integrations/src",
    "^@sesscribe/queues$": "<rootDir>/libs/queues/src",
    "^@sesscribe/auth$": "<rootDir>/libs/auth/src",
    "^@sesscribe/logging$": "<rootDir>/libs/logging/src"
  },
  collectCoverageFrom: ["apps/**/*.ts", "libs/**/*.ts"],
  coverageDirectory: "coverage",
};

export default config;
