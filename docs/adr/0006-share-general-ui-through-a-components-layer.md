# 6. Share general UI through a components layer

Date: 2026-12-03

## Status

Accepted

## Context

ADR 0005 kept the shared pieces of the auth flows inside `features/auth` and said they would move
into a shared UI layer once another feature needs them. That has happened: `workspace` imports
the button styles, the field checks, the backend field messages and the CSRF cookie from
`@/features/auth`. None of them are about logging in, so every new feature (channels, threads,
direct messages) would have to depend on `auth` for a button.

`features/workspace` has also grown to one flat folder in which most files are about the
profile (menu, card, edit form, checks, requests), not about the workspace.

## Decision

- A new layer `src/components/` holds general UI that names no domain: button styles, fields,
  the popup frame. One flat folder; file names don't change when a file moves there.
- Framework-free code that several features need goes into `src/lib/`, the backend boundary into
  `src/lib/api/`.
- Imports point one way: `app` → `features` → `components` → `lib`. `components` never imports a
  feature.
- A piece moves into `components` or `lib` when a second feature needs it and it holds no domain
  words. Until then it stays in its feature.
- The profile becomes its own feature, `features/profile`. `workspace` keeps the workspace frame
  and the header.
- `no-restricted-imports` in `eslint.config.mjs` checks the new direction.

Rejected:

- One feature per part (`features/login`, `features/profile-card`): the parts share most of their
  code, and one change would touch many folders.
- Moving all UI into `components` up front: pieces that only one feature uses would lose their
  context and fill the shared layer with code nobody shares.
- A `shared` or `common` folder: the name says nothing about what it holds.

## Consequences

- `auth` exports only what is about the account and the session; `legal` and `workspace` take
  buttons, fields and checks from `components` and `lib`.
- The folder map in `docs/ARCHITECTURE.md` gains `components/`.
- When a piece in a feature is needed by a second feature, moving it is a step of its own, done
  before the feature that needs it uses it.
