import type { ReceivedInvitationsState } from "../received/useReceivedInvitations";

const LABEL = "Einladungen";
const HIGHEST_SHOWN_COUNT = 99;

type InvitationsIconLook = { label: string; badge?: string };

export function invitationsIconLook(state: ReceivedInvitationsState): InvitationsIconLook {
  switch (state.kind) {
    case "loaded":
      return lookForCount(state.invitations.length);
    case "failed":
      return { label: `${LABEL} (nicht geladen)`, badge: "!" };
    case "loading":
    case "reconnecting":
    case "noConnection":
    case "loggedOut":
      return { label: LABEL };
  }
}

function lookForCount(count: number): InvitationsIconLook {
  if (count === 0) return { label: LABEL };
  return { label: `${LABEL} (${count})`, badge: shortened(count) };
}

function shortened(count: number): string {
  return count > HIGHEST_SHOWN_COUNT ? `${HIGHEST_SHOWN_COUNT}+` : String(count);
}
