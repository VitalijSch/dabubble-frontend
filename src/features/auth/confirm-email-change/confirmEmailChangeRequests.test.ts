import { describe, expect, it } from "vitest";

import { createApi } from "@/lib/api";

import type { EmailLink } from "../session/emailLink";
import { CONFIRM_EMAIL_CHANGE_FAILED, confirmEmailChange } from "./confirmEmailChangeRequests";

const link: EmailLink = { uid: "MQ", token: "cz8k1x-0f3b5c7d9e1a2b4c6d8e" };
const LINK_UNUSABLE = "Dieser Link ist ungültig, abgelaufen oder wurde bereits verwendet.";
const EMAIL_TAKEN_MEANWHILE =
  "Diese E-Mail-Adresse wird inzwischen von einem anderen Konto verwendet.";

function apiAnswering(response: () => Response) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    getCookies: () => "",
    fetch: async (request) => {
      requests.push(request);
      return response();
    },
  });
  return { api, requests };
}

const changed = () => new Response(null, { status: 204 });

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("confirmEmailChange", () => {
  it("posts the uid and the token of the link and succeeds on 204", async () => {
    const { api, requests } = apiAnswering(changed);

    expect(await confirmEmailChange(api, link)).toEqual({ ok: true });
    expect(requests[0]?.method).toBe("POST");
    expect(requests[0]?.url).toBe("http://api.test/api/v1/me/email/confirm/");
    expect(await requests[0]?.json()).toEqual(link);
  });

  it.each([
    ["the link is invalid, expired or already used", LINK_UNUSABLE],
    ["another account took the email meanwhile", EMAIL_TAKEN_MEANWHILE],
  ])("shows the backend's message when %s", async (_, detail) => {
    const { api } = apiAnswering(() => json({ detail }, 400));

    expect(await confirmEmailChange(api, link)).toEqual({ ok: false, message: detail });
  });

  it("shows the backend's detail when there were too many attempts", async () => {
    const { api } = apiAnswering(() => json({ detail: "Zu viele Anfragen." }, 429));

    expect(await confirmEmailChange(api, link)).toEqual({
      ok: false,
      message: "Zu viele Anfragen.",
    });
  });

  it.each([
    ["a server error", () => Promise.resolve(new Response("oops", { status: 500 }))],
    ["field errors", () => Promise.resolve(json({ uid: ["Dieses Feld ist zwingend."] }, 400))],
    ["no connection", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])("falls back to a generic message on %s", async (_, answer) => {
    const api = createApi({ baseUrl: "http://api.test", getCookies: () => "", fetch: answer });

    expect(await confirmEmailChange(api, link)).toEqual({
      ok: false,
      message: CONFIRM_EMAIL_CHANGE_FAILED,
    });
  });
});
