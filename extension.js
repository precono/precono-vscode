// VS Code extension: launches the precono-lsp language server over stdio.
"use strict";

const vscode = require("vscode");
const { LanguageClient, TransportKind } = require("vscode-languageclient/node");

let client;

function createServerOptions(command) {
  return {
    command,
    args: [],
    transport: TransportKind.stdio,
  };
}

function activate(context) {
  const config = vscode.workspace.getConfiguration("precono");
  const command = config.get("lspPath", "precono-lsp");
  client = new LanguageClient(
    "precono",
    "Precono Language Server",
    createServerOptions(command),
    {
      documentSelector: [
        { scheme: "file", language: "json" },
        { scheme: "untitled", language: "json" },
      ],
      outputChannel: vscode.window.createOutputChannel("Precono"),
    },
  );
  context.subscriptions.push(client.start());
}

function deactivate() {
  return client ? client.stop() : undefined;
}

module.exports = { activate, deactivate, createServerOptions };
