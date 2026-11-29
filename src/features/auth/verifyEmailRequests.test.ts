import { describe, expect, it } from "vitest";

import { createApi } from "@/lib/api";

import type { VerificationLink } from "./verificationLink";
import { VERIFY_EMAIL_FAILED, verifyEmail, verifyEmailOncePerLink } from "./verifyEmailRequests";

const link: VerificationLink = { uid: "MQ", token: "cz8k1x-0f3b5c7d9e1a2b4c6d8e" };
const LINK_UNUSABLE = "Dieser Link ist ungültig, abgelaufen oder wurde bereits verwendet.";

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

const verified = () => new Response(null, { status: 204 });

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("verifyEmail", () => {
  it("posts the uid and the token of the link and succeeds on 204", async () => {
    const { api, requests } = apiAnswering(verified);

    expect(await verifyEmail(api, link)).toEqual({ ok: true });
    expect(requests[0]?.method).toBe("POST");
    expect(requests[0]?.url).toBe("http://api.test/api/v1/auth/verify-email/");
    expect(await requests[0]?.json()).toEqual(link);
  });

  it("shows the backend's message when the link is invalid, expired or already used", async () => {
    const { api } = apiAnswering(() => json({ detail: LINK_UNUSABLE }, 400));

    expect(await verifyEmail(api, link)).toEqual({ ok: false, message: LINK_UNUSABLE });
  });

  it("shows the backend's detail when there were too many attempts", async () => {
    const { api } = apiAnswering(() => json({ detail: "Zu viele Anfragen." }, 429));

    expect(await verifyEmail(api, link)).toEqual({ ok: false, message: "Zu viele Anfragen." });
  });

  it.each([
    ["a server error", () => Promise.resolve(new Response("oops", { status: 500 }))],
    ["field errors", () => Promise.resolve(json({ uid: ["Dieses Feld ist zwingend."] }, 400))],
    ["no connection", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])("falls back to a generic message on %s", async (_, answer) => {
    const api = createApi({ baseUrl: "http://api.test", getCookies: () => "", fetch: answer });

    expect(await verifyEmail(api, link)).toEqual({ ok: false, message: VERIFY_EMAIL_FAILED });
  });
});

describe("verifyEmailOncePerLink", () => {
  it("sends the same link to the backend only once, however often it is asked", async () => {
    const { api, requests } = apiAnswering(verified);
    const verifyEmailOnce = verifyEmailOncePerLink(api);

    const answers = await Promise.all([verifyEmailOnce(link), verifyEmailOnce({ ...link })]);

    expect(answers).toEqual([{ ok: true }, { ok: true }]);
    expect(requests).toHaveLength(1);
  });

  it("sends another link to the backend again", async () => {
    const { api, requests } = apiAnswering(verified);
    const verifyEmailOnce = verifyEmailOncePerLink(api);

    await verifyEmailOnce(link);
    await verifyEmailOnce({ uid: "Mg", token: link.token });

    expect(requests).toHaveLength(2);
  });
});
