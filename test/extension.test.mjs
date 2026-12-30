import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const manifest = JSON.parse(readFileSync("package.json", "utf8"));

test("package manifest is a valid VS Code extension", () => {
  assert.equal(manifest.name, "precono-vscode");
  assert.equal(manifest.main, "./extension.js");
  assert.ok(existsSync(manifest.main));
  assert.ok(manifest.engines.vscode.startsWith("^1."));
  assert.ok(manifest.activationEvents.includes("onLanguage:json"));
  assert.equal(manifest.contributes.configuration.properties["precono.lspPath"].default, "precono-lsp");
  assert.deepEqual(manifest.contributes.configuration.properties["precono.lspPath"].type, "string");
});

test("extension wires the language client to precono-lsp", () => {
  const source = readFileSync("extension.js", "utf8");
  assert.match(source, /vscode-languageclient\/node/);
  assert.match(source, /precono-lsp/);
  assert.match(source, /quickfix|LanguageClient/);
  assert.match(source, /module\.exports\s*=\s*\{\s*activate,\s*deactivate/);
});
