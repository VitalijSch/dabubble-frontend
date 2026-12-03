import { describe, expect, it } from "vitest";

import { builtInPictureOf } from "@/features/avatars";
import { createApi, type Schema } from "@/lib/api";

import type { LoggedInUser } from "./loggedInUserRequests";
import { PROFILE_NOT_SAVED, saveProfileChanges } from "./profileChangeRequests";

const FREDERIK: LoggedInUser = {
  fullName: "Frederik Beck",
  email: "frederik@beispiel.de",
  picture: builtInPictureOf("avatar_2"),
  isGuest: false,
  hasPassword: true,
  pendingEmail: "",
};

const NOAH: Schema<"User"> = {
  id: 1,
  email: "frederik@beispiel.de",
  full_name: "Noah Braun",
  avatar: null,
  default_avatar: "avatar_2",
  date_joined: "2026-11-30T10:00:00Z",
  is_guest: false,
  has_password: true,
  pending_email: "",
};

const PHOTO = new File([new Uint8Array(8)], "ich.png", { type: "image/png" });

const NEW_NAME = { name: "Noah Braun" };
const NEW_PICTURE = { picture: { kind: "upload", file: PHOTO, previewUrl: "blob:ich" } } as const;
const NEW_AVATAR = { picture: { kind: "built-in", id: "avatar_5" } } as const;
const NEW_EMAIL = { email: { address: "frederik.neu@beispiel.de", password: "Geheim123!" } };
const RENAMED = { ...FREDERIK, fullName: "Noah Braun" };
const UPLOADED_URL = "http://api.test/media/avatars/ich.png";
const WAITING_FOR_LINK = { ...FREDERIK, pendingEmail: "frederik.neu@beispiel.de" };

type Answers = { csrf?: () => Response; name?: () => Response; email?: () => Response };

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const noContent = () => new Response(null, { status: 204 });
const accepted = () => new Response(null, { status: 202 });
const renamed = () => json(NOAH, 200);
const withNewPicture = () =>
  json({ ...NOAH, full_name: FREDERIK.fullName, avatar: UPLOADED_URL }, 200);
const withNewAvatar = () =>
  json({ ...NOAH, full_name: FREDERIK.fullName, default_avatar: "avatar_5" }, 200);
const serverError = () => new Response("oops", { status: 500 });

function apiAnswering({ csrf = noContent, name = renamed, email = accepted }: Answers) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    getCookies: () => "csrftoken=token-von-django",
    fetch: async (request) => {
      requests.push(request);
      if (request.url.endsWith("/auth/csrf/")) return csrf();
      return request.url.endsWith("/me/email/") ? email() : name();
    },
  });
  return { api, requests };
}

const notSaved = (fields: object) => ({
  kind: "notSaved",
  user: FREDERIK,
  fieldErrors: {},
  ...fields,
});

describe("saveProfileChanges", () => {
  it("asks the backend nothing when nothing changed", async () => {
    const { api, requests } = apiAnswering({});

    expect(await saveProfileChanges(api, FREDERIK, {})).toEqual({ kind: "saved", user: FREDERIK });
    expect(requests).toHaveLength(0);
  });

  it("fetches the CSRF cookie, then patches the new name with the token", async () => {
    const { api, requests } = apiAnswering({});

    await saveProfileChanges(api, FREDERIK, NEW_NAME);

    const [csrf, patch] = requests;
    expect(csrf?.url).toBe("http://api.test/api/v1/auth/csrf/");
    expect(patch?.method).toBe("PATCH");
    expect(patch?.url).toBe("http://api.test/api/v1/me/");
    expect(patch?.headers.get("X-CSRFToken")).toBe("token-von-django");
    expect(await patch?.json()).toEqual({ full_name: "Noah Braun" });
  });

  it("shows the user as the backend saved them", async () => {
    const { api } = apiAnswering({});

    expect(await saveProfileChanges(api, FREDERIK, NEW_NAME)).toEqual({
      kind: "saved",
      user: RENAMED,
    });
  });

  it("posts the new email with the current password", async () => {
    const { api, requests } = apiAnswering({});

    await saveProfileChanges(api, FREDERIK, NEW_EMAIL);

    const [, post] = requests;
    expect(requests).toHaveLength(2);
    expect(post?.method).toBe("POST");
    expect(post?.url).toBe("http://api.test/api/v1/me/email/");
    expect(post?.headers.get("X-CSRFToken")).toBe("token-von-django");
    expect(await post?.json()).toEqual({
      email: "frederik.neu@beispiel.de",
      password: "Geheim123!",
    });
  });

  it("shows the new email as waiting for the link once the backend accepted it", async () => {
    const { api } = apiAnswering({});

    expect(await saveProfileChanges(api, FREDERIK, NEW_EMAIL)).toEqual({
      kind: "saved",
      user: WAITING_FOR_LINK,
    });
  });

  it("saves the name first, then asks for the new email", async () => {
    const { api, requests } = apiAnswering({});

    const saving = await saveProfileChanges(api, FREDERIK, { ...NEW_NAME, ...NEW_EMAIL });

    expect(requests.map((request) => request.method)).toEqual(["GET", "PATCH", "POST"]);
    expect(saving).toEqual({
      kind: "saved",
      user: { ...RENAMED, pendingEmail: "frederik.neu@beispiel.de" },
    });
  });

  it("patches the new picture as a file in a multipart form", async () => {
    const { api, requests } = apiAnswering({ name: withNewPicture });

    await saveProfileChanges(api, FREDERIK, NEW_PICTURE);

    const [, patch] = requests;
    expect(patch?.method).toBe("PATCH");
    expect(patch?.url).toBe("http://api.test/api/v1/me/");
    expect(patch?.headers.get("Content-Type")).toMatch(/^multipart\/form-data; boundary=/);
    const sent = await patch?.formData();
    expect(sent?.get("avatar")).toBeInstanceOf(File);
    expect([...(sent?.keys() ?? [])]).toEqual(["avatar"]);
  });

  it("shows the picture the backend saved", async () => {
    const { api } = apiAnswering({ name: withNewPicture });

    expect(await saveProfileChanges(api, FREDERIK, NEW_PICTURE)).toEqual({
      kind: "saved",
      user: { ...FREDERIK, picture: { kind: "uploaded", url: UPLOADED_URL } },
    });
  });

  it("patches name and picture together in one request", async () => {
    const { api, requests } = apiAnswering({});

    await saveProfileChanges(api, FREDERIK, { ...NEW_NAME, ...NEW_PICTURE });

    const [, patch] = requests;
    expect(requests).toHaveLength(2);
    const sent = await patch?.formData();
    expect(sent?.get("full_name")).toBe("Noah Braun");
    expect(sent?.get("avatar")).toBeInstanceOf(File);
  });

  it("patches the chosen avatar of the pack as JSON", async () => {
    const { api, requests } = apiAnswering({ name: withNewAvatar });

    await saveProfileChanges(api, FREDERIK, NEW_AVATAR);

    const [, patch] = requests;
    expect(patch?.method).toBe("PATCH");
    expect(patch?.headers.get("Content-Type")).toBe("application/json");
    expect(await patch?.json()).toEqual({ default_avatar: "avatar_5" });
  });

  it("shows the avatar the backend saved", async () => {
    const { api } = apiAnswering({ name: withNewAvatar });

    expect(await saveProfileChanges(api, FREDERIK, NEW_AVATAR)).toEqual({
      kind: "saved",
      user: { ...FREDERIK, picture: builtInPictureOf("avatar_5") },
    });
  });

  it("patches name and avatar together in one request", async () => {
    const { api, requests } = apiAnswering({});

    await saveProfileChanges(api, FREDERIK, { ...NEW_NAME, ...NEW_AVATAR });

    const [, patch] = requests;
    expect(requests).toHaveLength(2);
    expect(await patch?.json()).toEqual({ full_name: "Noah Braun", default_avatar: "avatar_5" });
  });

  it("shows the backend's first message about the avatar on the picture", async () => {
    const { api } = apiAnswering({
      name: () => json({ default_avatar: ["Dieser Avatar existiert nicht."] }, 400),
    });

    expect(await saveProfileChanges(api, FREDERIK, NEW_AVATAR)).toEqual(
      notSaved({ fieldErrors: { picture: "Dieser Avatar existiert nicht." } }),
    );
  });

  it("shows the backend's first message about the picture on the picture", async () => {
    const { api } = apiAnswering({
      name: () => json({ avatar: ["Das Bild ist zu groß (max. 2 MB)."] }, 400),
    });

    expect(await saveProfileChanges(api, FREDERIK, NEW_PICTURE)).toEqual(
      notSaved({ fieldErrors: { picture: "Das Bild ist zu groß (max. 2 MB)." } }),
    );
  });

  it("shows the backend's first message about the name on the name field", async () => {
    const { api } = apiAnswering({
      name: () => json({ full_name: ["Dieses Feld darf nicht leer sein.", "Noch etwas."] }, 400),
    });

    expect(await saveProfileChanges(api, FREDERIK, NEW_NAME)).toEqual(
      notSaved({ fieldErrors: { name: "Dieses Feld darf nicht leer sein." } }),
    );
  });

  it("does not ask for the new email when the name was refused", async () => {
    const { api, requests } = apiAnswering({
      name: () => json({ full_name: ["Dieses Feld darf nicht leer sein."] }, 400),
    });

    await saveProfileChanges(api, FREDERIK, { ...NEW_NAME, ...NEW_EMAIL });

    expect(requests.map((request) => request.method)).toEqual(["GET", "PATCH"]);
  });

  it("shows the backend's messages about the email and the password on their fields", async () => {
    const { api } = apiAnswering({
      email: () =>
        json(
          {
            email: ["Diese E-Mail-Adresse wird bereits verwendet."],
            password: ["Das Passwort ist falsch."],
          },
          400,
        ),
    });

    expect(await saveProfileChanges(api, FREDERIK, NEW_EMAIL)).toEqual(
      notSaved({
        fieldErrors: {
          email: "Diese E-Mail-Adresse wird bereits verwendet.",
          password: "Das Passwort ist falsch.",
        },
      }),
    );
  });

  it("keeps the saved name when the new email was refused afterwards", async () => {
    const { api } = apiAnswering({
      email: () => json({ password: ["Das Passwort ist falsch."] }, 400),
    });

    expect(await saveProfileChanges(api, FREDERIK, { ...NEW_NAME, ...NEW_EMAIL })).toEqual({
      kind: "notSaved",
      user: RENAMED,
      fieldErrors: { password: "Das Passwort ist falsch." },
    });
  });

  it("shows a message that belongs to no field", async () => {
    const { api } = apiAnswering({
      name: () => json({ non_field_errors: ["Etwas stimmt nicht."] }, 400),
    });

    expect(await saveProfileChanges(api, FREDERIK, NEW_NAME)).toEqual(
      notSaved({ formError: "Etwas stimmt nicht." }),
    );
  });

  it("shows the backend's detail when there were too many requests for a new email", async () => {
    const { api } = apiAnswering({
      email: () =>
        json({ detail: "Zu viele Anfragen. Bitte versuche es später noch einmal." }, 429),
    });

    expect(await saveProfileChanges(api, FREDERIK, NEW_EMAIL)).toEqual(
      notSaved({ formError: "Zu viele Anfragen. Bitte versuche es später noch einmal." }),
    );
  });

  it("shows the backend's detail when it refuses the new email", async () => {
    const { api } = apiAnswering({
      email: () => json({ detail: "Diese E-Mail-Adresse kann nicht verwendet werden." }, 400),
    });

    expect(await saveProfileChanges(api, FREDERIK, NEW_EMAIL)).toEqual(
      notSaved({ formError: "Diese E-Mail-Adresse kann nicht verwendet werden." }),
    );
  });

  it("does not send the changes when the CSRF cookie could not be fetched", async () => {
    const { api, requests } = apiAnswering({ csrf: serverError });

    expect(await saveProfileChanges(api, FREDERIK, { ...NEW_NAME, ...NEW_EMAIL })).toEqual(
      notSaved({ formError: PROFILE_NOT_SAVED }),
    );
    expect(requests).toHaveLength(1);
  });

  it.each([
    ["a server error", serverError],
    ["an empty 400", () => json({}, 400)],
    ["a refused guest or Google account", () => json({ detail: "Nicht erlaubt." }, 403)],
    ["an answer without the saved profile", () => new Response(null, { status: 200 })],
  ])("falls back to a generic message when the name gets %s", async (_, name) => {
    const { api } = apiAnswering({ name });

    expect(await saveProfileChanges(api, FREDERIK, NEW_NAME)).toEqual(
      notSaved({ formError: PROFILE_NOT_SAVED }),
    );
  });

  it.each([
    ["a server error", serverError],
    ["an empty 400", () => json({}, 400)],
    ["a 429 without a detail", () => json({}, 429)],
  ])("falls back to a generic message when the new email gets %s", async (_, email) => {
    const { api } = apiAnswering({ email });

    expect(await saveProfileChanges(api, FREDERIK, NEW_EMAIL)).toEqual(
      notSaved({ formError: PROFILE_NOT_SAVED }),
    );
  });

  it("falls back to a generic message without a connection", async () => {
    const api = createApi({
      baseUrl: "http://api.test",
      getCookies: () => "",
      fetch: () => Promise.reject(new TypeError("Failed to fetch")),
    });

    expect(await saveProfileChanges(api, FREDERIK, NEW_NAME)).toEqual(
      notSaved({ formError: PROFILE_NOT_SAVED }),
    );
  });
});
