<p align="center"><img src="media/readme/header.svg" width="100%" alt="Hatchling: a mascot that hatches from your brand. An egg wobbles, cracks and a new shape character peeks out each time."></p>

<p align="center">
  <img alt="10 mascot shapes" src="https://img.shields.io/badge/mascot_shapes-10-ff5a3c?style=for-the-badge&labelColor=161615">
  <img alt="29 moves" src="https://img.shields.io/badge/moves-29-ff5a3c?style=for-the-badge&labelColor=161615">
  <img alt="Embed code for 20 frameworks and site builders" src="https://img.shields.io/badge/embed-20_frameworks-2f6bff?style=for-the-badge&labelColor=161615">
  <img alt="Remote MCP server" src="https://img.shields.io/badge/MCP-remote_server-1f8a4c?style=for-the-badge&labelColor=161615">
  <img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude_Code-plugin-d97757?style=for-the-badge&labelColor=161615">
  <a href="LICENSE"><img alt="Plugin files are MIT licensed" src="https://img.shields.io/badge/plugin_files-MIT-8f8b84?style=for-the-badge&labelColor=161615"></a>
</p>

<p align="center">
  <a href="https://get-hatchling.com"><b>Website</b></a> &nbsp;·&nbsp;
  <a href="https://get-hatchling.com/create"><b>Create</b></a> &nbsp;·&nbsp;
  <a href="https://get-hatchling.com/pricing"><b>Pricing</b></a> &nbsp;·&nbsp;
  <a href="#install"><b>Install</b></a> &nbsp;·&nbsp;
  <a href="https://get-hatchling.com/docs#mcp"><b>MCP docs</b></a>
</p>

**Hatch your own mascot. Take it everywhere.** [Hatchling](https://get-hatchling.com) is an AI 3D mascot maker. Describe a character, or paste your website and Hatchling reads its name, colours and tone, then designs mascot concepts that fit your brand. This plugin connects your AI agent to it, so you can ask for "three mascots for mysite.com" and get one saved to your account and added to your app with the live embed code.

> [!IMPORTANT]
> **Every tool needs a Hatchling Lifetime licence.** The plugin installs without one, but every tool answers that you are not signed in, or that Lifetime is required, until you sign in with a Lifetime account. Lifetime is one payment: $3 for the first 50 licences, then $9. AI generation also spends credits: Lifetime adds 50, and credit packs start at $3. The Free plan exists for trying Hatchling on the website, but it does not include the MCP server. [get-hatchling.com/pricing](https://get-hatchling.com/pricing)

<p align="center"><img src="media/readme/demo.gif" width="720" alt="The Hatchling website reads brightbean.coffee, shows five mascot concepts, and the chosen one hatches from an egg and opens in the Studio"></p>

<p align="center"><sub>The demo is a cut from Hatchling's own <a href="https://get-hatchling.com/docs">How Hatchling works</a> video, recorded on the website. Through the plugin, the same steps run from your agent.</sub></p>

<img src="media/readme/divider.svg" width="100%" alt="">

## ✨ What you get

<table>
  <tr>
    <td width="33%" valign="top">🥚 <b>From your brand</b><br>Paste a website and Hatchling reads its name, colours and tone, then designs mascots that fit it.</td>
    <td width="33%" valign="top">🫘 <b>Original characters</b><br>Friendly shapes such as a bean, pear, cloud or heart, with clothes and accessories. Never a person, an animal or a copy of an existing character.</td>
    <td width="33%" valign="top">🎬 <b>29 moves</b><br>Idle, wave, loading, success and error for your UI, plus moods such as laugh, cry, dance and protest.</td>
  </tr>
  <tr>
    <td valign="top">🧩 <b>One-line embed</b><br>A web component plus React and Vue components, and snippets for 20 frameworks and site builders.</td>
    <td valign="top">💳 <b>Cost first</b><br>Every tool that spends credits has a dry run, and <code>estimate_cost</code> shows the price without spending anything.</td>
    <td valign="top">🎨 <b>Yours to edit</b><br>Each saved mascot opens in the Hatchling Studio, where you can change its shape, finish, accessories and moves.</td>
  </tr>
</table>

<img src="media/readme/flow.svg" width="100%" alt="You ask, your agent calls the Hatchling MCP server, the mascot is saved to your account, and the embed code lands in your project">

<img src="media/readme/divider.svg" width="100%" alt="">

<a id="install"></a>

## 🚀 Install

**Claude Code (plugin: MCP server and skill)**

```text
/plugin marketplace add DarshanKrishna-DK/hatchling-plugin
/plugin install hatchling@hatchling
```

Then run `/mcp`, select `hatchling` and sign in from the browser.

**Claude apps:** open Settings, then Connectors, then Add custom connector, and paste `https://get-hatchling.com/api/mcp`.

**Any other MCP client** (Cursor, VS Code, Windsurf): add the Streamable HTTP endpoint `https://get-hatchling.com/api/mcp`. Sign-in is OAuth in the browser, with no API key to paste. Setup for each client is in [docs/clients.md](docs/clients.md).

**Clients without remote MCP, servers and CI** (Codex, older clients): run the local server from the `get-hatchling` npm package. It needs Node 20 or later.

```bash
npx get-hatchling login
```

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

`login` opens your browser, you press Allow, and a key is saved in `~/.hatchling/config.json`. Where there is no browser, set `HATCHLING_API_KEY` with a key from the [API keys page](https://get-hatchling.com/dashboard/api-keys) instead. [Details](docs/clients.md#local-server-and-ci).

**Terminal, without an agent**

```bash
npx get-hatchling login
npx get-hatchling create --url yoursite.com --pick 1
npx get-hatchling embed YOUR_MASCOT_ID --framework vue
```

## 💬 Try asking

- "Scan mysite.com and suggest three Hatchling mascots for it."
- "Save the second mascot as Pip and give me the React embed code."
- "How many credits would it cost to make five mascots from a description?"
- "Make one Hatchling mascot from the idea 'a calm mint cloud wearing headphones' and show me the cost first."
- "Add the saved mascot to the signup form: loading while it submits, then success or error."
- "Put my saved mascot Pip in white sneakers, curly hair and a yellow backpack."
- "Give me the README image of Pip waving, as Markdown."

<details>
<summary><b>🧰 The 11 MCP tools</b></summary>

| Tool | Access | What it does | Credits |
|---|---|---|---|
| `analyze_site` | Read | Reads a website and returns its brand: name, colours, tone, keywords and audience. | 2 |
| `suggest_mascots` | Read | Designs 1 to 5 mascots (3 by default) from a website, a description or a scan, each with a title, a pitch and a recipe. | 2 per mascot, plus 2 when it scans a url |
| `save_mascot` | **Write** | Saves a recipe to your account. Returns its id, a Studio link and the embed code. | 0 |
| `list_mascots` | Read | Lists your saved mascots: id, name, shape, colour, outfit, hairstyle, tattoos and accessories. | 0 |
| `get_mascot` | Read | Returns one saved mascot's full recipe and its Studio link. | 0 |
| `update_mascot` | **Write** | Changes a saved mascot: clothes, shorts, shoes, tattoos, hair (curly styles too), beard, fur, colours, accessories such as the backpack, shape or name. | 0 |
| `get_embed_snippet` | Read | Returns the embed code for a saved mascot, for any of 20 frameworks and site builders. | 0 |
| `get_readme_image` | Read | Returns the README image links and Markdown for a saved mascot. | 0 |
| `list_chat_channels` | Read | Lists the Slack and Discord channels you connected on the Team chat page. | 0 |
| `announce` | **Write** | Posts a short message from your mascot to those channels. | 0 |
| `estimate_cost` | Read | Shows what an action would cost without spending anything, with your credit balance (or, on the local server, the key's spend cap). | 0 |

`analyze_site` and `suggest_mascots` take `dry_run: true` to show the cost first. Failed calls are not charged.

</details>

<img src="media/readme/divider.svg" width="100%" alt="">

## 🗺️ Where your mascot goes next

Hatch your own mascot once, then take it everywhere you work. Each place has its own page:

| Where | What it does |
|---|---|
| [Your website](https://get-hatchling.com/animated-mascot-for-website) | A live 3D mascot added with one line of code. This plugin writes that line for you. |
| [Hatchling Desktop](https://get-hatchling.com/desktop) | A 3D desktop pet for Windows and macOS. It converts the files you feed it on your own computer, plays music it makes itself and watches films with you. It asks you to sign in with Google or email and needs Lifetime. |
| [Team chat](https://get-hatchling.com/team-chat) | It posts deploys, sales, sign-ups and failed builds in Slack and Discord. The `announce` tool sends a post. |
| [GitHub README](https://get-hatchling.com/docs#readme) | An animated picture in one line of Markdown. The `get_readme_image` tool returns it. |
| [Browser extension](https://get-hatchling.com/docs#browser-extension) | It walks along the video progress bar on YouTube and other sites. Free. In review for Firefox and Edge; until then it loads unpacked. |

<img src="media/readme/divider.svg" width="100%" alt="">

## 🐙 Pull request reactions

The [`action/`](action) folder holds a GitHub Action: your mascot comments on each pull request and reacts to the checks (working, passed, failed, in review, merged), in one comment that it keeps up to date.

```yaml
      - uses: DarshanKrishna-DK/hatchling-plugin/action@main
        with:
          mascot-id: 00000000-0000-0000-0000-000000000000
```

The full workflow file, the inputs and what happens on forks are in [action/README.md](action/README.md). The Pull requests tab of a mascot in the Hatchling dashboard writes the file for you.

<img src="media/readme/divider.svg" width="100%" alt="">

## 🔒 What runs and what is sent

- The plugin (the `plugin/` folder) has no executable code, hooks or scripts: two manifests, an `.mcp.json` entry and one skill file.
- The GitHub Action (the `action/` folder) is separate from the plugin and runs only in workflows that use it: one Node script with no dependencies that writes a pull request comment through the GitHub API. It sends nothing to Hatchling; the mascot is an image GitHub loads from `https://get-hatchling.com/reaction/`.
- Your agent talks to `https://get-hatchling.com/api/mcp` over HTTPS. Your MCP client stores the sign-in token, not this plugin.
- If you use the local server instead, `npx -y get-hatchling mcp` runs the `get-hatchling` npm package on your computer, and it calls `https://get-hatchling.com/api` with the key saved by `npx get-hatchling login` (or `HATCHLING_API_KEY`).
- Tool calls send what you ask for: a website address, a description, a mascot recipe and name, a mascot id, a framework and a state. Hatchling reads the public website you name.
- **Another AI model writes part of two answers.** `analyze_site` and `suggest_mascots` send the page text, or the description you give, to Google's Gemini models (the Gemini API, run by Google), which write the brand profile and pick the recipe values. If Gemini is unavailable, Anthropic's Claude API (run by Anthropic) does the same work as a backup. Every other tool runs only Hatchling's own code. No AI model draws the mascot: Hatchling's own three.js code draws the recipe in the browser.
- `save_mascot` and `update_mascot` are the only tools that store something in your account. `announce` posts to the Slack and Discord channels you connected. `analyze_site` and `suggest_mascots` spend credits unless you pass `dry_run`.

[Privacy](https://get-hatchling.com/privacy) · [Terms](https://get-hatchling.com/terms)

## 🛟 Support

[Open an issue](https://github.com/DarshanKrishna-DK/hatchling-plugin/issues) for problems with the plugin or setup, or write to support@get-hatchling.com for your account, licence and credits.

## 📄 License

The files in this repository are [MIT licensed](LICENSE). The Hatchling service and the mascots you make with it are not part of this repository and are covered by the [Hatchling terms](https://get-hatchling.com/terms).
