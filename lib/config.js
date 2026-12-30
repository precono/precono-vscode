// Pure helpers shared by the extension and unit tests (no vscode import).

const path = require("node:path");

const PRECONO_LANGUAGE_ID = "precono-json";
const PRECONO_FILENAME_PATTERNS = ["*.precono.json"];
const PRECONO_FILENAMES = ["precono.json"];

function documentSelectorFor(validateAllJson) {
  const selectors = [
    { scheme: "file", language: PRECONO_LANGUAGE_ID },
    { scheme: "untitled", language: PRECONO_LANGUAGE_ID },
  ];
  if (validateAllJson) {
    selectors.push(
      { scheme: "file", language: "json" },
      { scheme: "untitled", language: "json" },
    );
  }
  return selectors;
}

function binaryCandidates(commandName, platform) {
  if (platform === "win32") {
    return [commandName + ".exe", commandName];
  }
  return [commandName];
}

function findOnPath(commandName, platform, env, existsSync) {
  const pathValue = env.PATH || env.Path || "";
  const separator = platform === "win32" ? ";" : ":";
  for (const directory of pathValue.split(separator)) {
    if (!directory) continue;
    for (const candidate of binaryCandidates(commandName, platform)) {
      const full = path.join(directory, candidate);
      if (existsSync(full)) return full;
    }
  }
  return null;
}

/**
 * Resolve the precono-lsp command.
 *
 * An explicit setting containing a path separator is checked directly.
 * Otherwise the executable is searched on PATH and in ~/.cargo/bin.
 * Returns { command, error } where exactly one is set.
 */
function resolveLspCommand({
  configuredPath,
  platform,
  env,
  existsSync,
}) {
  const setting = (configuredPath || "").trim() || "precono-lsp";
  const hasSeparator = setting.includes("/") || setting.includes("\\");
  if (hasSeparator || path.isAbsolute(setting)) {
    if (existsSync(setting)) {
      return { command: setting, error: null };
    }
    return {
      command: null,
      error: `Precono: precono.lspPath points to a missing executable: ${setting}. Install precono-lsp or update the setting.`,
    };
  }
  const found = findOnPath(setting, platform, env, existsSync);
  if (found) {
    return { command: found, error: null };
  }
  const home = env.HOME || env.USERPROFILE;
  if (home) {
    for (const candidate of binaryCandidates(setting, platform)) {
      const cargoBin = path.join(home, ".cargo", "bin", candidate);
      if (existsSync(cargoBin)) {
        return { command: cargoBin, error: null };
      }
    }
  }
  return {
    command: null,
    error: `Precono: cannot find ${setting}. Install it with "cargo install precono" or from a precono-rs release, or set precono.lspPath.`,
  };
}

module.exports = {
  PRECONO_LANGUAGE_ID,
  PRECONO_FILENAME_PATTERNS,
  PRECONO_FILENAMES,
  documentSelectorFor,
  resolveLspCommand,
};
