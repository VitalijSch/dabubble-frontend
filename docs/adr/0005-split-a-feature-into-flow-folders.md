# 5. Split a feature into flow folders

Date: 2026-12-02

## Status

Accepted

## Context

`src/features/auth` had grown to 90 files in one flat folder: five user flows, the pieces they
share and the legal pages. Finding the files of one flow meant reading the whole list, and nothing
showed which files belong together.

## Decision

- A feature that grows past one flow gets one folder per user flow, named in kebab-case like its
  route: `auth/login`, `auth/sign-up`, `auth/password-reset`, `auth/verify-email`. Forgot and
  reset password are one flow with two pages, and the Google login belongs to the login.
- What several flows share sits in folders named after what it holds, never `shared`, `common`
  or `utils`: `auth/form` (fields, checks, icons, styles), `auth/session` (routes, cookies, email
  link) and `auth/card` (card frame, layout, back links, notices).
- Imports point one way: flows → `card` → `form` and `session`. A flow never imports another flow.
  What two flows need moves into a shared folder.
- At most one folder level inside a feature. Subfolders have no `index.ts`; the feature keeps one
  public `index.ts`.
- File names don't change when a file moves into a folder (`sign-up/SignUpForm.tsx`), so every
  name stays unique and searchable.
- Tests stay next to their file.
- The Imprint and the privacy policy are not auth and move to their own feature, `legal`.
- `no-restricted-imports` in `eslint.config.mjs` checks the import direction and that features
  meet only through their `index.ts`.

Rejected:

- Folders by kind (`components/`, `hooks/`, `utils/`): one change to a flow would touch several
  folders, and the file names already say their kind (`use…`, `…Requests`, `…Checks`).
- Feature-Sliced Design segments (`ui/`, `model/`, `api/` in every slice): folders by kind again,
  one level down, and too heavy for this project.
- One feature per flow (`features/login`, `features/sign-up`): the flows share form, session and
  card, so that would need a shared layer for most of their code.

## Consequences

- `legal` uses the auth card, back link, `LOGIN_PATH` and `textLink` through `@/features/auth`.
  Once the chat needs the card, buttons, icons or fields too, they move into a shared UI layer
  (for example `src/components/`) with its own ADR.
- A new flow is a new folder plus its exports in `index.ts`; a new shared piece goes into `form`,
  `session` or `card`, or into a new folder named after what it holds.
