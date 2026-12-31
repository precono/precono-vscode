#!/usr/bin/env node
// Generates a deterministic CycloneDX 1.5 SBOM from package.json/package-lock.json.
import fs from "node:fs";
import path from "node:path";

const packagePath = process.argv[2] ?? "package.json";
const lockPath = process.argv[3] ?? "package-lock.json";
const outputPath = process.argv[4] ?? "sbom.json";

const pkg = JSON.parse(fs.readFileSync(packagePath, "utf8"));
const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
const rootRef = `pkg:npm/${pkg.name}@${pkg.version}`;

const components = [];
const refs = new Map();
for (const [key, entry] of Object.entries(lock.packages ?? {})) {
  if (!key.startsWith("node_modules/")) {
    continue;
  }
  const name = key.slice("node_modules/".length);
  if (!entry.version) {
    continue;
  }
  const ref = `pkg:npm/${name}@${entry.version}`;
  refs.set(name, ref);
  components.push({
    type: "library",
    "bom-ref": ref,
    name,
    version: entry.version,
    purl: ref,
    scope: entry.dev ? "optional" : "required",
  });
}
components.sort((a, b) => a["bom-ref"].localeCompare(b["bom-ref"]));

const direct = [
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.optionalDependencies ?? {}),
  ...Object.keys(pkg.devDependencies ?? {}),
];
const dependsOn = [...new Set(direct.map((name) => refs.get(name)).filter(Boolean))].sort();

const document = {
  bomFormat: "CycloneDX",
  specVersion: "1.5",
  version: 1,
  metadata: {
    tools: {
      components: [
        { type: "application", name: "precono-sbom-generator", version: "1.0.0" },
      ],
    },
    component: {
      type: "application",
      "bom-ref": rootRef,
      name: pkg.name,
      version: pkg.version,
      purl: rootRef,
      licenses: [{ license: { id: pkg.license ?? "MIT" } }],
    },
  },
  components,
  dependencies: [{ ref: rootRef, dependsOn }],
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(document, null, 2)}\n`, "utf8");
console.log(`wrote ${outputPath} (${rootRef})`);
