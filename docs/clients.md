# Connect Hatchling to your client

Hatchling has two ways in. Both give the same 11 tools (`analyze_site`, `suggest_mascots`, `save_mascot`, `list_mascots`, `get_mascot`, `update_mascot`, `get_embed_snippet`, `get_readme_image`, `list_chat_channels`, `announce`, `estimate_cost`) and both need a Hatchling Lifetime licence. AI generation also spends credits. Pricing: https://get-hatchling.com/pricing

| | Hosted server | Local server (npm) |
|---|---|---|
| Address | `https://get-hatchling.com/api/mcp` (Streamable HTTP) | `npx -y get-hatchling mcp` (stdio) |
| Sign-in | OAuth in your browser, from your client | `npx get-hatchling login` once, or `HATCHLING_API_KEY` |
| Needs | A client that supports remote MCP servers | Node 20 or later |
| Good for | Claude Code, the Claude apps, Cursor, VS Code, Windsurf | Codex, older clients, servers and CI |

Use the hosted server when your client supports it. Use the local server when it does not, or on a machine without a browser.

Contents: [Claude Code](#claude-code) · [Claude apps](#claude-apps) · [Cursor](#cursor) · [VS Code](#vs-code) · [Windsurf](#windsurf) · [Codex](#codex) · [Any other client](#any-other-client) · [Local server and CI](#local-server-and-ci)

## Claude Code

The plugin adds the hosted server and the Hatchling skill:

```text
/plugin marketplace add DarshanKrishna-DK/hatchling-plugin
/plugin install hatchling@hatchling
```

Then run `/mcp`, select `hatchling` and sign in from the browser.

Without the plugin, add only the server:

```bash
claude mcp add --transport http --scope user hatchling https://get-hatchling.com/api/mcp
```

`--scope user` adds it for every project. Use `--scope project` to write it to `.mcp.json` in the project, which you can commit for your team.

## Claude apps

In claude.ai or the Claude desktop app: open **Settings**, then **Connectors**, then **Add custom connector**. Name it Hatchling and paste this URL:

```text
https://get-hatchling.com/api/mcp
```

Select **Connect** and sign in to Hatchling in the window that opens. On Team and Enterprise plans an owner may need to add the connector first.

## Cursor

Add this to `~/.cursor/mcp.json` (every project) or `.cursor/mcp.json` (one project):

```json
{
  "mcpServers": {
    "hatchling": {
      "url": "https://get-hatchling.com/api/mcp"
    }
  }
}
```

Open Cursor Settings, then MCP, and select **Login** next to hatchling when it asks.

## VS Code

Run **MCP: Open User Configuration** from the Command Palette, or create `.vscode/mcp.json` in the project. VS Code uses `servers` as the top key, not `mcpServers`:

```json
{
  "servers": {
    "hatchling": {
      "type": "http",
      "url": "https://get-hatchling.com/api/mcp"
    }
  }
}
```

Start the server from the file or the MCP view, and allow the sign-in when VS Code asks.

## Windsurf

Open `~/.codeium/windsurf/mcp_config.json` (in the Cascade panel: MCP servers, then View raw config). Windsurf uses `serverUrl`:

```json
{
  "mcpServers": {
    "hatchling": {
      "serverUrl": "https://get-hatchling.com/api/mcp"
    }
  }
}
```

Refresh the MCP list and sign in when asked.

## Codex

Codex uses the local server. Sign in once:

```bash
npx get-hatchling login
```

Then add this to `~/.codex/config.toml` (or `.codex/config.toml` in a project you have marked as trusted):

```toml
[mcp_servers.hatchling]
command = "npx"
args = ["-y", "get-hatchling", "mcp"]
```

## Any other client

If it supports remote MCP servers with OAuth, give it the Streamable HTTP URL:

```text
https://get-hatchling.com/api/mcp
```

If it only starts local stdio servers, use the local server below.

## Local server and CI

The `get-hatchling` npm package has a stdio MCP server that calls the same Hatchling API. It needs Node 20 or later.

1. Sign in once. Your browser opens, you press Allow, and a key is saved in `~/.hatchling/config.json`:

   ```bash
   npx get-hatchling login
   ```

2. Add the server to your client:

   ```json
   {
     "mcpServers": {
       "hatchling": {
         "command": "npx",
         "args": ["-y", "get-hatchling", "mcp"]
       }
     }
   }
   ```

   In Claude Code: `claude mcp add hatchling -- npx -y get-hatchling mcp`

On a server or in CI, where there is no browser, skip `login` and pass a key from https://get-hatchling.com/dashboard/api-keys as an environment variable. Keep the key in your secret store, not in a committed file:

```json
{
  "mcpServers": {
    "hatchling": {
      "command": "npx",
      "args": ["-y", "get-hatchling", "mcp"],
      "env": { "HATCHLING_API_KEY": "hk_live_..." }
    }
  }
}
```

Without a login or a key, every tool answers "Not signed in" with a link to the docs. `npx get-hatchling logout` removes the saved key, and you can revoke keys on the API keys page.

## Check that it works

Ask your agent: "How many credits would it cost to make three Hatchling mascots from a description?" It calls `estimate_cost`, which spends nothing.

Full docs: https://get-hatchling.com/docs#mcp
