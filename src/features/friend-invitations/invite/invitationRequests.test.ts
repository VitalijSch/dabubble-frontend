import { describe, expect, it } from "vitest";

import { createApi, type Schema } from "@/lib/api";

import { INVITATION_NOT_SENT, sendInvitation } from "./invitationRequests";

const EMAIL = "sofia@beispiel.de";

const SOFIA: Schema<"PublicProfile"> = {
  id: 2,
  full_name: "Sofia Müller",
  avatar: null,
  default_avatar: "avatar_1",
};

const INVITATION: Schema<"SentInvitation"> = { id: 7, person: SOFIA, accepted_at: null };

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const csrfCookieSet = () => new Response(null, { status: 204 });
const csrfCookieMissing = () => new Response(null, { status: 500 });
const invitationSent = () => json(INVITATION, 201);
const theirInvitationAccepted = () =>
  json({ ...INVITATION, accepted_at: "2026-12-10T14:00:00Z" }, 200);
const networkDown = () => {
  throw new TypeError("Failed to fetch");
};

const NO_ACCOUNT = "Wir haben kein Konto mit dieser E-Mail-Adresse gefunden.";
const TOO_MANY = "Anfrage wurde gedrosselt. Erneut versuchen in 3540 Sekunden.";
const NOT_SENT = { kind: "notSent", message: INVITATION_NOT_SENT };

function apiAnswering(answerInvitation: () => Response, answerCsrf = csrfCookieSet) {
  const requests: Request[] = [];
  const api = createApi({
    baseUrl: "http://api.test",
    getCookies: () => "csrftoken=token-von-django",
    fetch: async (request) => {
      requests.push(request);
      return request.url.endsWith("/auth/csrf/") ? answerCsrf() : answerInvitation();
    },
  });
  return { api, requests };
}

describe("sendInvitation", () => {
  it("fetches the CSRF cookie first, then posts the email with the token", async () => {
    const { api, requests } = apiAnswering(invitationSent);

    await sendInvitation(api, EMAIL);

    const [csrf, invitation] = requests;
    expect(csrf?.url).toBe("http://api.test/api/v1/auth/csrf/");
    expect(invitation?.method).toBe("POST");
    expect(invitation?.url).toBe("http://api.test/api/v1/friends/invitations/");
    expect(invitation?.headers.get("X-CSRFToken")).toBe("token-von-django");
    expect(await invitation?.json()).toEqual({ email: EMAIL });
  });

  it("tells that the invitation was sent to the invited person", async () => {
    const { api } = apiAnswering(invitationSent);

    expect(await sendInvitation(api, EMAIL)).toEqual({ kind: "sent", personName: "Sofia Müller" });
  });

  it("tells that you are friends now when that person had already invited you", async () => {
    const { api } = apiAnswering(theirInvitationAccepted);

    expect(await sendInvitation(api, EMAIL)).toEqual({
      kind: "nowFriends",
      personName: "Sofia Müller",
    });
  });

  it("sends nothing when the CSRF cookie could not be fetched", async () => {
    const { api, requests } = apiAnswering(invitationSent, csrfCookieMissing);

    expect(await sendInvitation(api, EMAIL)).toEqual(NOT_SENT);
    expect(requests).toHaveLength(1);
  });

  it("does not claim success when the answer names nobody", async () => {
    const { api } = apiAnswering(() => new Response(null, { status: 201 }));

    expect(await sendInvitation(api, EMAIL)).toEqual(NOT_SENT);
  });

  it("shows the backend's first message about the email under the email field", async () => {
    const { api } = apiAnswering(() => json({ email: [NO_ACCOUNT, "Noch etwas."] }, 400));

    expect(await sendInvitation(api, EMAIL)).toEqual({ kind: "emailRefused", message: NO_ACCOUNT });
  });

  it("shows a message that belongs to no field for the whole form", async () => {
    const { api } = apiAnswering(() => json({ non_field_errors: [NO_ACCOUNT] }, 400));

    expect(await sendInvitation(api, EMAIL)).toEqual({ kind: "notSent", message: NO_ACCOUNT });
  });

  it("falls back to its own message when the refusal names no reason", async () => {
    const { api } = apiAnswering(() => json({}, 400));

    expect(await sendInvitation(api, EMAIL)).toEqual(NOT_SENT);
  });

  it("shows the backend's message when too many invitations were sent", async () => {
    const { api } = apiAnswering(() => json({ detail: TOO_MANY }, 429));

    expect(await sendInvitation(api, EMAIL)).toEqual({ kind: "notSent", message: TOO_MANY });
  });

  it("tells that nothing was sent when the backend cannot be reached", async () => {
    const { api } = apiAnswering(networkDown);

    expect(await sendInvitation(api, EMAIL)).toEqual(NOT_SENT);
  });
});
