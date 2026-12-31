import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

test("generate-sbom is deterministic and includes lockfile components", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "precono-vscode-sbom-"));
  try {
    const one = path.join(dir, "one.json");
    const two = path.join(dir, "two.json");
    for (const output of [one, two]) {
      execFileSync(
        process.execPath,
        [
          path.join(root, "scripts", "generate-sbom.mjs"),
          path.join(root, "package.json"),
          path.join(root, "package-lock.json"),
          output,
        ],
        { stdio: "pipe" },
      );
    }
    assert.equal(fs.readFileSync(one, "utf8"), fs.readFileSync(two, "utf8"));
    const document = JSON.parse(fs.readFileSync(one, "utf8"));
    assert.equal(document.bomFormat, "CycloneDX");
    assert.equal(document.specVersion, "1.5");
    assert.equal(document.metadata.component.name, "precono-vscode");
    assert.match(document.metadata.component.purl, /^pkg:npm\/precono-vscode@/);
    assert.ok(
      document.components.some(
        (component) => component.name === "vscode-languageclient",
      ),
    );
    assert.ok(
      document.dependencies[0].dependsOn.some((ref) =>
        ref.startsWith("pkg:npm/vscode-languageclient@"),
      ),
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
