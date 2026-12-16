# Hatchling plugin

Hatch your own mascot and add it to your website from Claude Code. Hatchling mascots are small JSON recipes (a shape, colours, clothes and accessories) that Hatchling's own rendering code draws as a 3D web component in the browser. No AI model draws images, video or 3D.

- MCP server: `https://get-hatchling.com/api/mcp` (sign in through your browser with `/mcp`)
- Skill: `skills/hatchling/SKILL.md`, how to use the tools well
- Tools: `analyze_site`, `suggest_mascots`, `save_mascot`, `list_mascots`, `get_mascot`, `update_mascot`, `get_embed_snippet`, `get_readme_image`, `list_chat_channels`, `announce`, `estimate_cost`
- Every tool needs a Hatchling Lifetime licence: one payment of $3 for the first 50 licences, then $9. A Free account can sign in, and each tool then replies that Lifetime is required. Brand scans and recipe suggestions also spend credits.
- Another AI model writes part of two answers. `analyze_site` and `suggest_mascots` send the page text, or the description you give, to Google's Gemini models (the Gemini API, run by Google), which write the brand profile and pick the recipe values. If Gemini is unavailable, Anthropic's Claude API (run by Anthropic) does the same work as a backup. Every other tool runs only Hatchling's own code. No AI model draws the mascot: Hatchling's own three.js code draws the recipe in the browser.

Install:

```
/plugin marketplace add DarshanKrishna-DK/hatchling-plugin
/plugin install hatchling@hatchling
```

Then run `/mcp`, select `hatchling` and sign in to Hatchling in your browser.

Try asking:

- "Scan mysite.com and suggest three Hatchling mascots for it, and show me the cost first."
- "Save the second mascot as Pip and add it to the signup form: loading while it submits, then success or error."
- "Put Pip in white sneakers, curly hair and a yellow backpack."
- "Give me the README image of Pip waving, as Markdown."

What runs and what is sent: this folder has no executable code, hooks or scripts. Your agent talks to `https://get-hatchling.com/api/mcp` over HTTPS and your client keeps the sign-in token. Tool calls send what you ask for: a website address, a description, a mascot recipe and name, a mascot id, a framework and a state. `save_mascot` and `update_mascot` store mascots in your account, and `announce` posts to the Slack and Discord channels you connected.

Docs: https://get-hatchling.com/docs#mcp. Privacy: https://get-hatchling.com/privacy. Terms: https://get-hatchling.com/terms. Support: support@get-hatchling.com or https://github.com/DarshanKrishna-DK/hatchling-plugin/issues.
