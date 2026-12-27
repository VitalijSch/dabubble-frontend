import { env } from "@/env";

import { type BackendPath, backendUrlOf, createApi, notificationsUrlOf } from "./client";

export { askBackend } from "./askBackend";
export { explainFieldMessages, firstMessage, firstMessageOfEachField } from "./backendMessages";
export { type Api, createApi, type Schema } from "./client";
export { fetchCsrfCookie } from "./csrfCookie";
export { type EveryPageAnswer, loadEveryPage } from "./loadEveryPage";
export { toMultipart } from "./multipart";
export { type ChangeOutcome, sendChange } from "./sendChange";
export { isNotLoggedInClose, isNotLoggedInStatus } from "./sessionStatus";

export const api = createApi({ baseUrl: env.NEXT_PUBLIC_API_URL });

export function backendUrl(path: BackendPath): string {
  return backendUrlOf(env.NEXT_PUBLIC_API_URL, path);
}

export function notificationsUrl(): string {
  return notificationsUrlOf(env.NEXT_PUBLIC_API_URL);
}
