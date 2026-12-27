import { describe, expect, it } from "vitest";

import { builtInPictureOf } from "@/features/avatars";
import { createApi, type Schema } from "@/lib/api";

import { INVITATIONS_NOT_LOADED, loadReceivedInvitations } from "./receivedInvitationRequests";

const FROM_SOFIA: Schema<"ReceivedInvitation"> = {
  id: 7,
  person: { id: 2, full_name: "Sofia Müller", avatar: null, default_avatar: "avatar_1" },
  accepted_at: null,
};

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });

const pageOf = (results: Schema<"ReceivedInvitation">[]) =>
  json({ count: results.length, next: null, previous: null, results });

function apiAnswering(answer: Response) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    fetch: async (request) => {
      requests.push(request);
      return answer;
    },
  });
  return { api, requests };
}

describe("loadReceivedInvitations", () => {
  it("asks the backend for the invitations the logged-in user received", async () => {
    const { api, requests } = apiAnswering(pageOf([]));

    expect(await loadReceivedInvitations(api)).toEqual({ kind: "loaded", invitations: [] });
    expect(requests.map((request) => request.url)).toEqual([
      "http://api.test/api/v1/friends/invitations/received/?page=1",
    ]);
  });

  it("shows the name and picture of the person who sent the invitation", async () => {
    const { api } = apiAnswering(pageOf([FROM_SOFIA]));

    expect(await loadReceivedInvitations(api)).toEqual({
      kind: "loaded",
      invitations: [{ id: 7, personName: "Sofia Müller", picture: builtInPictureOf("avatar_1") }],
    });
  });

  it.each([
    [403, { kind: "loggedOut" }],
    [503, { kind: "temporaryFailure" }],
    [404, { kind: "failed", message: INVITATIONS_NOT_LOADED }],
  ])("explains the failed status %i", async (status, answer) => {
    const { api } = apiAnswering(new Response(null, { status }));

    expect(await loadReceivedInvitations(api)).toEqual(answer);
  });
});
