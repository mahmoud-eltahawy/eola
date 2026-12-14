// Helix 25.07 cannot use TypeScript 7's LSP directly:
//   * it ignores `client/registerCapability`, which TS7 waits for before linting, and
//   * it predates pull diagnostics, while TS7 reports file errors via `textDocument/diagnostic`.
// This wrapper answers registration requests, converts TS7's pull diagnostics to the
// `publishDiagnostics` notifications Helix understands, and forwards everything else.
import { spawn } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const debugLog = process.env.TS7_LSP_WRAPPER_DEBUG;
const log = (message) => {
  if (debugLog) appendFileSync(debugLog, `${new Date().toISOString()} ${message}\n`);
};

const child = spawn('bunx', ['tsc', '--lsp', '--stdio'], {
  stdio: ['pipe', 'pipe', 'pipe'],
});

function writeFrame(stream, message) {
  const body = Buffer.from(JSON.stringify(message), 'utf8');
  stream.write(Buffer.concat([Buffer.from(`Content-Length: ${body.length}\r\n\r\n`, 'ascii'), body]));
}

class FrameDecoder {
  constructor(onMessage) {
    this.buffer = Buffer.alloc(0);
    this.onMessage = onMessage;
  }

  push(chunk) {
    this.buffer = this.buffer.length === 0 ? chunk : Buffer.concat([this.buffer, chunk]);
    for (;;) {
      const headerEnd = this.buffer.indexOf('\r\n\r\n');
      if (headerEnd < 0) return;
      const header = this.buffer.subarray(0, headerEnd).toString('ascii');
      const match = /content-length:\s*(\d+)/i.exec(header);
      if (!match) throw new Error(`Invalid LSP header: ${header}`);
      const length = Number(match[1]);
      const bodyStart = headerEnd + 4;
      if (this.buffer.length < bodyStart + length) return;
      const body = this.buffer.subarray(bodyStart, bodyStart + length);
      this.buffer = this.buffer.subarray(bodyStart + length);
      this.onMessage(JSON.parse(body.toString('utf8')));
    }
  }
}

const openDocuments = new Map();
const pendingTimers = new Map();
const pendingRequests = new Map();
let initializeId;
let nextRequestId = 1;

function requestDiagnostics(uri) {
  const document = openDocuments.get(uri);
  if (!document) return;
  log(`request diagnostics ${uri}@${document.version}`);
  const id = `ts7-wrapper-${nextRequestId++}`;
  pendingRequests.set(id, { uri, version: document.version });
  writeFrame(child.stdin, {
    jsonrpc: '2.0',
    id,
    method: 'textDocument/diagnostic',
    params: { textDocument: { uri } },
  });
}

function scheduleDiagnostics(uri) {
  const previous = pendingTimers.get(uri);
  if (previous) clearTimeout(previous);
  pendingTimers.set(uri, setTimeout(() => {
    pendingTimers.delete(uri);
    requestDiagnostics(uri);
  }, 150));
}

const fromClient = new FrameDecoder((message) => {
  if (message.method === 'initialize') initializeId = message.id;

  const params = message.params;
  if (message.method === 'textDocument/didOpen' && params?.textDocument) {
    openDocuments.set(params.textDocument.uri, { version: params.textDocument.version });
    scheduleDiagnostics(params.textDocument.uri);
  } else if (message.method === 'textDocument/didChange' && params?.textDocument) {
    const document = openDocuments.get(params.textDocument.uri);
    openDocuments.set(params.textDocument.uri, { version: params.textDocument.version });
    if (document) scheduleDiagnostics(params.textDocument.uri);
  } else if (message.method === 'textDocument/didSave' && params?.textDocument) {
    scheduleDiagnostics(params.textDocument.uri);
  } else if (message.method === 'textDocument/didClose' && params?.textDocument) {
    const uri = params.textDocument.uri;
    const timer = pendingTimers.get(uri);
    if (timer) clearTimeout(timer);
    pendingTimers.delete(uri);
    openDocuments.delete(uri);
    writeFrame(process.stdout, {
      jsonrpc: '2.0',
      method: 'textDocument/publishDiagnostics',
      params: { uri, diagnostics: [] },
    });
  }

  writeFrame(child.stdin, message);
});

const fromServer = new FrameDecoder((message) => {
  if (message.method === 'client/registerCapability' && message.id !== undefined) {
    log('answered client/registerCapability');
    writeFrame(child.stdin, { jsonrpc: '2.0', id: message.id, result: null });
    return;
  }

  if (message.id === initializeId && message.result?.capabilities) {
    // Helix 25.07 only understands pushed diagnostics; hide TS7's pull capability.
    delete message.result.capabilities.diagnosticProvider;
  }

  const requested = pendingRequests.get(message.id);
  if (requested) {
    pendingRequests.delete(message.id);
    const current = openDocuments.get(requested.uri);
    if (!current || current.version !== requested.version) return;
    log(`publish ${requested.uri}: ${message.result?.items?.length ?? 0} diagnostic(s)`);
    writeFrame(process.stdout, {
      jsonrpc: '2.0',
      method: 'textDocument/publishDiagnostics',
      params: {
        uri: requested.uri,
        diagnostics: message.result?.kind === 'full' ? (message.result.items ?? []) : [],
      },
    });
    return;
  }

  writeFrame(process.stdout, message);
});

child.stdout.on('data', (chunk) => fromServer.push(chunk));
child.stderr.on('data', (chunk) => process.stderr.write(chunk));
process.stdin.on('data', (chunk) => fromClient.push(chunk));
process.stdin.on('end', () => child.stdin.end());

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}
child.on('exit', (code, signal) => {
  for (const timer of pendingTimers.values()) clearTimeout(timer);
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
