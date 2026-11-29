import { env } from "@/env";

import { createApi } from "./client";

export { askBackend } from "./askBackend";
export { type Api, createApi, type Schema } from "./client";

export const api = createApi({ baseUrl: env.NEXT_PUBLIC_API_URL });
