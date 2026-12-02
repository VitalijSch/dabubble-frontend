import { describe, expect, it } from "vitest";

import { createApi } from "@/lib/api";

import {
  askForPasswordResetEmail,
  checkResetLink,
  PASSWORD_RESET_FAILED,
  RESET_LINK_CHECK_FAILED,
} from "./passwordResetRequests";

const EMAIL = "frederik@beispiel.de";
const LINK = { uid: "MQ", token: "cz8k1x-0f3b5c7d9e1a2b4c6d8e" };

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const csrfCookieSet = () => new Response(null, { status: 204 });

const accepted = () => new Response(null, { status: 202 });

function apiAnswering(answerReset: () => Response, answerCsrf: () => Response = csrfCookieSet) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    getCookies: () => "csrftoken=token-von-django",
    fetch: async (request) => {
      requests.push(request);
      return request.url.endsWith("/auth/csrf/") ? answerCsrf() : answerReset();
    },
  });
  return { api, requests };
}

describe("askForPasswordResetEmail", () => {
  it("fetches the CSRF cookie first, then posts the email with the token", async () => {
    const { api, requests } = apiAnswering(accepted);

    expect(await askForPasswordResetEmail(api, EMAIL)).toEqual({ ok: true });
    const [csrf, reset] = requests;
    expect(csrf?.method).toBe("GET");
    expect(csrf?.url).toBe("http://api.test/api/v1/auth/csrf/");
    expect(reset?.method).toBe("POST");
    expect(reset?.url).toBe("http://api.test/api/v1/auth/password-reset/");
    expect(reset?.headers.get("X-CSRFToken")).toBe("token-von-django");
    expect(await reset?.json()).toEqual({ email: EMAIL });
  });

  it("shows the backend's first message about the email", async () => {
    const { api } = apiAnswering(() =>
      json({ email: ["Gib eine gültige E-Mail-Adresse an.", "Noch etwas."] }, 400),
    );

    expect(await askForPasswordResetEmail(api, EMAIL)).toEqual({
      ok: false,
      message: "Gib eine gültige E-Mail-Adresse an.",
    });
  });

  it("shows a message that belongs to no field", async () => {
    const { api } = apiAnswering(() => json({ non_field_errors: ["Etwas stimmt nicht."] }, 400));

    expect(await askForPasswordResetEmail(api, EMAIL)).toEqual({
      ok: false,
      message: "Etwas stimmt nicht.",
    });
  });

  it("shows the backend's detail when there were too many requests", async () => {
    const { api } = apiAnswering(() => json({ detail: "Zu viele Anfragen." }, 429));

    expect(await askForPasswordResetEmail(api, EMAIL)).toEqual({
      ok: false,
      message: "Zu viele Anfragen.",
    });
  });

  it("does not ask for the email when the CSRF cookie could not be fetched", async () => {
    const { api, requests } = apiAnswering(accepted, () => new Response("oops", { status: 500 }));

    expect(await askForPasswordResetEmail(api, EMAIL)).toEqual({
      ok: false,
      message: PASSWORD_RESET_FAILED,
    });
    expect(requests).toHaveLength(1);
  });

  it.each([
    ["a server error", () => new Response("oops", { status: 500 })],
    ["an empty 400", () => json({}, 400)],
    ["a 400 with a detail", () => json({ detail: "Etwas stimmt nicht." }, 400)],
    ["a failed CSRF check", () => json({ detail: "CSRF-Prüfung fehlgeschlagen." }, 403)],
    ["a 429 without a detail", () => json({}, 429)],
  ])("falls back to a generic message on %s", async (_, answerReset) => {
    const { api } = apiAnswering(answerReset);

    expect(await askForPasswordResetEmail(api, EMAIL)).toEqual({
      ok: false,
      message: PASSWORD_RESET_FAILED,
    });
  });

  it("falls back to a generic message without a connection", async () => {
    const api = createApi({
      baseUrl: "http://api.test",
      getCookies: () => "",
      fetch: () => Promise.reject(new TypeError("Failed to fetch")),
    });

    expect(await askForPasswordResetEmail(api, EMAIL)).toEqual({
      ok: false,
      message: PASSWORD_RESET_FAILED,
    });
  });
});

describe("checkResetLink", () => {
  it("asks the backend whether the link from the email can still be used", async () => {
    const { api, requests } = apiAnswering(() => new Response(null, { status: 204 }));

    expect(await checkResetLink(api, LINK)).toEqual({ kind: "usable" });
    const [check] = requests;
    expect(check?.method).toBe("POST");
    expect(check?.url).toBe("http://api.test/api/v1/auth/password-reset/check/");
    expect(await check?.json()).toEqual(LINK);
  });

  it.each([
    ["invalid, expired or already used", () => json({ detail: "Link ungültig." }, 400)],
    ["malformed", () => json({ token: ["Dieses Feld ist zu lang."] }, 400)],
  ])("calls the link unusable when the backend finds it %s", async (_, answerCheck) => {
    const { api } = apiAnswering(answerCheck);

    expect(await checkResetLink(api, LINK)).toEqual({ kind: "unusable" });
  });

  it("shows the backend's detail when there were too many requests", async () => {
    const { api } = apiAnswering(() => json({ detail: "Zu viele Anfragen." }, 429));

    expect(await checkResetLink(api, LINK)).toEqual({
      kind: "failed",
      message: "Zu viele Anfragen.",
    });
  });

  it.each([
    ["a server error", () => new Response("oops", { status: 500 })],
    ["a refused request", () => json({ detail: "Nicht erlaubt." }, 403)],
    ["a 429 without a detail", () => json({}, 429)],
  ])("falls back to a generic message on %s", async (_, answerCheck) => {
    const { api } = apiAnswering(answerCheck);

    expect(await checkResetLink(api, LINK)).toEqual({
      kind: "failed",
      message: RESET_LINK_CHECK_FAILED,
    });
  });

  it("falls back to a generic message without a connection", async () => {
    const api = createApi({
      baseUrl: "http://api.test",
      getCookies: () => "",
      fetch: () => Promise.reject(new TypeError("Failed to fetch")),
    });

    expect(await checkResetLink(api, LINK)).toEqual({
      kind: "failed",
      message: RESET_LINK_CHECK_FAILED,
    });
  });
});
