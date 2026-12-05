import { builtInPictureOf, PLACEHOLDER_PICTURE, type ProfilePicture } from "@/features/avatars";
import type { Api, Schema } from "@/lib/api";
import { isAvatarId } from "@/lib/avatars";
import { isTemporaryStatus } from "@/lib/tryAgain";

export const PROFILE_NOT_LOADED =
  "Dein Profil konnte gerade nicht geladen werden. Bitte lade die Seite neu.";

export type LoggedInUser = {
  fullName: string;
  email: string;
  picture: ProfilePicture;
  isGuest: boolean;
  hasPassword: boolean;
  pendingEmail: string;
};

export type LoggedInUserAnswer =
  | { kind: "loaded"; user: LoggedInUser }
  | { kind: "loggedOut" }
  | { kind: "temporaryFailure" }
  | { kind: "failed"; message: string };

type User = Schema<"User">;

const NOT_LOGGED_IN_STATUSES = new Set([401, 403]);
const LOGGED_OUT: LoggedInUserAnswer = { kind: "loggedOut" };
const TEMPORARY_FAILURE: LoggedInUserAnswer = { kind: "temporaryFailure" };
const FAILED: LoggedInUserAnswer = { kind: "failed", message: PROFILE_NOT_LOADED };

export async function loadLoggedInUser(
  api: Api,
  signal?: AbortSignal,
): Promise<LoggedInUserAnswer> {
  const delivery = await askWhoIsLoggedIn(api, signal);
  if (!delivery.isDelivered) return TEMPORARY_FAILURE;
  const { data, response } = delivery.reply;
  if (data !== undefined) return { kind: "loaded", user: loggedInUserOf(data) };
  return answerForFailedStatus(response.status);
}

function answerForFailedStatus(status: number): LoggedInUserAnswer {
  if (NOT_LOGGED_IN_STATUSES.has(status)) return LOGGED_OUT;
  if (isTemporaryStatus(status)) return TEMPORARY_FAILURE;
  return FAILED;
}

async function askWhoIsLoggedIn(api: Api, signal: AbortSignal | undefined) {
  try {
    return { isDelivered: true, reply: await api.GET("/api/v1/me/", { signal }) } as const;
  } catch {
    return { isDelivered: false } as const;
  }
}

export function loggedInUserOf(user: User): LoggedInUser {
  return {
    fullName: user.full_name,
    email: user.email,
    picture: profilePictureOf(user),
    isGuest: user.is_guest,
    hasPassword: user.has_password,
    pendingEmail: user.pending_email,
  };
}

function profilePictureOf({ avatar, default_avatar }: User): ProfilePicture {
  if (avatar !== null) return { kind: "uploaded", url: avatar };
  if (isAvatarId(default_avatar)) return builtInPictureOf(default_avatar);
  return PLACEHOLDER_PICTURE;
}
