import type { Schema } from "./client";

const BAD_REQUEST = 400;
const TOO_MANY_REQUESTS = 429;

export type BackendAnswer<Data, Errors> =
  | { kind: "accepted"; data: Data | undefined; status: number }
  | { kind: "invalid"; errors: Errors }
  | { kind: "refused"; message: string }
  | { kind: "failed"; message: string };

type ErrorDetail = Schema<"ErrorDetail">;

type BackendReply<Data, Errors> = {
  data?: Data;
  error?: Errors | ErrorDetail;
  response: Response;
};

type Delivery<Reply> = { isDelivered: true; reply: Reply } | { isDelivered: false };

export async function askBackend<Data, Errors>(
  request: () => Promise<BackendReply<Data, Errors>>,
  fallbackMessage: string,
): Promise<BackendAnswer<Data, Errors>> {
  const delivery = await deliver(request);
  if (!delivery.isDelivered) return { kind: "failed", message: fallbackMessage };
  return answerFor(delivery.reply, fallbackMessage);
}

export async function deliver<Reply>(request: () => Promise<Reply>): Promise<Delivery<Reply>> {
  try {
    return { isDelivered: true, reply: await request() };
  } catch {
    return { isDelivered: false };
  }
}

function answerFor<Data, Errors>(
  { data, error, response }: BackendReply<Data, Errors>,
  fallbackMessage: string,
): BackendAnswer<Data, Errors> {
  if (response.ok) return { kind: "accepted", data, status: response.status };
  if (response.status === BAD_REQUEST && isFieldErrors(error)) {
    return { kind: "invalid", errors: error };
  }
  if (response.status === BAD_REQUEST && isErrorDetail(error)) {
    return { kind: "refused", message: error.detail };
  }
  if (response.status === TOO_MANY_REQUESTS && isErrorDetail(error)) {
    return { kind: "failed", message: error.detail };
  }
  return { kind: "failed", message: fallbackMessage };
}

function isJsonObject(body: unknown): body is object {
  return typeof body === "object" && body !== null;
}

function isErrorDetail(body: unknown): body is ErrorDetail {
  return isJsonObject(body) && "detail" in body && typeof body.detail === "string";
}

function isFieldErrors<FieldErrors>(
  body: FieldErrors | ErrorDetail | undefined,
): body is FieldErrors {
  return isJsonObject(body) && !isErrorDetail(body);
}
