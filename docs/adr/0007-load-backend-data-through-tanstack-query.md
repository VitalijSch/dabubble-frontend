# 7. Load backend data through TanStack Query

Date: 2026-12-05

## Status

Accepted

## Context

The header loads the logged-in user once, when the page opens. After a Mac wakes from sleep, the
first request fails before it reaches the backend, because the network is not back yet. The
header then asks the user to reload the page, although a second try a moment later would work.
The backend cannot fix this: only the browser knows the request failed and can try again.

Channels, threads and direct messages will load much more data the same way, and live updates
over a WebSocket will have to load the current state again after a reconnect. Every one of those
loads needs the same rules for trying again and loading again.

## Decision

- Load backend data in the browser through TanStack Query (`@tanstack/react-query`), with one
  `QueryClient` created at the top of the app.
- Try again only after temporary failures: no connection, a timeout, or 500, 502, 503 and 504.
  Pauses grow (1s, 2s, 4s, 8s, 16s), then stay at 30s, and the load never gives up on its own:
  a backend that restarts or a network that comes back late is picked up without a reload.
- The user sees a calm notice while the load tries again ("Verbindung wird wiederhergestellt…"),
  and after the first four tries an honest one ("Keine Verbindung zum Server. Wir versuchen es
  weiter…"). Only a final answer (for example 404) asks the user to reload the page.
- While the browser is offline or the tab is hidden, the tries wait and go on at once when the
  browser is back online or the tab is visible again.
- Never try again after 401 or 403; the user goes back to the login page.
- Load again when the browser comes back online, and when the tab becomes visible and the data
  is old.
- Only reads are tried again automatically. Requests that change something (`POST`, `PATCH`,
  `DELETE`) are sent once.
- Features wrap queries in their own hooks (`useLoggedInUser`), so components never see TanStack
  Query's types.
- Calls still go through `api` from `@/lib/api` (ADR 0002); TanStack Query only decides when to
  call.

Rejected:

- Our own retry helper: it would fit one request today, but would grow into caching, sharing
  results between components and loading again after a reconnect, which TanStack Query already
  does and tests.
- SWR: similar, but fewer controls over when to try again and a smaller tool set for updating
  the cache from live events.

## Consequences

- A new dependency, and a provider in the root layout.
- TanStack Query's default of trying three times after every error is replaced by our rules.
- Logging out and hiding a page must clear the cached data, so the next user never sees it.
