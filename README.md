# Fast Lang web

Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui and TanStack Query. So far it covers signing
in (email and password, Google, password reset) and a chat with the IELTS tutor.

## Run

Start the API first, see [its README](../fast-lang-be/README.md). Then:

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. Use that exact address, because the API only accepts requests from its
`FRONTEND_URL`. The API address is `NEXT_PUBLIC_API_URL`, set in `.env` (copy
`.env.example`) and required for `pnpm build`.

## Check

```bash
pnpm typecheck && pnpm lint && pnpm exec prettier --check .
```

## API types

`src/lib/api/schema.d.ts` is generated from the API. After changing the API, run this with it running,
and TypeScript will point at whatever no longer fits:

```bash
pnpm api:types
```

## How signing in works

- The access token is kept in memory only. The refresh token is an httpOnly cookie that scripts
  cannot read. On page load, the app uses the cookie to get an access token.
- Use `api` from `src/lib/api/client.ts` for API calls. It adds the access token and renews it when it
  expires. Calls that set or clear the cookie use `cookieApi` inside `withRefreshCookie`.
- Pages in `src/app/(app)/` need a signed-in user. `useSession()` returns that user.
- Do not rename `/login`, `/reset-password` or `/auth/callback`: the API redirects or links to them.
- Text for each API error code is in `src/features/auth/messages.ts`.

## How the chat works

- The code is in `src/features/chat/`. `ChatWidget` sits in the root layout, so it is on every page.
- An answer arrives as server-sent events over `POST`. `use-reply.ts` sends the question and adds the
  messages to the TanStack Query cache as they come.
- Stopping an answer closes the connection, and that makes the API stop the model. Closing the chat
  does not: the panel is only hidden, and the answer keeps arriving.
- Text for each chat error code is in `src/features/chat/messages.ts`.
