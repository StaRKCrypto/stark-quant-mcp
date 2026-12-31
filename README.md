# StaRK Quant Data MCP Server

Live crypto market data for AI agents — **Hyperliquid whale positions**, **perp funding spreads across six venues**, and **Polymarket edge markets** — over the [Model Context Protocol](https://modelcontextprotocol.io) and a simple REST API.

- **MCP endpoint (Streamable HTTP):** `https://stark-quant-api.pages.dev/mcp`
- **Developer portal + live playground:** https://stark-quant-api.pages.dev
- **REST base URL:** `https://stark-quant-api.pages.dev/v1`

Every response is fetched fresh from live upstream feeds. No mock or sample data.

<p align="center">
  <img src="assets/dashboard.png" alt="StaRK Quant API developer portal and MCP playground" width="900">
</p>

## Glama listing

[![StaRK Quant Data MCP Server on Glama](https://glama.ai/mcp/servers/StaRKCrypto/stark-quant-mcp/badges/score.svg)](https://glama.ai/mcp/servers/StaRKCrypto/stark-quant-mcp)

The server is listed on Glama: https://glama.ai/mcp/servers/StaRKCrypto/stark-quant-mcp. There you can browse its tools, check its quality score, and test it online with the [MCP Inspector](https://glama.ai/mcp/inspector) before installing it.

## Tools

| Tool | What it returns |
|---|---|
| `get_whale_positions` | Live open Hyperliquid perpetual positions of the 3 WhaleMirror tracked whale wallets: side, size, entry, notional, unrealized PnL, leverage, liquidation price. |
| `get_funding_spreads` | Live funding-rate spreads across Hyperliquid, Lighter, dYdX, Binance, Bybit and BingX, normalized to hourly rates and ranked by net APR after fees. |
| `get_polymarket_edges` | Live high-probability Polymarket markets (85%–98.5%) with liquidity ≥ $20K and tight spreads: probability, best bid/ask, entry price, return to resolution, liquidity, end date. |

Each tool accepts optional arguments:

- `limit` (integer) — max rows to return. Free tier is capped at 5 (per wallet for whales).
- `api_key` (string) — a StaRK Pro Pass key (`STARK-PRO-...`) for the full dataset. You can also send it as the `X-API-Key` HTTP header.

## Install

### Cursor

Add to `~/.cursor/mcp.json` (or project `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "stark-quant": {
      "url": "https://stark-quant-api.pages.dev/mcp"
    }
  }
}
```

### Windsurf

Add to `~/.codeium/windsurf/mcp_config.json` (Windows: `%USERPROFILE%\.codeium\windsurf\mcp_config.json`). Note Windsurf names the remote URL field `serverUrl`, not `url`:

```json
{
  "mcpServers": {
    "stark-quant": {
      "serverUrl": "https://stark-quant-api.pages.dev/mcp"
    }
  }
}
```

Or use the local stdio bridge (Node.js ≥ 18):

```json
{
  "mcpServers": {
    "stark-quant": {
      "command": "npx",
      "args": ["-y", "stark-quant-mcp"]
    }
  }
}
```

### Cline

Open the MCP Servers panel in VS Code, choose **Configure MCP Servers**, and add to `cline_mcp_settings.json`. The `type` field is required — without it Cline falls back to the legacy SSE transport:

```json
{
  "mcpServers": {
    "stark-quant": {
      "type": "streamableHttp",
      "url": "https://stark-quant-api.pages.dev/mcp"
    }
  }
}
```

Or use the local stdio bridge (Node.js ≥ 18):

```json
{
  "mcpServers": {
    "stark-quant": {
      "command": "npx",
      "args": ["-y", "stark-quant-mcp"]
    }
  }
}
```

### Roo Code

Add to the global `mcp_settings.json` (via **Edit Global MCP** in the MCP settings view) or to a project `.roo/mcp.json`. Roo Code spells the transport `streamable-http` (hyphenated, unlike Cline):

```json
{
  "mcpServers": {
    "stark-quant": {
      "type": "streamable-http",
      "url": "https://stark-quant-api.pages.dev/mcp"
    }
  }
}
```

Or use the local stdio bridge (Node.js ≥ 18):

```json
{
  "mcpServers": {
    "stark-quant": {
      "command": "npx",
      "args": ["-y", "stark-quant-mcp"]
    }
  }
}
```

### Codex CLI

```bash
codex mcp add stark-quant --url https://stark-quant-api.pages.dev/mcp
```

Or add to `~/.codex/config.toml` directly:

```toml
[mcp_servers.stark-quant]
url = "https://stark-quant-api.pages.dev/mcp"
```

Or use the local stdio bridge (Node.js ≥ 18):

```bash
codex mcp add stark-quant -- npx -y stark-quant-mcp
```

### Claude Code

```bash
claude mcp add --transport http stark-quant https://stark-quant-api.pages.dev/mcp
```

### Claude Desktop

Claude Desktop launches local stdio servers, so use the bundled bridge (Node.js ≥ 18) via `mcp-remote` or this repo. Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "stark-quant": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://stark-quant-api.pages.dev/mcp"]
    }
  }
}
```

Or run the bridge from this repository directly:

```json
{
  "mcpServers": {
    "stark-quant": {
      "command": "node",
      "args": ["/absolute/path/to/stark-quant-mcp/bin/stark-quant-mcp.js"],
      "env": { "STARK_API_KEY": "" }
    }
  }
}
```

Set `STARK_API_KEY` to your `STARK-PRO-...` key to unlock full datasets.

### Smithery / Glama

This repo ships `smithery.yaml` and a zero-dependency stdio bridge (`bin/stark-quant-mcp.js`) that forwards JSON-RPC messages to the remote endpoint, so directory listings and stdio-only clients work out of the box.

## REST API

| Endpoint | Description |
|---|---|
| `GET /v1/health` | `{ status, feeds: ["whales","funding","polymarket"], timestamp }` plus a live probe of each feed. |
| `GET /v1/whales` | Live positions for the 3 tracked whale wallets. |
| `GET /v1/funding` | Live funding spreads across six venues. |
| `GET /v1/polymarket` | Live Polymarket edge markets. |

```bash
# Free tier (top 5 rows)
curl https://stark-quant-api.pages.dev/v1/whales

# Pro tier (full datasets)
curl https://stark-quant-api.pages.dev/v1/funding -H "X-API-Key: STARK-PRO-your-license-key"
```

All endpoints send `Access-Control-Allow-Origin: *` and include `tier: "free"` or `tier: "pro"`.

### MCP over raw JSON-RPC

```bash
curl -s https://stark-quant-api.pages.dev/mcp \
  -H "content-type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

curl -s https://stark-quant-api.pages.dev/mcp \
  -H "content-type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_polymarket_edges","arguments":{"limit":5}}}'
```

## Tiers

| Tier | Price | Access |
|---|---|---|
| Free | $0 | All endpoints and tools, top 5 rows per request |
| Pro API | $29 / month | Full datasets via a StaRK Pro Pass key |
| Desk | $199 / year | Full datasets via a StaRK Pro Pass key |

Get a key: https://stark-pro-pass.pages.dev · card checkout: https://starksystems.gumroad.com/l/stark-pro-pass

## Data sources

- Hyperliquid public info API (`clearinghouseState`) for the tracked whale wallets
- StaRK FundingArb Terminal live multi-venue snapshot
- StaRK Polymarket Edge Scanner live snapshot (Polymarket Gamma + CLOB)

## Disclaimer

Informational market data only. Not financial advice.

## License

MIT

## Contributing

Issues and pull requests are welcome. A starter task is labelled [good first issue](https://github.com/StaRKCrypto/stark-quant-mcp/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22):

- [#1 Add automated smoke tests for the stdio MCP bridge](https://github.com/StaRKCrypto/stark-quant-mcp/issues/1)

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup.
