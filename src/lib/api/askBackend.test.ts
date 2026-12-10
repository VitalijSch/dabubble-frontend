import { describe, expect, it } from "vitest";

import { askBackend } from "./askBackend";

const FALLBACK_MESSAGE = "Das hat leider nicht geklappt.";
const CREATED = 201;
const OK = 200;

const replyWithStatus = (status: number) => async () => ({
  data: { id: 3 },
  response: new Response(null, { status }),
});

describe("askBackend", () => {
  it("tells that the backend created something", async () => {
    const answer = await askBackend(replyWithStatus(CREATED), FALLBACK_MESSAGE);

    expect(answer).toEqual({ kind: "accepted", data: { id: 3 }, status: CREATED });
  });

  it("tells that the backend answered with plain success", async () => {
    const answer = await askBackend(replyWithStatus(OK), FALLBACK_MESSAGE);

    expect(answer).toEqual({ kind: "accepted", data: { id: 3 }, status: OK });
  });
});
