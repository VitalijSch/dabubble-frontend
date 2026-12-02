import { describe, expect, it } from "vitest";

import { createApi } from "@/lib/api";

import { LOG_OUT_FAILED, logOut } from "./logOutRequests";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const noContent = () => new Response(null, { status: 204 });

function apiAnswering(answerLogOut: () => Response, answerCsrf: () => Response = noContent) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    getCookies: () => "csrftoken=token-von-django",
    fetch: async (request) => {
      requests.push(request);
      return request.url.endsWith("/auth/csrf/") ? answerCsrf() : answerLogOut();
    },
  });
  return { api, requests };
}

describe("logOut", () => {
  it("fetches the CSRF cookie first, then posts the log out with the token", async () => {
    const { api, requests } = apiAnswering(noContent);

    expect(await logOut(api)).toEqual({ ok: true });
    const [csrf, logOutRequest] = requests;
    expect(csrf?.method).toBe("GET");
    expect(csrf?.url).toBe("http://api.test/api/v1/auth/csrf/");
    expect(logOutRequest?.method).toBe("POST");
    expect(logOutRequest?.url).toBe("http://api.test/api/v1/auth/logout/");
    expect(logOutRequest?.headers.get("X-CSRFToken")).toBe("token-von-django");
  });

  it("does not try to log out when the CSRF cookie could not be fetched", async () => {
    const { api, requests } = apiAnswering(noContent, () => new Response("oops", { status: 500 }));

    expect(await logOut(api)).toEqual({ ok: false, message: LOG_OUT_FAILED });
    expect(requests).toHaveLength(1);
  });

  it.each([
    ["a server error", () => new Response("oops", { status: 500 })],
    ["a failed CSRF check", () => json({ detail: "CSRF-Prüfung fehlgeschlagen." }, 403)],
  ])("says the log out did not work on %s", async (_, answerLogOut) => {
    const { api } = apiAnswering(answerLogOut);

    expect(await logOut(api)).toEqual({ ok: false, message: LOG_OUT_FAILED });
  });

  it("says the log out did not work without a connection", async () => {
    const api = createApi({
      baseUrl: "http://api.test",
      getCookies: () => "",
      fetch: () => Promise.reject(new TypeError("Failed to fetch")),
    });

    expect(await logOut(api)).toEqual({ ok: false, message: LOG_OUT_FAILED });
  });
});
