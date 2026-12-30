# Precono for VS Code

VS Code extension that connects the editor to the
[`precono-lsp`](https://github.com/precono/precono-rs) language server:

- validates open JSON documents as Precono messages with the canonical CLI
  document-target detection and reports schema violations at their source
  ranges;
- uses LSP 3.18 pull diagnostics (`textDocument/diagnostic` and
  `workspace/diagnostic`) with incremental document sync when the VS Code
  language client negotiates them;
- offers `quickfix` code actions built from `Diagnostic.fix.edits`, with safe
  fixes marked preferred.

## Requirements

Install `precono-lsp` and make it available on `PATH`, or set
`precono.lspPath` in settings to its absolute path. Prebuilt binaries are
attached to [precono-rs releases](https://github.com/precono/precono-rs/releases)
(`precono-<version>-<target>.tar.gz`), or install with `cargo install precono`.

## Install the extension

Download the `.vsix` attached to
[precono-vscode releases](https://github.com/precono/precono-vscode/releases)
and install it:

```sh
code --install-extension precono-vscode-0.1.0.vsix
```

## Settings

| Setting | Default | Description |
|---|---|---|
| `precono.lspPath` | `precono-lsp` | Path to the `precono-lsp` executable. |

## Development

```sh
npm install
npm test
npm run package   # produces precono-vscode-0.1.0.vsix
```

## License

MIT
