# Clean Code for TypeScript and React

Adds to `CLEAN_CODE.md`; every rule there still holds.

## Types stay honest

- No `any`, no `as` casts (only `as const`), no non-null `!`. Narrow with a check (`instanceof`, `=== undefined`, a type guard) instead.
- Data from outside (backend, URL, form, `localStorage`, `JSON.parse`) is `unknown` until a Zod schema or a type guard checks it.
- No `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck` or `eslint-disable`. Type-level tests use `expectTypeOf`.
- No `it.skip`, `it.only`, `it.todo`, `describe.skip` or `test.fixme` in a commit.
- The ESLint config enforces all of the above (`@typescript-eslint/no-explicit-any`, `no-non-null-assertion`, `consistent-type-assertions: never`, `ban-ts-comment`, `no-empty`, `noInlineConfig`, and a `no-restricted-syntax` rule for focused or skipped tests).

## Results and errors

- Failure is a typed result with a reason: `{ ok: false, reason: "emailTaken" }` or a discriminated union (`{ kind: "accepted" } | { kind: "failed"; message }`), handled with an exhaustive `switch`.
- "Nothing" is `undefined` for a missing optional value, never `null` passed around as a signal.

## Names

- Hooks are verbs that start with `use` (`useSlideInFromRight`). Components are nouns in PascalCase. Types say what a thing is (`User`), with no `I` or `T` prefix.

## React

- A component shows one thing. Long JSX becomes named components, not sections.
- Logic stays out of JSX: compute values with named variables or functions before `return`.
- An effect with a purpose goes into a named hook.
- Components get what they need through props instead of reaching out for it.
- Async work in an effect is cancelled with `AbortController`, or its answer is ignored when it's no longer the latest, after navigation or after unmount.
- Realtime events update state through one function per event.

## Comments are checked

`pnpm check` runs a comment check (`scripts/check-no-comments.mjs`, built on the TypeScript parser, so strings and JSX text never count). It fails on every comment except the tool directives below and generated files.

## Tool directives

The only lines that aren't code, kept bare and without explanation: `"use client"`, `"use server"`, `"use cache"`, `/// <reference>`, Dockerfile `# syntax=`, `/** @type */` in `.mjs` configs.
