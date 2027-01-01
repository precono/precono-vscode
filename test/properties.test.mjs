import test from "node:test";
import {
  checkDocumentSelector,
  checkResolveLspCommand,
} from "./fuzz-helpers.js";

test("documentSelectorFor always targets Precono files and gates JSON selectors", () => {
  checkDocumentSelector();
});

test("resolveLspCommand returns an existing explicit path verbatim", () => {
  checkResolveLspCommand();
});
