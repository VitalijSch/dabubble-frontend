import { describe, expect, it } from "vitest";

import { loadEveryPage } from "./loadEveryPage";

const NEXT_PAGE = "http://api.test/?page=2";

const pageWith = (results: string[], next: string | null = null) => ({
  data: { results, next },
  response: new Response(null, { status: 200 }),
});
const refusedWith = (status: number) => ({ response: new Response(null, { status }) });

describe("loadEveryPage", () => {
  it("joins the items of every page in order", async () => {
    const answer = await loadEveryPage(async (page) =>
      page === 1 ? pageWith(["Sofia"], NEXT_PAGE) : pageWith(["Elise"]),
    );

    expect(answer).toEqual({ kind: "loaded", items: ["Sofia", "Elise"] });
  });

  it.each([
    [403, "loggedOut"],
    [503, "temporaryFailure"],
    [404, "failed"],
  ])("answers a later page's status %i with %s instead of some items", async (status, kind) => {
    const answer = await loadEveryPage(async (page) =>
      page === 1 ? pageWith(["Sofia"], NEXT_PAGE) : refusedWith(status),
    );

    expect(answer).toEqual({ kind });
  });

  it("fails for now when the backend cannot be reached", async () => {
    const answer = await loadEveryPage(() => Promise.reject(new TypeError("Failed to fetch")));

    expect(answer).toEqual({ kind: "temporaryFailure" });
  });
});
