"use strict";

const assert = require("node:assert/strict");
const fc = require("fast-check");
const { documentSelectorFor, resolveLspCommand } = require("../lib/config.js");

function checkDocumentSelector() {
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
}

function checkResolveLspCommand() {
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
}

module.exports = { checkDocumentSelector, checkResolveLspCommand };
