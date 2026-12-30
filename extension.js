// VS Code extension: launches the precono-lsp language server over stdio.
"use strict";

const fs = require("node:fs");
const vscode = require("vscode");
const { LanguageClient, TransportKind } = require("vscode-languageclient/node");
const {
  documentSelectorFor,
  resolveLspCommand,
} = require("./lib/config.js");

let client;
const extraClients = [];

function createServerOptions(command) {
  return {
    command,
    args: [],
    transport: TransportKind.stdio,
  };
}

function startClient(context, command, documentSelector, id = "precono") {
  const languageClient = new LanguageClient(
    id,
    "Precono Language Server",
    createServerOptions(command),
    {
      documentSelector,
      outputChannel: vscode.window.createOutputChannel("Precono"),
    },
  );
  context.subscriptions.push(languageClient.start());
  return languageClient;
}

function activate(context) {
  const config = vscode.workspace.getConfiguration("precono");
  const resolution = resolveLspCommand({
    configuredPath: config.get("lspPath", "precono-lsp"),
    platform: process.platform,
    env: process.env,
    existsSync: (candidate) => fs.existsSync(candidate),
  });
  if (resolution.error) {
    vscode.window.showErrorMessage(resolution.error);
  } else {
    client = startClient(
      context,
      resolution.command,
      documentSelectorFor(config.get("validateAllJson", false)),
    );
  }

  const validateCurrent = vscode.commands.registerCommand(
    "precono.validateCurrentJson",
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showInformationMessage(
          "Precono: open a JSON document first.",
        );
        return;
      }
      const document = editor.document;
      const current = vscode.workspace.getConfiguration("precono");
      const currentResolution = resolveLspCommand({
        configuredPath: current.get("lspPath", "precono-lsp"),
        platform: process.platform,
        env: process.env,
        existsSync: (candidate) => fs.existsSync(candidate),
      });
      if (currentResolution.error) {
        vscode.window.showErrorMessage(currentResolution.error);
        return;
      }
      const selector = [{ scheme: document.uri.scheme, pattern: document.uri.fsPath }];
      const extra = startClient(
        context,
        currentResolution.command,
        selector,
        "precono-current-json",
      );
      extraClients.push(extra);
    },
  );
  context.subscriptions.push(validateCurrent);
}

function deactivate() {
  const clients = [client, ...extraClients].filter(Boolean);
  return Promise.all(clients.map((item) => item.stop())).then(() => undefined);
}

module.exports = { activate, deactivate, createServerOptions };
