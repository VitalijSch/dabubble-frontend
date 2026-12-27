import { deliver } from "./askBackend";
import { type Api } from "./client";
import { fetchCsrfCookie } from "./csrfCookie";

export type ChangeOutcome = "delivered" | "gone" | "notSent";

type ChangeRequest = () => Promise<{ response: Response }>;

const NOT_FOUND = 404;

export async function sendChange(api: Api, request: ChangeRequest): Promise<ChangeOutcome> {
  const hasCsrfCookie = await fetchCsrfCookie(api);
  if (!hasCsrfCookie) return "notSent";
  const delivery = await deliver(request);
  return delivery.isDelivered ? outcomeOf(delivery.reply.response) : "notSent";
}

function outcomeOf(response: Response): ChangeOutcome {
  if (response.ok) return "delivered";
  return response.status === NOT_FOUND ? "gone" : "notSent";
}
