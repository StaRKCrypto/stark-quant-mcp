#!/usr/bin/env node
// stark-quant-mcp — zero-dependency stdio <-> Streamable HTTP bridge for the
// StaRK Quant Data MCP server (https://stark-quant-api.pages.dev/mcp).
// Lets stdio-only MCP clients (e.g. older Claude Desktop builds) use the remote server.
//
// Optional env:
//   STARK_MCP_URL  override endpoint (default https://stark-quant-api.pages.dev/mcp)
//   STARK_API_KEY  StaRK Pro Pass key (STARK-PRO-...), sent as X-API-Key for full datasets

import readline from "node:readline";

const ENDPOINT = process.env.STARK_MCP_URL || "https://stark-quant-api.pages.dev/mcp";
const API_KEY = process.env.STARK_API_KEY || "";

const send = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");

async function forward(msg) {
  const headers = { "content-type": "application/json", accept: "application/json, text/event-stream" };
  if (API_KEY) headers["x-api-key"] = API_KEY;
  const res = await fetch(ENDPOINT, { method: "POST", headers, body: JSON.stringify(msg) });
  if (res.status === 202 || res.status === 204) return null;
  const text = await res.text();
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("text/event-stream")) {
    const data = text.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("");
    return data ? JSON.parse(data) : null;
  }
  return text ? JSON.parse(text) : null;
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
let pending = 0;
let closed = false;
const maybeExit = () => { if (closed && pending === 0) process.exit(0); };

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let msg;
  try { msg = JSON.parse(trimmed); } catch {
    send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }
  pending++;
  try {
    const out = await forward(msg);
    if (out !== null && out !== undefined) send(out);
  } catch (e) {
    const id = msg && !Array.isArray(msg) ? msg.id : null;
    if (id !== undefined && id !== null) send({ jsonrpc: "2.0", id, error: { code: -32000, message: "Upstream MCP request failed: " + (e && e.message || e) } });
  } finally {
    pending--;
    maybeExit();
  }
});
rl.on("close", () => { closed = true; maybeExit(); });
