# 8. Send every backend call through TanStack Query

Date: 2026-12-05

## Status

Accepted

## Context

ADR 0007 brought in TanStack Query to load the logged-in user. Every other backend call still ran
on its own: forms used `useTransition` with a manual `await`, the email links and the Google login
used `useEffect` with an `isStillWanted` flag, and each place kept its own "is asking the backend"
state. Two ways of calling the backend side by side mean two sets of rules for waiting, cancelling
and showing progress, and a reader has to learn both.

## Decision

- Every backend call from the browser goes through TanStack Query, with the one `QueryClient`
  from ADR 0007.
- Reads use `useQuery`: the logged-in user, the reset link check and the Google login
  confirmation. Their query keys name what is loaded and end with the key from
  `useFreshKeyWhenPageHidden`, so a page shown again loads fresh.
- Writes use `useMutation`: log in, log in as guest, the sign-up check, creating the account, log
  out, asking for the reset email, setting the new password, saving the profile, verifying the
  email and confirming an email change. `isPending` is the only "is asking the backend" state.
- Writes are never tried again automatically (`mutations: { retry: false }`).
- The request functions (`*Requests.ts`) stay as they are: they call `api`, translate the answer
  into our own typed result and never throw. Hooks and forms only decide when to call them.
- A button that leads away after a write (log in, sign-up check, log out) stays disabled until the
  next page is there, so it cannot be sent twice.
- Opening an email link sends its write once per link (`sendOncePerLink`), also when React runs
  the effect twice.
- Fetching the CSRF cookie stays inside the write's request function; it is a step of that write,
  not a call of its own.

Rejected:

- Mixing TanStack Query for reads with `useTransition` for writes: it works, but it leaves two
  patterns for one job.
- Turning the email link writes into queries: a `POST` that uses up a one-time token is a change,
  not a read, and must not be loaded again on focus or reconnect.

## Consequences

- No form keeps its own pending state any more; the pattern is the same in every feature.
- Tests of the request functions do not change; the e2e tests prove the behaviour stayed the same.
- New features call the backend through a `useQuery` or `useMutation` in their own named hook.
