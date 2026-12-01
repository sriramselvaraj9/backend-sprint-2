import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  checkEnvVariables,
  validateEnvironment,
  requiredEnvVars,
} from "../dist/index.js";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const cjs = require("../dist/index.cjs");

describe("shared-env-validator local tests", () => {
  describe("ESM exports", () => {
    it("should pass when all required environment variables are present and valid", () => {
      const validEnv = {
        NEXT_PUBLIC_API_URL: "http://localhost:8000",
        NEXT_PUBLIC_FILM_UI_URL: "http://localhost:8000/ui/films",
        NODE_ENV: "production",
      };

      const result = checkEnvVariables(validEnv);
      assert.equal(result.valid, true);
      assert.deepEqual(result.missing, []);
    });

    it("should fail and report when one required variable is missing", () => {
      const env = {
        NEXT_PUBLIC_FILM_UI_URL: "http://localhost:8000/ui/films",
        NODE_ENV: "production",
      };

      const result = checkEnvVariables(env);
      assert.equal(result.valid, false);
      assert.deepEqual(result.missing, ["NEXT_PUBLIC_API_URL"]);
    });

    it("should fail and report when multiple required variables are missing", () => {
      const env = {};

      const result = checkEnvVariables(env);
      assert.equal(result.valid, false);
      assert.equal(result.missing.length, 3);
      assert.ok(result.missing.includes("NEXT_PUBLIC_API_URL"));
      assert.ok(result.missing.includes("NEXT_PUBLIC_FILM_UI_URL"));
      assert.ok(result.missing.includes("NODE_ENV"));
    });

    it("should treat empty and whitespace-only strings as missing", () => {
      const env = {
        NEXT_PUBLIC_API_URL: "",
        NEXT_PUBLIC_FILM_UI_URL: "   ",
        NODE_ENV: "production",
      };

      const result = checkEnvVariables(env);
      assert.equal(result.valid, false);
      assert.equal(result.missing.length, 2);
      assert.ok(result.missing.includes("NEXT_PUBLIC_API_URL"));
      assert.ok(result.missing.includes("NEXT_PUBLIC_FILM_UI_URL"));
    });

    it("should support validateEnvironment alias", () => {
      const validEnv = {
        NEXT_PUBLIC_API_URL: "http://localhost:8000",
        NEXT_PUBLIC_FILM_UI_URL: "http://localhost:8000/ui/films",
        NODE_ENV: "production",
      };

      const result = validateEnvironment(validEnv);
      assert.equal(result.valid, true);
    });

    it("should support custom required variable list", () => {
      const customEnv = {
        CUSTOM_KEY: "value",
      };

      const result = checkEnvVariables(customEnv, ["CUSTOM_KEY", "OTHER_KEY"]);
      assert.equal(result.valid, false);
      assert.deepEqual(result.missing, ["OTHER_KEY"]);
    });
  });

  describe("CommonJS exports", () => {
    it("should work identically when imported via CJS require", () => {
      assert.equal(typeof cjs.checkEnvVariables, "function");
      assert.equal(typeof cjs.validateEnvironment, "function");
      assert.ok(Array.isArray(cjs.requiredEnvVars));

      const validEnv = {
        NEXT_PUBLIC_API_URL: "http://localhost:8000",
        NEXT_PUBLIC_FILM_UI_URL: "http://localhost:8000/ui/films",
        NODE_ENV: "production",
      };
      const result = cjs.checkEnvVariables(validEnv);
      assert.equal(result.valid, true);
      assert.deepEqual(result.missing, []);
    });
  });
});
