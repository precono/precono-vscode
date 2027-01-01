import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import {
  PRECONO_LANGUAGE_ID,
  documentSelectorFor,
  resolveLspCommand,
} from "../lib/config.js";

const manifest = JSON.parse(readFileSync("package.json", "utf8"));

test("package manifest is a valid VS Code extension", () => {
  assert.equal(manifest.name, "precono-vscode");
  assert.equal(manifest.main, "./extension.js");
  assert.ok(existsSync(manifest.main));
  assert.equal(manifest.icon, "icon.png");
  assert.ok(existsSync(manifest.icon));
  assert.ok(manifest.engines.vscode.startsWith("^1."));
  assert.ok(manifest.activationEvents.includes("onLanguage:precono-json"));
  assert.ok(manifest.activationEvents.includes("onCommand:precono.validateCurrentJson"));
  assert.equal(manifest.contributes.configuration.properties["precono.lspPath"].default, "precono-lsp");
  assert.deepEqual(manifest.contributes.configuration.properties["precono.lspPath"].type, "string");
  assert.equal(manifest.contributes.configuration.properties["precono.validateAllJson"].default, false);
  const language = manifest.contributes.languages.find((item) => item.id === "precono-json");
  assert.ok(language);
  assert.deepEqual(language.filenamePatterns, ["*.precono.json"]);
  assert.deepEqual(language.filenames, ["precono.json"]);
  assert.ok(manifest.contributes.commands.some((item) => item.command === "precono.validateCurrentJson"));
});

test("extension wires the language client to precono-lsp", () => {
  const source = readFileSync("extension.js", "utf8");
  assert.match(source, /vscode-languageclient\/node/);
  assert.match(source, /precono-lsp/);
  assert.match(source, /quickfix|LanguageClient/);
  assert.match(source, /documentSelectorFor/);
  assert.match(source, /module\.exports\s*=\s*\{\s*activate,\s*deactivate,\s*createServerOptions/);
});

test("document selector targets Precono files by default and JSON only when opted in", () => {
  const selectors = documentSelectorFor(false);
  assert.ok(selectors.every((selector) => selector.language === PRECONO_LANGUAGE_ID));
  const allJson = documentSelectorFor(true);
  assert.ok(allJson.some((selector) => selector.language === "json"));
});

test("resolveLspCommand finds explicit, PATH and cargo-bin servers", () => {
  const explicit = resolveLspCommand({
    configuredPath: "/opt/bin/precono-lsp",
    platform: "darwin",
    env: {},
    existsSync: (candidate) => candidate === "/opt/bin/precono-lsp",
  });
  assert.equal(explicit.command, "/opt/bin/precono-lsp");

  const missingExplicit = resolveLspCommand({
    configuredPath: "/missing/precono-lsp",
    platform: "darwin",
    env: {},
    existsSync: () => false,
  });
  assert.equal(missingExplicit.command, null);
  assert.match(missingExplicit.error, /precono\.lspPath/);

  const onPath = resolveLspCommand({
    configuredPath: "precono-lsp",
    platform: "linux",
    env: { PATH: "/usr/bin:/opt/precono/bin" },
    existsSync: (candidate) => candidate === "/opt/precono/bin/precono-lsp",
  });
  assert.equal(onPath.command, "/opt/precono/bin/precono-lsp");

  const cargoBin = resolveLspCommand({
    configuredPath: "precono-lsp",
    platform: "win32",
    env: { PATH: "", USERPROFILE: "C:\\Users\\test" },
    existsSync: (candidate) => candidate.endsWith("precono-lsp.exe"),
  });
  assert.ok(cargoBin.command);
  assert.ok(cargoBin.command.includes(".cargo"));
});
