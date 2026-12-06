import { describe, expect, expectTypeOf, it } from "vitest";

import {
  type Api,
  backendUrlOf,
  createApi,
  notificationsUrlOf,
  readCookie,
  type Schema,
} from "./client";

function fakeFetchThatRecordsRequests(response: () => Response) {
  const requests: Request[] = [];
  const fetch = async (request: Request) => {
    requests.push(request);
    return response();
  };
  return { fetch, requests };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("readCookie", () => {
  it("finds a cookie among others", () => {
    expect(readCookie("sessionid=abc; csrftoken=t0k3n; theme=dark", "csrftoken")).toBe("t0k3n");
  });

  it("decodes the value", () => {
    expect(readCookie("csrftoken=a%20b", "csrftoken")).toBe("a b");
  });

  it("keeps an equals sign that is part of the value", () => {
    expect(readCookie("csrftoken=a=b==", "csrftoken")).toBe("a=b==");
  });

  it("returns undefined when the cookie is missing", () => {
    expect(readCookie("sessionid=abc", "csrftoken")).toBeUndefined();
    expect(readCookie("", "csrftoken")).toBeUndefined();
  });
});

describe("backendUrlOf", () => {
  it("puts the path under the backend's address, for links the browser opens itself", () => {
    expect(backendUrlOf("http://api.test", "/api/v1/auth/google/")).toBe(
      "http://api.test/api/v1/auth/google/",
    );
  });

  it("joins an address that ends with a slash without a double slash", () => {
    expect(backendUrlOf("http://api.test/", "/api/v1/auth/google/")).toBe(
      "http://api.test/api/v1/auth/google/",
    );
  });

  it("keeps a path the backend is served under", () => {
    expect(backendUrlOf("https://dabubble.test/backend", "/api/v1/auth/google/")).toBe(
      "https://dabubble.test/backend/api/v1/auth/google/",
    );
  });
});

describe("notificationsUrlOf", () => {
  it("opens the notifications socket on the backend's host over ws", () => {
    expect(notificationsUrlOf("http://localhost:8000")).toBe(
      "ws://localhost:8000/ws/notifications/",
    );
  });

  it("uses wss when the backend is served over https", () => {
    expect(notificationsUrlOf("https://api.dabubble.test")).toBe(
      "wss://api.dabubble.test/ws/notifications/",
    );
  });

  it("joins an address that ends with a slash without a double slash", () => {
    expect(notificationsUrlOf("http://api.test/")).toBe("ws://api.test/ws/notifications/");
  });

  it("keeps a path the backend is served under", () => {
    expect(notificationsUrlOf("https://dabubble.test/backend")).toBe(
      "wss://dabubble.test/backend/ws/notifications/",
    );
  });
});

describe("createApi", () => {
  it("calls the backend under the base URL and sends the session cookie", async () => {
    const { fetch, requests } = fakeFetchThatRecordsRequests(
      () => new Response(null, { status: 204 }),
    );
    const api = createApi({ baseUrl: "http://api.test", fetch, getCookies: () => "" });

    await api.POST("/api/v1/auth/sign-up/check/", {
      body: {
        full_name: "Ada Lovelace",
        email: "ada@example.com",
        password: "c0rrect-horse-battery",
        accept_privacy_policy: true,
      },
    });

    expect(requests[0]?.url).toBe("http://api.test/api/v1/auth/sign-up/check/");
    expect(requests[0]?.credentials).toBe("include");
  });

  it("sends the CSRF token from the cookie on unsafe methods", async () => {
    const { fetch, requests } = fakeFetchThatRecordsRequests(
      () => new Response(null, { status: 204 }),
    );
    const api = createApi({
      baseUrl: "http://api.test",
      fetch,
      getCookies: () => "sessionid=abc; csrftoken=t0k3n",
    });

    await api.POST("/api/v1/auth/verify-email/", { body: { uid: "MQ", token: "abc" } });

    expect(requests[0]?.headers.get("X-CSRFToken")).toBe("t0k3n");
  });

  it("doesn't send a CSRF token on safe methods", async () => {
    const { fetch, requests } = fakeFetchThatRecordsRequests(() => json({}));
    const api = createApi({ baseUrl: "http://api.test", fetch, getCookies: () => "csrftoken=x" });

    await api.GET("/api/v1/me/");

    expect(requests[0]?.headers.has("X-CSRFToken")).toBe(false);
  });

  it("returns field errors typed from the schema", async () => {
    const { fetch } = fakeFetchThatRecordsRequests(() =>
      json({ email: ["Diese E-Mail-Adresse wird bereits verwendet."] }, 400),
    );
    const api = createApi({ baseUrl: "http://api.test", fetch, getCookies: () => "" });

    const { error, response } = await api.POST("/api/v1/auth/sign-up/check/", {
      body: {
        full_name: "Ada Lovelace",
        email: "ada@example.com",
        password: "c0rrect-horse-battery",
        accept_privacy_policy: true,
      },
    });

    expect(response.status).toBe(400);
    expect(error && "email" in error ? error.email : undefined).toEqual([
      "Diese E-Mail-Adresse wird bereits verwendet.",
    ]);
  });

  it("knows only the endpoints the backend has", () => {
    type GetPath = Parameters<Api["GET"]>[0];

    expectTypeOf<"/api/v1/me/">().toExtend<GetPath>();
    expectTypeOf<"/api/v1/does-not-exist/">().not.toExtend<GetPath>();
  });

  it("asks for every field the backend requires in a request body", () => {
    type SignUpDetails = Schema<"SignUpDetailsRequest">;
    const details = { full_name: "Ada", email: "ada@example.com", password: "secret" };

    expectTypeOf({ ...details, accept_privacy_policy: true }).toExtend<SignUpDetails>();
    expectTypeOf(details).not.toExtend<SignUpDetails>();
  });
});
