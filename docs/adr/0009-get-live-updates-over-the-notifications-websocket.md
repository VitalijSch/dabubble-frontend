# 9. Get live updates over the notifications WebSocket

Date: 2026-12-06

## Status

Accepted

## Context

The direct message list shows a green dot for friends who are online. The backend counts a user
as online only while one of their tabs holds an open connection to its notifications WebSocket
(`ws/notifications/`, backend ADR 0008 and 0009). The frontend opens no WebSocket yet, so every
friend always looks offline, and the list only changes after a reload.

The backend sends small events that name what changed and its id, never the new state:
`{"type": "friend.online", "friend_id": 7}`. The REST endpoints stay the truth. A connection
whose session ends while it is open is closed with code `4401`. The backend keeps the connection fresh on its
own; the browser sends nothing.

## Decision

- Each logged-in tab opens one WebSocket to the backend's `ws/notifications/` while the chat page
  is shown, and closes it when the page goes away.
- The URL comes from `NEXT_PUBLIC_API_URL`: `http` becomes `ws`, `https` becomes `wss`. The
  browser sends the backend's session cookie with the handshake.
- Every incoming message is checked with a Zod schema. Unknown or broken messages are ignored, so
  a newer backend cannot break an older frontend.
- An event never writes into the cache. It only marks the matching TanStack Query queries as
  stale (ADR 0007), so they load again through the same rules as every other read.
  `friend.online`, `friend.offline`, `friendship.ended` and `friend_invitation.accepted` reload
  the friends. `friend_invitation.sent`, `friend_invitation.accepted` and
  `friend_invitation.removed` reload the received and the sent invitations: the backend sends
  them to both people and does not say which side the user is on.
- `friend_invitation.removed` shows no message: the backend does not say whether the invitation
  was declined or withdrawn, and a decline stays silent (backend ADR 0008).
- One function handles each kind of event.
- After every successful connect, including the first one, the friends, the received and the sent
  invitations load again: events sent while the socket was closed are lost, and the reload
  catches up.
- After an unexpected close the socket opens again with the same growing pauses as the reads
  (1s, 2s, 4s, 8s, 16s, then 30s) and never gives up on its own.
- A close with `4401` says that the login behind an open connection has ended. The tab then
  forgets everything it loaded and loads it again (changed on 2026-12-31; before, the tab stopped
  its live updates and showed nothing). If nobody is logged in any more, the profile load sends
  the user to the login page. If someone else logged in from another tab, the page shows the new
  user.
- After a `4401` the socket opens again like after every other close, so the new user gets live
  updates. This cannot turn into a fast loop: without a valid login the backend refuses the
  connection before it opens (the browser sees `1006`), and the pauses grow.

Rejected:

- Asking the backend for the friends every few seconds: the backend would still count nobody as
  online, and most requests would bring nothing new.
- Putting the new state from an event straight into the cache: events carry only ids, and two
  sources of truth can disagree.
- A WebSocket library (`socket.io`, `reconnecting-websocket`): the backend speaks plain
  WebSocket, and reconnecting with our own pauses is a few lines.
- Reloading the whole page after a `4401`: it shows the same result, but the user sees the page
  start from nothing.

## Consequences

- A friend is online only while they have the app open in a tab.
- Every event costs one REST request for each list it reloads.
- Production needs `wss`, and the frontend's origin in the backend's
  `WEBSOCKET_ALLOWED_ORIGINS`.
- End-to-end tests answer the WebSocket with Playwright's `page.routeWebSocket`, so they never
  reach a real backend.
