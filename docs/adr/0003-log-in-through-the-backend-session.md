# 3. Log in through the backend's session

Date: 2026-11-30

## Status

Accepted

## Context

The backend logs users in with Django sessions (backend ADR 0002): `GET /api/v1/auth/csrf/`
sets the `csrftoken` cookie, `POST /api/v1/auth/login/` starts the session and sets `sessionid`.
`sessionid` is `HttpOnly` and belongs to the API's host. In production the API runs on its own
subdomain, so the Next.js proxy (`src/proxy.ts`), which decides between the login page and the
app, never sees it.

## Decision

- The browser calls the backend directly through `api` from `@/lib/api`, so the session cookie
  stays between the browser and the backend. Next.js never holds the session.
- Every login fetches a fresh CSRF cookie first, then posts email and password. Logging in
  rotates the token, and the client reads the cookie on every request anyway.
- After a successful login the frontend sets its own cookie, `dabubble_session`, for its whole
  origin. It only steers the proxy's redirects; it proves nothing and grants nothing. The backend
  still checks `sessionid` on every request. It lives as long as Django's default session
  (two weeks) and is `Secure` on HTTPS.
- The guest login (`POST /api/v1/auth/guest-login/`, backend ADR 0003) takes the same steps
  without a body. A guest's session and account end after one day, so after a guest login
  `dabubble_session` lives one day too; otherwise the proxy would open the app for a guest who
  no longer exists.
- The backend's messages are shown as they come (German, ready to show). A failed CSRF check,
  a server error or no connection shows one generic login message.

Rejected: logging in through a Next.js route handler that forwards the cookies. It would put
the session into the frontend server and needs cookie rewriting between the two domains.

## Consequences

- Logout must clear `dabubble_session` as well as call `auth/logout/`.
- When the backend session ends before `dabubble_session` does, the app is opened but its API
  calls answer `403`; the app then has to send the user back to the login page.
