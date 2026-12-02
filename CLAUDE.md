# CLAUDE.md

Next.js 16.4 (App Router, Cache Components), React 19.3, TypeScript 5.9 (strict), Tailwind 4.3, Zod 4. Package manager: **pnpm 12** (never npm or yarn). Self-hosted via Docker.

@AGENTS.md
@docs/ARCHITECTURE.md
@docs/CLEAN_CODE.md
@docs/CLEAN_CODE_TYPESCRIPT.md

## Commands

- `pnpm dev` — dev server on http://localhost:3000
- `pnpm check` — typecheck + lint + comment check + format check + unit tests. **Run before saying you're done.**
- `pnpm vitest run path/to/file.test.ts` — run one test file
- `pnpm test:e2e` — Playwright against a production build (port 3100)
- `pnpm api:generate` — regenerate API types from `../dabubble-backend/openapi.yaml`

## Rules

- Read env vars only via `import { env } from "@/env"`. New var → `src/env.ts` AND `.env.example`.
- Server Components by default; `"use client"` only for interactivity, as deep in the tree as possible.
- Feature code lives in `src/features/<name>/`, split into one folder per user flow plus shared folders as in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md); import other features only via their `index.ts`, which exposes as little as possible.
- Tests live next to the code.
- Ask before adding a new dependency.
- Call the backend only through `api` from `@/lib/api` (typed from the backend's `openapi.yaml`). Never hand-write API types; use `Schema<"Name">`. `src/lib/api/schema.d.ts` is generated: after a backend API change run `pnpm api:generate`, never edit it.

## Clean Code in this project

The rules are in `docs/CLEAN_CODE.md` and `docs/CLEAN_CODE_TYPESCRIPT.md`, imported above. They are not optional. Here they mean:

- No comments also covers CSS, `Dockerfile`, YAML and `.env.example`.
- Generated files are never edited: `src/lib/api/schema.d.ts`, `next-env.d.ts` and the `next dev` block in AGENTS.md.
- `pnpm lint` enforces the safety checks ([eslint.config.mjs](eslint.config.mjs)); inline `eslint-disable` has no effect.
- `pnpm check:comments` fails on any comment in code, CSS, YAML, `Dockerfile`, ignore files and `.env.example`, except the tool directives and generated files.
- Boundaries: the backend only through `api` from `@/lib/api`, config only through `@/env`, browser APIs through small named functions (`prefersReducedMotion()`).
- Domain words from the product: sign-up, avatar, channel, thread, direct message.
- E2E helpers live in `e2e/` (`boxOf`, `positionInside`, `logIn`, `DESKTOP`/`PHONE` and `expectNoHorizontalScroll` in `viewports.ts`, the sign-up steps and locators in `signUpSteps.ts`); reuse them instead of repeating setup.

## Gotchas

- Next.js 16.4 docs ship in `node_modules/next/dist/docs/` — read them; APIs changed since older versions.
- `error.tsx` receives `{ error: unknown, retry }` (not `reset`); narrow `error` with `instanceof Error`.
- `cacheComponents` is on: uncached dynamic data must sit inside `<Suspense>` or use `"use cache"`.
- No `next lint` — use `pnpm lint` (plain ESLint, flat config). ESLint stays on 9 until Next's plugins support 10.
- `pnpm typecheck` runs `next typegen` first so `PageProps`/`LayoutProps` types exist on a fresh clone.
- Node 25+ no longer bundles corepack: install it with `npm install -g corepack` before `corepack enable pnpm`.
- Vitest uses Vite's native `resolve.tsconfigPaths` — no `vite-tsconfig-paths` plugin.
