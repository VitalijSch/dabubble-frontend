"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";

import { createBackendQueryClient } from "@/lib/backendQueryClient";

export function BackendQueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createBackendQueryClient);
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
