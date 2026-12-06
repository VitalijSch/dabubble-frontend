import { describe, expect, it } from "vitest";

import { builtInPictureOf } from "@/features/avatars";
import { createApi, type Schema } from "@/lib/api";

import { FRIENDS_NOT_LOADED, loadFriends } from "./friendRequests";

const SOFIA: Schema<"Friend"> = {
  id: 2,
  full_name: "Sofia Müller",
  avatar: null,
  default_avatar: "avatar_1",
  is_online: true,
  is_you: false,
};

const YOU: Schema<"Friend"> = {
  id: 1,
  full_name: "Frederik Beck",
  avatar: null,
  default_avatar: "avatar_2",
  is_online: true,
  is_you: true,
};

const ELISE: Schema<"Friend"> = {
  id: 4,
  full_name: "Elise Roth",
  avatar: "http://api.test/media/avatars/elise.png",
  default_avatar: "",
  is_online: false,
  is_you: false,
};

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const SECOND_PAGE = "http://api.test/api/v1/friends/?page=2";

const pageOf = (
  friends: Schema<"Friend">[],
  next: string | null = null,
): Schema<"PaginatedFriendList"> => ({
  count: friends.length,
  next,
  previous: null,
  results: friends,
});

const pageNumberOf = (request: Request) => new URL(request.url).searchParams.get("page");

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

function answerWhenCancelled(request: Request): Promise<Response> {
  return new Promise((_, reject) => {
    const cancel = () => reject(request.signal.reason);
    if (request.signal.aborted) cancel();
    request.signal.addEventListener("abort", cancel);
  });
}

const apiWithFriends = (friends: Schema<"Friend">[]) =>
  apiAnswering(async () => json(pageOf(friends), 200));

describe("loadFriends", () => {
  it("asks the backend for the friends of the logged-in user, with the session cookie", async () => {
    const { api, requests } = apiWithFriends([SOFIA]);

    await loadFriends(api);

    const [friends] = requests;
    expect(friends?.method).toBe("GET");
    expect(friends?.url).toBe("http://api.test/api/v1/friends/?page=1");
    expect(friends?.credentials).toBe("include");
  });

  it("shows each friend's name, picture and whether they are online", async () => {
    const { api } = apiWithFriends([SOFIA, ELISE]);

    const answer = await loadFriends(api);

    expect(answer).toEqual({
      kind: "loaded",
      friends: [
        {
          id: 2,
          fullName: "Sofia Müller",
          picture: builtInPictureOf("avatar_1"),
          isOnline: true,
          isYou: false,
        },
        {
          id: 4,
          fullName: "Elise Roth",
          picture: { kind: "uploaded", url: "http://api.test/media/avatars/elise.png" },
          isOnline: false,
          isYou: false,
        },
      ],
    });
  });

  it("marks the entry that is the logged-in user", async () => {
    const { api } = apiWithFriends([YOU, SOFIA]);

    const answer = await loadFriends(api);

    const isYouOfEach =
      answer.kind === "loaded" ? answer.friends.map((friend) => friend.isYou) : [];
    expect(isYouOfEach).toEqual([true, false]);
  });

  it("keeps the order the backend sends: online friends first, then by name", async () => {
    const { api } = apiWithFriends([SOFIA, ELISE]);

    const answer = await loadFriends(api);

    const names = answer.kind === "loaded" ? answer.friends.map((friend) => friend.fullName) : [];
    expect(names).toEqual(["Sofia Müller", "Elise Roth"]);
  });

  it("has an empty list when the user has no friends yet", async () => {
    const { api } = apiWithFriends([]);

    expect(await loadFriends(api)).toEqual({ kind: "loaded", friends: [] });
  });

  it("loads every page when the user has more friends than fit on one page", async () => {
    const { api } = apiAnswering(async (request) =>
      pageNumberOf(request) === "1"
        ? json(pageOf([SOFIA], SECOND_PAGE), 200)
        : json(pageOf([ELISE]), 200),
    );

    const answer = await loadFriends(api);

    const names = answer.kind === "loaded" ? answer.friends.map((friend) => friend.fullName) : [];
    expect(names).toEqual(["Sofia Müller", "Elise Roth"]);
  });

  it("asks for the pages one after another and stops after the last one", async () => {
    const { api, requests } = apiAnswering(async (request) =>
      pageNumberOf(request) === "1"
        ? json(pageOf([SOFIA], SECOND_PAGE), 200)
        : json(pageOf([ELISE]), 200),
    );

    await loadFriends(api);

    expect(requests.map(pageNumberOf)).toEqual(["1", "2"]);
  });

  it("fails for now when a later page fails, instead of showing only some friends", async () => {
    const { api } = apiAnswering(async (request) =>
      pageNumberOf(request) === "1"
        ? json(pageOf([SOFIA], SECOND_PAGE), 200)
        : new Response("oops", { status: 503 }),
    );

    expect(await loadFriends(api)).toEqual({ kind: "temporaryFailure" });
  });

  it("reports the user as logged out when the backend session has ended", async () => {
    const { api } = apiAnswering(async () =>
      json({ detail: "Anmeldedaten fehlen oder sind ungültig." }, 403),
    );

    expect(await loadFriends(api)).toEqual({ kind: "loggedOut" });
  });

  it("reports the user as logged out when the backend does not know the session", async () => {
    const { api } = apiAnswering(async () => json({ detail: "Nicht angemeldet." }, 401));

    expect(await loadFriends(api)).toEqual({ kind: "loggedOut" });
  });

  it.each([500, 502, 503, 504])("fails for now on a server error %i", async (status) => {
    const { api } = apiAnswering(async () => new Response("oops", { status }));

    expect(await loadFriends(api)).toEqual({ kind: "temporaryFailure" });
  });

  it("fails for now without a connection", async () => {
    const { api } = apiAnswering(() => Promise.reject(new TypeError("Failed to fetch")));

    expect(await loadFriends(api)).toEqual({ kind: "temporaryFailure" });
  });

  it("fails for now when the load is cancelled before the backend answers", async () => {
    const caller = new AbortController();
    const { api } = apiAnswering(answerWhenCancelled);

    const answer = loadFriends(api, caller.signal);
    caller.abort();

    expect(await answer).toEqual({ kind: "temporaryFailure" });
  });

  it("fails with a message on an answer that trying again will not change", async () => {
    const { api } = apiAnswering(async () => new Response("gone", { status: 404 }));

    expect(await loadFriends(api)).toEqual({ kind: "failed", message: FRIENDS_NOT_LOADED });
  });
});
