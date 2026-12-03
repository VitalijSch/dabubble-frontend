# Architecture

DABubble is a team chat app (channels, threads, direct messages) in the style of Slack.

## Stack and why

| Piece      | Choice                                            | Why                                                                |
| ---------- | ------------------------------------------------- | ------------------------------------------------------------------ |
| Framework  | Next.js 16 (App Router, Cache Components)         | Server Components by default, one deployable for UI and API routes |
| Language   | TypeScript (strict + `noUncheckedIndexedAccess`)  | Catch nulls and typos before runtime                               |
| Styling    | Tailwind CSS 4                                    | Utility classes, no separate CSS architecture to maintain          |
| Validation | Zod 4                                             | One schema for env vars, forms and API input                       |
| API        | openapi-fetch + types from the backend's OpenAPI  | Backend contract checked at compile time; see ADR 0002             |
| Tests      | Vitest (unit), Playwright (E2E)                   | Fast unit loop; E2E against a production build                     |
| Hosting    | Self-hosted Docker image (`output: "standalone"`) | Runs on any VPS / container platform                               |

## Folder map

```
src/
  app/            Routes only: pages, layouts, route handlers. Thin — delegates to features.
  features/<name> One folder per feature (e.g. auth, avatars, legal). index.ts is its public API.
  lib/            Small, framework-free helpers shared by several features.
  env.ts          The only place that reads process.env.
e2e/              Playwright end-to-end tests.
docs/             This file and architecture decision records (adr/).
```

## Dependency direction

```
app  →  features  →  lib
```

- `app/` may import from `features/` and `lib/`.
- A feature may import from `lib/` and from another feature's `index.ts` — never from its internals.
- `lib/` imports nothing from `app/` or `features/`.

## Inside a feature

A feature with more than one user flow gets one folder per flow, plus folders for what the flows
share, named after what they hold ([ADR 0005](./adr/0005-split-a-feature-into-flow-folders.md)):

```
features/auth/
  index.ts         The only public API
  login/           Log in with email, as guest or with Google
  log-out/         End the session from the profile menu
  sign-up/         Create an account and choose the avatar
  password-reset/  Ask for the reset email, set the new password
  verify-email/    Open the link from the verification email
  confirm-email-change/  Open the link sent to a new email address
  card/            Card frame, layout, back links, notices, email link page
  form/            Fields, field checks, icons, styles
  session/         Routes, cookies, email link
```

- Flows → `card` → `form` and `session`. A flow never imports another flow.
- One folder level, no `index.ts` in subfolders, file names unchanged, tests next to the file.
- `pnpm lint` checks both the direction and that features meet only through `index.ts`.

## Decisions

Significant decisions are recorded in [`docs/adr/`](./adr/). Add a new numbered file when you
choose a backend, auth provider, realtime transport, etc.
