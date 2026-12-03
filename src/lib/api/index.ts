import { env } from "@/env";

import { type BackendPath, backendUrlOf, createApi } from "./client";

export { askBackend } from "./askBackend";
export { explainFieldMessages, firstMessage, firstMessageOfEachField } from "./backendMessages";
export { type Api, createApi, type Schema } from "./client";
export { fetchCsrfCookie } from "./csrfCookie";
export { toMultipart } from "./multipart";

export const api = createApi({ baseUrl: env.NEXT_PUBLIC_API_URL });

export function backendUrl(path: BackendPath): string {
  return backendUrlOf(env.NEXT_PUBLIC_API_URL, path);
}
