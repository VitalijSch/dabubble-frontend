import { describe, expect, it } from "vitest";

import { builtInPictureOf } from "@/features/avatars";
import { createApi, type Schema } from "@/lib/api";

import { loadSentInvitations, SENT_INVITATIONS_NOT_LOADED } from "./sentInvitationRequests";

const TO_SOFIA: Schema<"SentInvitation"> = {
  id: 7,
  person: { id: 2, full_name: "Sofia Müller", avatar: null, default_avatar: "avatar_1" },
  accepted_at: null,
};

const pageOf = (results: Schema<"SentInvitation">[]) =>
  Response.json({ count: results.length, next: null, previous: null, results });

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

describe("loadSentInvitations", () => {
  it("asks the backend for the invitations the logged-in user sent", async () => {
    const { api, requests } = apiAnswering(pageOf([]));

    expect(await loadSentInvitations(api)).toEqual({ kind: "loaded", invitations: [] });
    expect(requests.map((request) => request.url)).toEqual([
      "http://api.test/api/v1/friends/invitations/sent/?page=1",
    ]);
  });

  it("shows the name and picture of the invited person", async () => {
    const { api } = apiAnswering(pageOf([TO_SOFIA]));

    expect(await loadSentInvitations(api)).toEqual({
      kind: "loaded",
      invitations: [{ id: 7, personName: "Sofia Müller", picture: builtInPictureOf("avatar_1") }],
    });
  });

  it("says that the sent invitations could not be loaded", async () => {
    const { api } = apiAnswering(new Response(null, { status: 404 }));

    expect(await loadSentInvitations(api)).toEqual({
      kind: "failed",
      message: SENT_INVITATIONS_NOT_LOADED,
    });
  });
});
