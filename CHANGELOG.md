# Changelog

## 0.1.1

- Automatic `precono-json` association for `*.precono.json` and `precono.json`;
  arbitrary JSON validation behind `precono.validateAllJson` or the
  `Precono: Validate Current JSON as Precono` command.
- `precono-lsp` discovery from `precono.lspPath`, `PATH` and `~/.cargo/bin`
  with actionable missing-binary errors.
- Release workflow publishing to the VS Code Marketplace and Open VSX when
  `VSCE_PAT`/`OVSX_PAT` secrets are configured.

## 0.1.0

- Initial release: Precono LSP client with diagnostics and fix code actions.
