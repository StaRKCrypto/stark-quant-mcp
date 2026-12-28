# Contributing to stark-quant-mcp

Thanks for contributing to the StaRK Quant Data MCP server bridge!

## Quick Start

```bash
git clone https://github.com/StaRKCrypto/stark-quant-mcp.git
cd stark-quant-mcp
node bin/stark-quant-mcp.js --help
```

Requires Node.js >= 18. The stdio bridge forwards MCP tool calls to the live Streamable HTTP endpoint at `https://stark-quant-api.pages.dev/mcp`.

## Guidelines

- Keep `bin/stark-quant-mcp.js` lightweight with zero unnecessary runtime dependencies.
- Document any new flags, environment variables, or client setup snippets (Claude Desktop, Cursor, Windsurf, Cline) in `README.md`.
- Check [`good first issue`](https://github.com/StaRKCrypto/stark-quant-mcp/labels/good%20first%20issue) and [`help wanted`](https://github.com/StaRKCrypto/stark-quant-mcp/labels/help%20wanted) issues for ready-to-pick tasks.
