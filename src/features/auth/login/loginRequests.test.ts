import { describe, expect, it } from "vitest";

import { createApi, type Schema } from "@/lib/api";

import type { LoginDetails } from "./loginChecks";
import { GUEST_LOGIN_FAILED, LOGIN_FAILED, logIn, logInAsGuest } from "./loginRequests";

const details: LoginDetails = { email: "frederik@beispiel.de", password: "geheim123" };

const user: Schema<"User"> = {
  id: 1,
  email: "frederik@beispiel.de",
  full_name: "Frederik Beck",
  avatar: null,
  default_avatar: "avatar_2",
  date_joined: "2026-11-28T10:00:00Z",
  is_guest: false,
  has_password: true,
  pending_email: "",
};

const guest: Schema<"User"> = {
  ...user,
  id: 2,
  email: "gast-7f3a@guest.invalid",
  full_name: "Gast",
  is_guest: true,
  has_password: false,
};

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const csrfCookieSet = () => new Response(null, { status: 204 });

function apiAnswering(answerLogin: () => Response, answerCsrf: () => Response = csrfCookieSet) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    getCookies: () => "csrftoken=token-von-django",
    fetch: async (request) => {
      requests.push(request);
      return request.url.endsWith("/auth/csrf/") ? answerCsrf() : answerLogin();
    },
  });
  return { api, requests };
}

describe("logIn", () => {
  it("fetches the CSRF cookie first, then posts email and password with the token", async () => {
    const { api, requests } = apiAnswering(() => json(user, 200));

    expect(await logIn(api, details)).toEqual({ ok: true });
    const [csrf, login] = requests;
    expect(csrf?.method).toBe("GET");
    expect(csrf?.url).toBe("http://api.test/api/v1/auth/csrf/");
    expect(login?.method).toBe("POST");
    expect(login?.url).toBe("http://api.test/api/v1/auth/login/");
    expect(login?.headers.get("X-CSRFToken")).toBe("token-von-django");
    expect(await login?.json()).toEqual(details);
  });

  it("shows the backend's reason for a refused login on the form", async () => {
    const { api } = apiAnswering(() =>
      json({ detail: "E-Mail-Adresse oder Passwort ist falsch." }, 400),
    );

    expect(await logIn(api, details)).toEqual({
      ok: false,
      fieldErrors: {},
      formError: "E-Mail-Adresse oder Passwort ist falsch.",
    });
  });

  it("returns the first message of each field the backend found wrong", async () => {
    const { api } = apiAnswering(() =>
      json({ email: ["Gib eine gültige E-Mail-Adresse an.", "Noch etwas."] }, 400),
    );

    expect(await logIn(api, details)).toEqual({
      ok: false,
      fieldErrors: { email: "Gib eine gültige E-Mail-Adresse an." },
    });
  });

  it("returns a message that belongs to no field for the form", async () => {
    const { api } = apiAnswering(() => json({ non_field_errors: ["Etwas stimmt nicht."] }, 400));

    expect(await logIn(api, details)).toEqual({
      ok: false,
      fieldErrors: {},
      formError: "Etwas stimmt nicht.",
    });
  });

  it("shows the backend's detail when there were too many attempts", async () => {
    const { api } = apiAnswering(() => json({ detail: "Zu viele Anfragen." }, 429));

    expect(await logIn(api, details)).toEqual({
      ok: false,
      fieldErrors: {},
      formError: "Zu viele Anfragen.",
    });
  });

  it("does not try to log in when the CSRF cookie could not be fetched", async () => {
    const { api, requests } = apiAnswering(
      () => json(user, 200),
      () => new Response("oops", { status: 500 }),
    );

    expect(await logIn(api, details)).toEqual({
      ok: false,
      fieldErrors: {},
      formError: LOGIN_FAILED,
    });
    expect(requests).toHaveLength(1);
  });

  it.each([
    ["a server error", () => new Response("oops", { status: 500 })],
    ["an empty 400", () => json({}, 400)],
    ["a failed CSRF check", () => json({ detail: "CSRF-Prüfung fehlgeschlagen." }, 403)],
    ["a 429 without a detail", () => json({}, 429)],
  ])("falls back to a generic message on %s", async (_, answerLogin) => {
    const { api } = apiAnswering(answerLogin);

    expect(await logIn(api, details)).toEqual({
      ok: false,
      fieldErrors: {},
      formError: LOGIN_FAILED,
    });
  });

  it("falls back to a generic message without a connection", async () => {
    const api = createApi({
      baseUrl: "http://api.test",
      getCookies: () => "",
      fetch: () => Promise.reject(new TypeError("Failed to fetch")),
    });

    expect(await logIn(api, details)).toEqual({
      ok: false,
      fieldErrors: {},
      formError: LOGIN_FAILED,
    });
  });
});

describe("logInAsGuest", () => {
  it("fetches the CSRF cookie first, then posts the guest login with the token and no body", async () => {
    const { api, requests } = apiAnswering(() => json(guest, 200));

    expect(await logInAsGuest(api)).toEqual({ ok: true });
    const [csrf, guestLogin] = requests;
    expect(csrf?.method).toBe("GET");
    expect(csrf?.url).toBe("http://api.test/api/v1/auth/csrf/");
    expect(guestLogin?.method).toBe("POST");
    expect(guestLogin?.url).toBe("http://api.test/api/v1/auth/guest-login/");
    expect(guestLogin?.headers.get("X-CSRFToken")).toBe("token-von-django");
    expect(await guestLogin?.text()).toBe("");
  });

  it("shows the backend's detail when there were too many guest logins", async () => {
    const { api } = apiAnswering(() => json({ detail: "Zu viele Anfragen." }, 429));

    expect(await logInAsGuest(api)).toEqual({ ok: false, message: "Zu viele Anfragen." });
  });

  it("does not try the guest login when the CSRF cookie could not be fetched", async () => {
    const { api, requests } = apiAnswering(
      () => json(guest, 200),
      () => new Response("oops", { status: 500 }),
    );

    expect(await logInAsGuest(api)).toEqual({ ok: false, message: GUEST_LOGIN_FAILED });
    expect(requests).toHaveLength(1);
  });

  it.each([
    ["a server error", () => new Response("oops", { status: 500 })],
    ["a 400 with field messages", () => json({ email: ["Etwas stimmt nicht."] }, 400)],
    ["a 400 with a detail", () => json({ detail: "Etwas stimmt nicht." }, 400)],
    ["a failed CSRF check", () => json({ detail: "CSRF-Prüfung fehlgeschlagen." }, 403)],
    ["a 429 without a detail", () => json({}, 429)],
  ])("falls back to a generic message on %s", async (_, answerGuestLogin) => {
    const { api } = apiAnswering(answerGuestLogin);

    expect(await logInAsGuest(api)).toEqual({ ok: false, message: GUEST_LOGIN_FAILED });
  });

  it("falls back to a generic message without a connection", async () => {
    const api = createApi({
      baseUrl: "http://api.test",
      getCookies: () => "",
      fetch: () => Promise.reject(new TypeError("Failed to fetch")),
    });

    expect(await logInAsGuest(api)).toEqual({ ok: false, message: GUEST_LOGIN_FAILED });
  });
});
