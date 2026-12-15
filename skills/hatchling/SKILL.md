---
name: hatchling
description: Make an original 3D brand mascot with Hatchling and put it on a website. Use when the user asks for a mascot, a brand character, a friendly helper on a page, or an animated character that reacts to loading, success or error states. Covers the Hatchling MCP tools (analyze_site, suggest_mascots, save_mascot, get_embed_snippet, estimate_cost), sign-in, credits and the hatchling-mascot embed for common frameworks.
---

# Hatchling

Hatchling makes original 3D shape characters (a bean, pear, egg, pebble, drop, cloud, heart, squircle, star or blob, with clothes and accessories; never people, animals or robots) from a brand website or a short idea. A mascot is a small JSON recipe. The same recipe renders in the Hatchling Studio, in exports and in the live `<hatchling-mascot>` embed.

## Access

Every tool needs a Hatchling Lifetime licence: one payment, $3 for the first 50 licences and $9 after that. AI generation also spends credits. New accounts get 10 credits, Lifetime adds 50, and credit packs start at $3. Pricing: https://get-hatchling.com/pricing

### Signing in

- **Hosted server (this plugin):** the `hatchling` server is `https://get-hatchling.com/api/mcp`. Sign-in is OAuth in the browser. If the tools are not available, ask the user to run `/mcp`, select `hatchling` and finish the sign-in.
- **Local server (npm):** if the user runs `npx -y get-hatchling mcp` instead, they sign in once with `npx get-hatchling login` (the browser opens, they press Allow, and a key is saved in `~/.hatchling/config.json`). On a server or in CI they set `HATCHLING_API_KEY` with a key from https://get-hatchling.com/dashboard/api-keys.

### When a tool refuses

- **"Not signed in"** or `missing_api_key`: the user is not signed in. Hosted server: run `/mcp`, select `hatchling`, sign in. Local server: run `npx get-hatchling login`, then restart the MCP server.
- **"Lifetime required"** or `plan_required`: the account is on the Free plan. Tell the user that the MCP server comes with Hatchling Lifetime and point them to https://get-hatchling.com/pricing. Do not retry.
- `invalid_api_key`: the key was revoked or mistyped. The user can make a new one at https://get-hatchling.com/dashboard/api-keys or run `npx get-hatchling login` again.
- `insufficient_credits`: the account is out of credits. `spend_cap_reached`: the key hit the spend cap the user set. Report either one plainly and stop; do not retry in a loop.

Never ask the user to paste a key into the chat, and never print, log or commit a key.

## Which tool for which job

| Job | Tool | Credits |
| --- | --- | --- |
| Read a website's brand: name, colours, tone, keywords, audience | `analyze_site` (`url`, `dry_run?`) | 2 |
| Design mascot concepts from a url, a description or a scan | `suggest_mascots` (`url?`, `prompt?` up to 600 characters, `scan?`, `n?` 1 to 5, default 3, `dry_run?`) | 2 per mascot, plus 2 when it scans a url |
| Save one concept to the user's account | `save_mascot` (`recipe`, `name?` up to 80 characters) | 0 |
| Get embed code for a saved mascot | `get_embed_snippet` (`mascot_id`, `state?`, `framework?`) | 0 |
| See the cost of an action and the key's spend cap | `estimate_cost` (`action`, `url?`, `prompt?`, `n?`) | 0 |

Failed calls are not charged.

## Workflow

1. If the user gave neither a website nor an idea, ask for one.
2. **Check the cost first.** Call `estimate_cost`, or pass `dry_run: true` to `analyze_site` or `suggest_mascots`. Nothing is spent on a dry run. Tell the user the cost before you spend: 3 mascots from a prompt cost 6 credits, from a url 8.
3. Call `suggest_mascots` with `url` or `prompt`. Ask for fewer mascots (`n: 1`) when the user only needs one. If you already called `analyze_site`, pass its result as `scan` so the site is not scanned twice.
4. Show the concepts: title, pitch, main colour and accessories. Let the user choose. Concepts marked premium need Lifetime.
5. Call `save_mascot` with the chosen `recipe` and an optional `name`. It returns the mascot id, a Studio link and the embed code. Saving costs no credits but counts toward the saved-mascot limit (5, or unlimited with the Unlimited saves add-on).
6. Call `get_embed_snippet` with the `mascot_id` and the project's `framework`, then follow the returned install command, files and note.
7. Wire states to the real UI, as below, and check the page in a browser.

## Placing the embed

Read the project first (package.json, framework config) and pass the matching `framework`: `html`, `javascript`, `react`, `nextjs`, `vue`, `nuxt`, `svelte`, `sveltekit`, `angular`, `astro`, `solid`, `preact`, `qwik`, `lit`, `wordpress`, `shopify`, `webflow`, `framer`, `wix` or `squarespace`. The tool returns the exact code; these are the shapes to expect.

**Plain HTML and site builders** use the hosted script:

```html
<script src="https://get-hatchling.com/embed.js" defer></script>
<hatchling-mascot mascot-id="MASCOT_ID" state="idle" size="160" follow-pointer></hatchling-mascot>
```

**Apps with a bundler** install the npm package: `npm install get-hatchling`.

- Any framework: `import "get-hatchling/element";` registers the tag. It does nothing on the server, so it is safe in SSR apps.
- React: `import { Mascot } from "get-hatchling/react";` then `<Mascot mascotId="MASCOT_ID" state="idle" size={160} followPointer />`.
- Next.js App Router: render the React component from a file that starts with `"use client"`.
- Vue and Nuxt: `import { Mascot } from "get-hatchling/vue";` then `<Mascot mascot-id="MASCOT_ID" state="idle" :size="160" follow-pointer />`. Nuxt needs no `<ClientOnly>` wrapper: the server renders a plain tag and the 3D engine starts in the browser.
- Svelte, Angular, Astro and the rest: import `get-hatchling/element` once and use the `<hatchling-mascot>` tag. Angular needs `CUSTOM_ELEMENTS_SCHEMA` on the component that uses it, and `[attr.state]` to bind the state.

Attributes: `mascot-id`, `recipe`, `state`, `size` (pixels or any CSS length), `hatch` (egg-hatch reveal, Lifetime), `sound` (`off` mutes the hatch sound), `follow-pointer`, `orbit` (`false` stops drag to spin), `static`, `label`, `badge`, `api-base`. React and Vue take the same options as props (`mascotId`, `followPointer`, `staticOnly` and so on).

## States and events

States: `idle`, `welcome`, `wave`, `bounce`, `celebrate`, `think`, `loading`, `success`, `error`, `sleep`, `look`, `wink`, `walk`. Set the `state` attribute or prop, or call `element.play("success")`. One-shot states return to `idle` by themselves.

Events (they bubble): `hatchling:ready`, `hatchling:statechange`, `hatchling:done`, `hatchling:error`. React: `onReady`, `onStateChange`, `onDone`, `onError`. Vue: `@ready`, `@statechange`, `@done`, `@error`.

Good wiring: `loading` while a request runs, `success` or `error` when it ends, `look` while a form field has focus, `wave` or `welcome` on a first visit. One mascot per view is enough.

## Rules

- Mascots are original shape characters. Do not ask for a real person, a real animal, a robot or another company's mascot.
- Prefer the recipes that `suggest_mascots` returns and make only small edits (colours, name, accessories) before saving.
- The embed already respects reduced motion, so do not add extra looping animation around it.
- On the Free plan the Hatchling mark is printed on the mascot and a small badge links to Hatchling. Lifetime removes both.
- After editing the page, open it in a browser and confirm the mascot loads and reacts to the states you wired.

Docs: https://get-hatchling.com/docs
