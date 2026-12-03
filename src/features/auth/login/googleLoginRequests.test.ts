import { describe, expect, it } from "vitest";

import { createApi, type Schema } from "@/lib/api";

import { GOOGLE_LOGIN_FAILED } from "./googleLoginRedirect";
import { confirmGoogleLogin } from "./googleLoginRequests";

const user: Schema<"User"> = {
  id: 1,
  email: "frederik@gmail.com",
  full_name: "Frederik Beck",
  avatar: null,
  default_avatar: "avatar_0",
  date_joined: "2026-11-30T10:00:00Z",
  is_guest: false,
  has_password: false,
  pending_email: "",
};

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function apiAnswering(answer: () => Promise<Response>) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    getCookies: () => "",
    fetch: async (request) => {
      requests.push(request);
      return answer();
    },
  });
  return { api, requests };
}

describe("confirmGoogleLogin", () => {
  it("asks the backend who is logged in", async () => {
    const { api, requests } = apiAnswering(async () => json(user, 200));

    expect(await confirmGoogleLogin(api)).toEqual({ ok: true });
    const [me] = requests;
    expect(me?.method).toBe("GET");
    expect(me?.url).toBe("http://api.test/api/v1/me/");
    expect(me?.credentials).toBe("include");
  });

  it("fails when the backend has no session, e.g. for a typed-in success address", async () => {
    const { api } = apiAnswering(async () =>
      json({ detail: "Anmeldedaten fehlen oder sind ungültig." }, 403),
    );

    expect(await confirmGoogleLogin(api)).toEqual({ ok: false, message: GOOGLE_LOGIN_FAILED });
  });

  it("fails with the generic message on a server error", async () => {
    const { api } = apiAnswering(async () => new Response("oops", { status: 500 }));

    expect(await confirmGoogleLogin(api)).toEqual({ ok: false, message: GOOGLE_LOGIN_FAILED });
  });

  it("fails with the generic message without a connection", async () => {
    const { api } = apiAnswering(() => Promise.reject(new TypeError("Failed to fetch")));

    expect(await confirmGoogleLogin(api)).toEqual({ ok: false, message: GOOGLE_LOGIN_FAILED });
  });
});
