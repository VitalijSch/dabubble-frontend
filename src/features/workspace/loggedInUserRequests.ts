import type { Api, Schema } from "@/lib/api";
import { builtInAvatarSrc, isAvatarId, PLACEHOLDER_AVATAR_SRC } from "@/lib/avatars";

export const PROFILE_NOT_LOADED =
  "Dein Profil konnte gerade nicht geladen werden. Bitte lade die Seite neu.";

export type ProfilePicture =
  | { kind: "uploaded"; url: string }
  | { kind: "built-in"; src: string }
  | { kind: "placeholder"; src: string };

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
  | { kind: "failed"; message: string };

type User = Schema<"User">;

const NOT_LOGGED_IN = 403;
const LOGGED_OUT: LoggedInUserAnswer = { kind: "loggedOut" };
const FAILED: LoggedInUserAnswer = { kind: "failed", message: PROFILE_NOT_LOADED };
export const PLACEHOLDER_PICTURE: ProfilePicture = {
  kind: "placeholder",
  src: PLACEHOLDER_AVATAR_SRC,
};

export async function loadLoggedInUser(api: Api): Promise<LoggedInUserAnswer> {
  const delivery = await askWhoIsLoggedIn(api);
  if (!delivery.isDelivered) return FAILED;
  const { data, response } = delivery.reply;
  if (data !== undefined) return { kind: "loaded", user: loggedInUserOf(data) };
  return response.status === NOT_LOGGED_IN ? LOGGED_OUT : FAILED;
}

async function askWhoIsLoggedIn(api: Api) {
  try {
    return { isDelivered: true, reply: await api.GET("/api/v1/me/") } as const;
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
  if (isAvatarId(default_avatar))
    return { kind: "built-in", src: builtInAvatarSrc(default_avatar) };
  return PLACEHOLDER_PICTURE;
}
