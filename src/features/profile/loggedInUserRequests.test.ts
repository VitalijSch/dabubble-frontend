import { describe, expect, it } from "vitest";

import { createApi, type Schema } from "@/lib/api";
import { PLACEHOLDER_AVATAR_SRC } from "@/lib/avatars";

import { loadLoggedInUser, PROFILE_NOT_LOADED } from "./loggedInUserRequests";

const FREDERIK: Schema<"User"> = {
  id: 1,
  email: "frederik@gmail.com",
  full_name: "Frederik Beck",
  avatar: null,
  default_avatar: "avatar_2",
  date_joined: "2026-11-30T10:00:00Z",
  is_guest: false,
  has_password: true,
  pending_email: "",
};

const UPLOADED_PICTURE = "http://api.test/media/avatars/frederik.png";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function apiAnswering(answer: (request: Request) => Promise<Response>) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    getCookies: () => "",
    fetch: async (request) => {
      requests.push(request);
      return answer(request);
    },
  });
  return { api, requests };
}

const apiKnowing = (user: Schema<"User">) => apiAnswering(async () => json(user, 200)).api;

function answerWhenCancelled(request: Request): Promise<Response> {
  return new Promise((_, reject) => {
    const cancel = () => reject(request.signal.reason);
    if (request.signal.aborted) cancel();
    request.signal.addEventListener("abort", cancel);
  });
}

describe("loadLoggedInUser", () => {
  it("asks the backend who is logged in, with the session cookie", async () => {
    const { api, requests } = apiAnswering(async () => json(FREDERIK, 200));

    await loadLoggedInUser(api);

    const [me] = requests;
    expect(me?.method).toBe("GET");
    expect(me?.url).toBe("http://api.test/api/v1/me/");
    expect(me?.credentials).toBe("include");
  });

  it("shows the user's full name, email and chosen avatar", async () => {
    expect(await loadLoggedInUser(apiKnowing(FREDERIK))).toEqual({
      kind: "loaded",
      user: {
        fullName: "Frederik Beck",
        email: "frederik@gmail.com",
        picture: { kind: "built-in", id: "avatar_2", src: "/avatars/avatar_2.png" },
        isGuest: false,
        hasPassword: true,
        pendingEmail: "",
      },
    });
  });

  it("tells that the user is a guest", async () => {
    const answer = await loadLoggedInUser(apiKnowing({ ...FREDERIK, is_guest: true }));

    expect(answer).toMatchObject({ kind: "loaded", user: { isGuest: true } });
  });

  it("tells that the user has no password", async () => {
    const answer = await loadLoggedInUser(apiKnowing({ ...FREDERIK, has_password: false }));

    expect(answer).toMatchObject({ kind: "loaded", user: { hasPassword: false } });
  });

  it("tells the new email that waits for the link to be opened", async () => {
    const answer = await loadLoggedInUser(
      apiKnowing({ ...FREDERIK, pending_email: "frederik.neu@beispiel.de" }),
    );

    expect(answer).toMatchObject({
      kind: "loaded",
      user: { pendingEmail: "frederik.neu@beispiel.de" },
    });
  });

  it("shows the uploaded picture instead of the chosen avatar", async () => {
    const answer = await loadLoggedInUser(apiKnowing({ ...FREDERIK, avatar: UPLOADED_PICTURE }));

    expect(answer).toMatchObject({
      kind: "loaded",
      user: { picture: { kind: "uploaded", url: UPLOADED_PICTURE } },
    });
  });

  it("shows the placeholder when the user has no avatar yet", async () => {
    const answer = await loadLoggedInUser(apiKnowing({ ...FREDERIK, default_avatar: "" }));

    expect(answer).toMatchObject({
      kind: "loaded",
      user: { picture: { kind: "placeholder", src: PLACEHOLDER_AVATAR_SRC } },
    });
  });

  it("shows the placeholder for the backend's placeholder avatar", async () => {
    const answer = await loadLoggedInUser(apiKnowing({ ...FREDERIK, default_avatar: "avatar_0" }));

    expect(answer).toMatchObject({
      kind: "loaded",
      user: { picture: { kind: "placeholder", src: PLACEHOLDER_AVATAR_SRC } },
    });
  });

  it("reports the user as logged out when the backend session has ended", async () => {
    const { api } = apiAnswering(async () =>
      json({ detail: "Anmeldedaten fehlen oder sind ungültig." }, 403),
    );

    expect(await loadLoggedInUser(api)).toEqual({ kind: "loggedOut" });
  });

  it("reports the user as logged out when the backend does not know the session", async () => {
    const { api } = apiAnswering(async () => json({ detail: "Nicht angemeldet." }, 401));

    expect(await loadLoggedInUser(api)).toEqual({ kind: "loggedOut" });
  });

  it.each([500, 502, 503, 504])("fails for now on a server error %i", async (status) => {
    const { api } = apiAnswering(async () => new Response("oops", { status }));

    expect(await loadLoggedInUser(api)).toEqual({ kind: "temporaryFailure" });
  });

  it("fails for now without a connection", async () => {
    const { api } = apiAnswering(() => Promise.reject(new TypeError("Failed to fetch")));

    expect(await loadLoggedInUser(api)).toEqual({ kind: "temporaryFailure" });
  });

  it("fails for now when the load is cancelled before the backend answers", async () => {
    const caller = new AbortController();
    const { api } = apiAnswering(answerWhenCancelled);

    const answer = loadLoggedInUser(api, caller.signal);
    caller.abort();

    expect(await answer).toEqual({ kind: "temporaryFailure" });
  });

  it("fails with a message on an answer that trying again will not change", async () => {
    const { api } = apiAnswering(async () => new Response("gone", { status: 404 }));

    expect(await loadLoggedInUser(api)).toEqual({ kind: "failed", message: PROFILE_NOT_LOADED });
  });
});
