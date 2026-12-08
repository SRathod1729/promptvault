# PromptVault

PromptVault is a personal and community prompt library built with Next.js, Node.js, Express, and TypeScript. It uses Atlassian Design System tokens and buttons in an original interface.

## Run locally

Requires Node.js 24 or newer.

```sh
npm ci
cp .env.example .env
npm run dev
```

Open http://localhost:3000. Next.js proxies `/api` to Express on loopback port 4000. Run `npm run build` and `npm start` for a production build and server. Set `API_PORT` before building if you need a different API port.

The app creates a personal vault with examples for a new browser session. The session cookie grants access to that vault. Clearing the cookie removes the browser's access to its existing private prompts. Community visibility shares a prompt with other visitors on the same instance.

## Storage and Gemini

- Set `MONGODB_URI` to use MongoDB. You can also set `MONGODB_DATABASE`.
- Leave `MONGODB_URI` empty to persist prompts locally in `data/promptvault.sqlite`.
- Set `GEMINI_API_KEY` to enable tag suggestions, and optionally set `GEMINI_MODEL`. Selecting **Suggest tags with Gemini** sends the current prompt text to Google. Manual tags work without this key.
- Open a prompt to download JSON, Markdown that can be imported into Notion, or PDF. The built-in PDF font has limited Unicode support. JSON and Markdown preserve Unicode prompt text.

## Project structure

- `web/app` contains the Next.js interface.
- `api` contains the Express API and persistence adapters.
- `packages/ui/tokens.ts` contains reusable Atlassian token definitions for this interface.

The vault supports create, read, edit, delete, favorites, search, category filters, clipboard copy, and exports. Use `npm run typecheck` to verify both apps.

The supplied [Teamwork Graph agent skills](https://developer.atlassian.com/platform/teamwork-graph/twg-cli/agents/skills/#agent-skills) document Atlassian agent workflows. UI components and tokens come from the [Atlassian Design System](https://atlassian.design/).
