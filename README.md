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

## Set up Clerk

1. Create a Clerk application and choose the sign-in methods you want to offer in its dashboard.
2. Copy its publishable and secret keys into the root `.env` as `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`. Keep the secret in server environment configuration.
3. Set `CLERK_AUTHORIZED_ORIGINS` to a comma-separated list of exact frontend origins. Include the HTTPS preview or deployment origin when using one.
4. Restart development or rebuild and restart production. Visit `/sign-up` to create an account and use `/vault` to manage prompts and account settings.

The home page and `/community` are public. Signing in enables the personal vault and write operations. Express validates Clerk sessions and uses the verified Clerk user ID as the owner. Existing prompts from the browser-session version move to the first signed-in account in that browser, provided the original cookie and database are still available.

## Storage and Gemini

- Set `MONGODB_URI` to use MongoDB. You can also set `MONGODB_DATABASE`.
- Leave `MONGODB_URI` empty to persist prompts locally in `data/promptvault.sqlite`.
- Set `GEMINI_API_KEY` to enable tag suggestions, and optionally set `GEMINI_MODEL`. Selecting **Suggest tags with Gemini** sends the current prompt text to Google. Manual tags work without this key.
- Open a prompt to download JSON, Markdown that can be imported into Notion, or PDF. The built-in PDF font has limited Unicode support. JSON and Markdown preserve Unicode prompt text.

## Project structure

- `web/app` contains the Next.js interface.
- `api` contains the Express API and persistence adapters.
- `packages/ui/tokens.ts` contains reusable Atlassian token definitions for this interface.

The vault supports creating, editing, and deleting prompts, favorites, search, category and tag filters, private duplicates, community sharing links, per-prompt downloads, and full-vault JSON export. Use `npm run typecheck` to verify both apps.

The supplied [Teamwork Graph agent skills](https://developer.atlassian.com/platform/teamwork-graph/twg-cli/agents/skills/#agent-skills) document Atlassian agent workflows. UI components and tokens come from the [Atlassian Design System](https://atlassian.design/).

Clerk integration references include the [Next.js quickstart](https://clerk.com/docs/nextjs/getting-started/quickstart), [Express middleware](https://clerk.com/docs/reference/express/clerk-middleware), and [same-origin authenticated requests](https://clerk.com/docs/nextjs/guides/development/making-requests).
