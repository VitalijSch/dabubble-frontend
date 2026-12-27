import { describe, expect, it } from "vitest";

import { createApi } from "@/lib/api";

import { INVITATION_NOT_WITHDRAWN, withdrawInvitation } from "./invitationWithdrawal";

const INVITATION_ID = 7;
const NOT_WITHDRAWN = { ok: false, message: INVITATION_NOT_WITHDRAWN };

const statusOnly = (status: number) => () => new Response(null, { status });
const networkDown = () => {
  throw new TypeError("Failed to fetch");
};

function apiAnswering(answerWithdrawal: () => Response) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    getCookies: () => "csrftoken=token-von-django",
    fetch: async (request) => {
      requests.push(request);
      return request.url.endsWith("/auth/csrf/") ? statusOnly(204)() : answerWithdrawal();
    },
  });
  return { api, requests };
}

describe("withdrawInvitation", () => {
  it("asks the backend to delete the invitation, with the CSRF token", async () => {
    const { api, requests } = apiAnswering(statusOnly(204));

    expect(await withdrawInvitation(api, INVITATION_ID)).toEqual({ ok: true });
    const [, withdrawal] = requests;
    expect(withdrawal?.method).toBe("DELETE");
    expect(withdrawal?.url).toBe("http://api.test/api/v1/friends/invitations/7/");
    expect(withdrawal?.headers.get("X-CSRFToken")).toBe("token-von-django");
  });

  it("counts an invitation that no longer exists as withdrawn", async () => {
    const { api } = apiAnswering(statusOnly(404));

    expect(await withdrawInvitation(api, INVITATION_ID)).toEqual({ ok: true });
  });

  it.each([
    ["the backend refuses", statusOnly(403)],
    ["the backend fails", statusOnly(500)],
    ["the backend cannot be reached", networkDown],
  ])("tells that the invitation was not withdrawn when %s", async (_case, answer) => {
    const { api } = apiAnswering(answer);

    expect(await withdrawInvitation(api, INVITATION_ID)).toEqual(NOT_WITHDRAWN);
  });
});
