# 4. Log in with Google through the backend

Date: 2026-11-30

## Status

Accepted

## Context

Users can log in with their Google account. The login itself must end in the backend's Django
session (ADR 0003), which only the backend can start. Google offers a popup in the page (Google
Identity Services) or the classic redirect flow.

## Decision

- The backend is the only OAuth client ("Backend for Frontend", as recommended by the IETF
  guidance "OAuth 2.0 for Browser-Based Applications"). It runs the authorization code flow with
  PKCE, `state` and `nonce` and keeps the client secret. Google's tokens never reach the browser,
  and no Google script runs on our pages.
- "Anmelden mit Google" is a plain link to `GET {API_URL}/api/v1/auth/google/`, built with
  `backendUrl` from `@/lib/api`. It is not a `fetch`: the browser itself has to travel to Google.
- The backend sends the browser back to `/login/google` with `?result=success` or
  `?error=<reason>` (`cancelled`, `emailNotVerified`, `tooManyRequests`, `failed`). Each reason
  has a German message; a reason we don't know yet shows the generic one.
- Anyone can type `?result=success`, so the page asks `GET /api/v1/me/` before it trusts it. Only
  then does it set `dabubble_session` (a member's two weeks) and open the app.
- The frontend never calls `auth/google/callback/`; only Google sends the browser there.

Rejected: the Google popup with a code sent to the backend. It works with our own button too,
but it can't use PKCE, it loads Google's script into our page and it breaks when popups are
blocked.

## Consequences

- `/login/google` sits under `/login`, so the proxy treats it as a guest-only page: someone who
  already has `dabubble_session` is sent to the app.
- Opening `/login/google` without Google's answer leads to the login page. The redirect happens
  while the page streams, so it answers `200` first and then moves the browser.
