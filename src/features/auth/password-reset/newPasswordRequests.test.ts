import { describe, expect, it } from "vitest";

import { createApi } from "@/lib/api";

import { NEW_PASSWORD_NOT_SET, setNewPassword } from "./newPasswordRequests";

const LINK = { uid: "MQ", token: "cz8k1x-0f3b5c7d9e1a2b4c6d8e" };
const NEW_PASSWORD = "Geheim123!";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const noContent = () => new Response(null, { status: 204 });

function apiAnswering(answerConfirm: () => Response, answerCsrf: () => Response = noContent) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    getCookies: () => "csrftoken=token-von-django",
    fetch: async (request) => {
      requests.push(request);
      return request.url.endsWith("/auth/csrf/") ? answerCsrf() : answerConfirm();
    },
  });
  return { api, requests };
}

describe("setNewPassword", () => {
  it("fetches the CSRF cookie first, then posts the link and the new password with the token", async () => {
    const { api, requests } = apiAnswering(noContent);

    expect(await setNewPassword(api, LINK, NEW_PASSWORD)).toEqual({ kind: "changed" });
    const [csrf, confirm] = requests;
    expect(csrf?.method).toBe("GET");
    expect(csrf?.url).toBe("http://api.test/api/v1/auth/csrf/");
    expect(confirm?.method).toBe("POST");
    expect(confirm?.url).toBe("http://api.test/api/v1/auth/password-reset/confirm/");
    expect(confirm?.headers.get("X-CSRFToken")).toBe("token-von-django");
    expect(await confirm?.json()).toEqual({ ...LINK, new_password: NEW_PASSWORD });
  });

  it.each([
    ["invalid, expired or already used", () => json({ detail: "Link ungültig." }, 400)],
    ["a broken uid", () => json({ uid: ["Ungültiger Wert."] }, 400)],
    ["a broken token", () => json({ token: ["Dieses Feld ist zu lang."] }, 400)],
  ])("calls the link unusable when the backend finds it %s", async (_, answerConfirm) => {
    const { api } = apiAnswering(answerConfirm);

    expect(await setNewPassword(api, LINK, NEW_PASSWORD)).toEqual({ kind: "linkUnusable" });
  });

  it("shows the backend's first message about a weak new password on that field", async () => {
    const { api } = apiAnswering(() =>
      json({ new_password: ["Dieses Passwort ist zu üblich.", "Noch etwas."] }, 400),
    );

    expect(await setNewPassword(api, LINK, NEW_PASSWORD)).toEqual({
      kind: "notChanged",
      fieldErrors: { newPassword: "Dieses Passwort ist zu üblich." },
    });
  });

  it("shows a message that belongs to no field", async () => {
    const { api } = apiAnswering(() => json({ non_field_errors: ["Etwas stimmt nicht."] }, 400));

    expect(await setNewPassword(api, LINK, NEW_PASSWORD)).toEqual({
      kind: "notChanged",
      fieldErrors: {},
      formError: "Etwas stimmt nicht.",
    });
  });

  it("shows the backend's detail when there were too many requests", async () => {
    const { api } = apiAnswering(() => json({ detail: "Zu viele Anfragen." }, 429));

    expect(await setNewPassword(api, LINK, NEW_PASSWORD)).toEqual({
      kind: "notChanged",
      fieldErrors: {},
      formError: "Zu viele Anfragen.",
    });
  });

  it("does not send the new password when the CSRF cookie could not be fetched", async () => {
    const { api, requests } = apiAnswering(noContent, () => new Response("oops", { status: 500 }));

    expect(await setNewPassword(api, LINK, NEW_PASSWORD)).toEqual({
      kind: "notChanged",
      fieldErrors: {},
      formError: NEW_PASSWORD_NOT_SET,
    });
    expect(requests).toHaveLength(1);
  });

  it.each([
    ["a server error", () => new Response("oops", { status: 500 })],
    ["an empty 400", () => json({}, 400)],
    ["a failed CSRF check", () => json({ detail: "CSRF-Prüfung fehlgeschlagen." }, 403)],
    ["a 429 without a detail", () => json({}, 429)],
  ])("falls back to a generic message on %s", async (_, answerConfirm) => {
    const { api } = apiAnswering(answerConfirm);

    expect(await setNewPassword(api, LINK, NEW_PASSWORD)).toEqual({
      kind: "notChanged",
      fieldErrors: {},
      formError: NEW_PASSWORD_NOT_SET,
    });
  });

  it("falls back to a generic message without a connection", async () => {
    const api = createApi({
      baseUrl: "http://api.test",
      getCookies: () => "",
      fetch: () => Promise.reject(new TypeError("Failed to fetch")),
    });

    expect(await setNewPassword(api, LINK, NEW_PASSWORD)).toEqual({
      kind: "notChanged",
      fieldErrors: {},
      formError: NEW_PASSWORD_NOT_SET,
    });
  });
});
