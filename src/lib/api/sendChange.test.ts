import { describe, expect, it } from "vitest";

import { createApi } from "./client";
import { sendChange } from "./sendChange";

const statusOnly = (status: number) => async () => ({ response: new Response(null, { status }) });
const networkDown = () => Promise.reject(new TypeError("Failed to fetch"));

const apiAnsweringCsrfWith = (status: number) =>
  createApi({
    baseUrl: "http://api.test",
    getCookies: () => "",
    fetch: async () => new Response(null, { status }),
  });

describe("sendChange", () => {
  it.each([
    ["delivered", "the backend accepts it", statusOnly(204)],
    ["gone", "the backend no longer knows what to change", statusOnly(404)],
    ["notSent", "the backend refuses it", statusOnly(403)],
    ["notSent", "the backend fails", statusOnly(500)],
    ["notSent", "the backend cannot be reached", networkDown],
  ])("tells %s when %s", async (outcome, _case, request) => {
    expect(await sendChange(apiAnsweringCsrfWith(204), request)).toBe(outcome);
  });

  it("sends nothing when the CSRF cookie could not be fetched", async () => {
    let timesSent = 0;
    const countedRequest = () => {
      timesSent += 1;
      return statusOnly(204)();
    };

    expect(await sendChange(apiAnsweringCsrfWith(500), countedRequest)).toBe("notSent");
    expect(timesSent).toBe(0);
  });
});
