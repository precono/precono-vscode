import test from "node:test";
import assert from "node:assert/strict";
import * as fc from "fast-check";
import { documentSelectorFor, resolveLspCommand } from "../lib/config.js";

test("documentSelectorFor always targets Precono files and gates JSON selectors", () => {
  fc.assert(
    fc.property(fc.boolean(), (validateAllJson) => {
      const selectors = documentSelectorFor(validateAllJson);
      assert.ok(
        selectors.some(
          (selector) =>
            selector.scheme === "file" && selector.language === "precono-json",
        ),
      );
      assert.ok(
        selectors.some(
          (selector) =>
            selector.scheme === "untitled" && selector.language === "precono-json",
        ),
      );
      assert.equal(
        selectors.filter((selector) => selector.language === "json").length,
        validateAllJson ? 2 : 0,
      );
    }),
  );
});

test("resolveLspCommand returns an existing explicit path verbatim", () => {
  const segment = fc.constantFrom("bin", "opt", "precono", "lsp", "tools", "x1");
  const explicitPath = fc
    .array(segment, { minLength: 1, maxLength: 4 })
    .map((parts) => `/${parts.join("/")}`)
    .filter((value) => value.length > 1);
  fc.assert(
    fc.property(explicitPath, (path) => {
      const found = resolveLspCommand({
        configuredPath: path,
        platform: "darwin",
        env: {},
        existsSync: (candidate) => candidate === path,
      });
      assert.equal(found.command, path);
      assert.equal(found.error, null);

      const missing = resolveLspCommand({
        configuredPath: path,
        platform: "darwin",
        env: {},
        existsSync: () => false,
      });
      assert.equal(missing.command, null);
      assert.match(missing.error, /missing executable/);
    }),
  );
});
