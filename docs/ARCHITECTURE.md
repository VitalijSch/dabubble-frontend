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
| Backend    | TanStack Query                                    | `useQuery` reads, `useMutation` writes; see ADR 0007 and 0008      |
| Realtime   | Browser WebSocket to `ws/notifications/`          | Events only reload queries; REST stays the truth; see ADR 0009     |
| Tests      | Vitest (unit), Playwright (E2E)                   | Fast unit loop; E2E against a production build                     |
| Hosting    | Self-hosted Docker image (`output: "standalone"`) | Runs on any VPS / container platform                               |

## Folder map

```
src/
  app/            Routes only: pages, layouts, route handlers. Thin — delegates to features.
  features/<name> One folder per feature (e.g. auth, profile, avatars). index.ts is its public API.
  components/     General UI that names no domain (button styles), shared by several features.
  lib/            Small, framework-free helpers shared by several features; lib/api is the backend.
  env.ts          The only place that reads process.env.
e2e/              Playwright end-to-end tests.
docs/             This file and architecture decision records (adr/).
```

## Dependency direction

```
app  →  features  →  components  →  lib
```

- `app/` may import from every layer below it.
- A feature may import from `components/`, `lib/` and another feature's `index.ts` — never from its
  internals.
- `components/` imports only from `lib/`; `lib/` imports nothing from the layers above it.
- A piece moves into `components/` or `lib/` when a second feature needs it and it names no
  domain ([ADR 0006](./adr/0006-share-general-ui-through-a-components-layer.md)).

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
  card/            Auth layout, links to login and app, notices, email link page
  form/            Fields, form message, next step button, icons
  session/         Routes, logged-in cookie, email link
```

- Flows → `card` → `form` and `session`. A flow never imports another flow.
- One folder level, no `index.ts` in subfolders, file names unchanged, tests next to the file.
- `pnpm lint` checks both the direction and that features meet only through `index.ts`.

## Decisions

Significant decisions are recorded in [`docs/adr/`](./adr/). Add a new numbered file when you
choose a backend, auth provider, realtime transport, etc.
