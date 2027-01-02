# Precono for VS Code

VS Code extension that connects the editor to the
[`precono-lsp`](https://github.com/precono/precono-rs) language server:

- validates open Precono documents (`*.precono.json`, `precono.json`) with
  canonical CLI document-target detection and reports schema violations at
  their source ranges;
- uses LSP 3.18 pull diagnostics (`textDocument/diagnostic` and
  `workspace/diagnostic`) with incremental document sync when the VS Code
  language client negotiates them;
- offers `quickfix` code actions built from `Diagnostic.fix.edits`, with safe
  fixes marked preferred.

## Requirements

Install `precono-lsp` and make it available on `PATH`, or set
`precono.lspPath` in settings to its path. The extension also searches
`~/.cargo/bin`. Prebuilt binaries are attached to
[precono-rs releases](https://github.com/precono/precono-rs/releases)
(`precono-<version>-<target>.tar.gz`), or install with `cargo install precono`.

## Install the extension

From the Visual Studio Marketplace or Open VSX, search for **Precono**
(`precono.precono-vscode`), or download the `.vsix` attached to
[precono-vscode releases](https://github.com/precono/precono-vscode/releases):

```sh
code --install-extension precono-vscode-0.3.0.vsix
```

## Language association

Precono files are automatically associated with the `precono-json` language
when their name is `precono.json` or ends with `.precono.json` (for example
`diagnostic.precono.json`). Other JSON files are left alone by default. Use
the command **Precono: Validate Current JSON as Precono** or enable
`precono.validateAllJson` to validate arbitrary JSON files as Precono.

## Settings

| Setting | Default | Description |
|---|---|---|
| `precono.lspPath` | `precono-lsp` | Path to the `precono-lsp` executable, or a bare command name searched on `PATH` and in `~/.cargo/bin`. |
| `precono.validateAllJson` | `false` | Also validate all JSON documents as Precono (legacy behaviour). |

## Releasing

The release workflow attaches the VSIX, a deterministic CycloneDX 1.5
`sbom.json`, a `SHA256SUMS` manifest and build-provenance attestations to the
GitHub release. It publishes to the Visual Studio Marketplace via OIDC trusted
publishing (with `VSCE_PAT` as fallback) and to Open VSX via OIDC trusted
publishing (or `OVSX_PAT`). Configure a trusted publisher for
`precono/precono-vscode` and the Release workflow in each registry; missing
publisher configuration is reported as a warning without failing the release.

## Development

```sh
npm install
npm test
npm run package   # produces precono-vscode-0.3.0.vsix
```

## License

MIT
