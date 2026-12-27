import { describe, expect, it } from "vitest";

import { createApi } from "@/lib/api";

import { FRIEND_NOT_REMOVED, removeFriend } from "./friendRemovalRequests";

const FRIEND_ID = 5;
const NOT_REMOVED = { ok: false, message: FRIEND_NOT_REMOVED };

const statusOnly = (status: number) => () => new Response(null, { status });
const networkDown = () => {
  throw new TypeError("Failed to fetch");
};

function apiAnswering(answerRemoval: () => Response) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    getCookies: () => "csrftoken=token-von-django",
    fetch: async (request) => {
      requests.push(request);
      return request.url.endsWith("/auth/csrf/") ? statusOnly(204)() : answerRemoval();
    },
  });
  return { api, requests };
}

describe("removeFriend", () => {
  it("asks the backend to end the friendship, with the CSRF token", async () => {
    const { api, requests } = apiAnswering(statusOnly(204));

    expect(await removeFriend(api, FRIEND_ID)).toEqual({ ok: true });
    const [, removal] = requests;
    expect(removal?.method).toBe("DELETE");
    expect(removal?.url).toBe("http://api.test/api/v1/friends/5/");
    expect(removal?.headers.get("X-CSRFToken")).toBe("token-von-django");
  });

  it("counts a friendship that has already ended as removed", async () => {
    const { api } = apiAnswering(statusOnly(404));

    expect(await removeFriend(api, FRIEND_ID)).toEqual({ ok: true });
  });

  it.each([
    ["the backend refuses", statusOnly(403)],
    ["the backend fails", statusOnly(500)],
    ["the backend cannot be reached", networkDown],
  ])("tells that the friend was not removed when %s", async (_case, answer) => {
    const { api } = apiAnswering(answer);

    expect(await removeFriend(api, FRIEND_ID)).toEqual(NOT_REMOVED);
  });
});
