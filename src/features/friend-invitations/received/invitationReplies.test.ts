import { describe, expect, it } from "vitest";

import { createApi } from "@/lib/api";

import {
  acceptInvitation,
  declineInvitation,
  INVITATION_GONE,
  REPLY_NOT_SENT,
} from "./invitationReplies";

const INVITATION_ID = 7;
const INVITATION_URL = "http://api.test/api/v1/friends/invitations/7/";
const NOT_SENT = { kind: "notSent", message: REPLY_NOT_SENT };

const statusOnly = (status: number) => () => new Response(null, { status });
const networkDown = () => {
  throw new TypeError("Failed to fetch");
};

function apiAnswering(answerReply: () => Response, answerCsrf = statusOnly(204)) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    getCookies: () => "csrftoken=token-von-django",
    fetch: async (request) => {
      requests.push(request);
      return request.url.endsWith("/auth/csrf/") ? answerCsrf() : answerReply();
    },
  });
  return { api, requests };
}

describe.each([
  { reply: acceptInvitation, method: "POST", url: `${INVITATION_URL}accept/`, success: 200 },
  { reply: declineInvitation, method: "DELETE", url: INVITATION_URL, success: 204 },
])("$reply.name", ({ reply, method, url, success }) => {
  it("sends the reply with the CSRF token", async () => {
    const { api, requests } = apiAnswering(statusOnly(success));

    expect(await reply(api, INVITATION_ID)).toEqual({ kind: "delivered" });
    const [, sent] = requests;
    expect(sent?.method).toBe(method);
    expect(sent?.url).toBe(url);
    expect(sent?.headers.get("X-CSRFToken")).toBe("token-von-django");
  });

  it("tells that the invitation no longer exists", async () => {
    const { api } = apiAnswering(statusOnly(404));

    expect(await reply(api, INVITATION_ID)).toEqual({ kind: "gone", message: INVITATION_GONE });
  });

  it.each([
    ["the backend fails", statusOnly(500)],
    ["the backend cannot be reached", networkDown],
  ])("tells that nothing was sent when %s", async (_case, answer) => {
    const { api } = apiAnswering(answer);

    expect(await reply(api, INVITATION_ID)).toEqual(NOT_SENT);
  });

  it("sends nothing when the CSRF cookie could not be fetched", async () => {
    const { api, requests } = apiAnswering(statusOnly(success), statusOnly(500));

    expect(await reply(api, INVITATION_ID)).toEqual(NOT_SENT);
    expect(requests).toHaveLength(1);
  });
});
