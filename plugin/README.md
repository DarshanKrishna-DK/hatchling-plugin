# Hatchling plugin

Hatch your own mascot and add it to your website from Claude Code. Hatchling mascots are small JSON recipes (a shape, colours, clothes and accessories) that Hatchling's own rendering code draws as a 3D web component in the browser. No AI model draws images, video or 3D.

- MCP server: `https://get-hatchling.com/api/mcp` (sign in through your browser with `/mcp`)
- Skill: `skills/hatchling/SKILL.md`, how to use the tools well
- Tools: `analyze_site`, `suggest_mascots`, `save_mascot`, `list_mascots`, `get_mascot`, `update_mascot`, `get_embed_snippet`, `get_readme_image`, `list_chat_channels`, `announce`, `estimate_cost`
- Needs a Hatchling Lifetime licence. Brand scans and recipe suggestions also spend credits.
- Another AI model writes part of two answers. `analyze_site` and `suggest_mascots` send the page text, or the description you give, to Google's Gemini models (the Gemini API, run by Google), which write the brand profile and pick the recipe values. If Gemini is unavailable, Anthropic's Claude API (run by Anthropic) does the same work as a backup. Every other tool runs only Hatchling's own code. No AI model draws the mascot: Hatchling's own three.js code draws the recipe in the browser.

Install:

```
/plugin marketplace add DarshanKrishna-DK/hatchling-plugin
/plugin install hatchling@hatchling
```

Docs: https://get-hatchling.com/docs#mcp. Support: support@get-hatchling.com.
