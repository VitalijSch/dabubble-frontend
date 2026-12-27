import type { MutationKey, QueryClient } from "@tanstack/react-query";

export function isRequestOnItsWay(queryClient: QueryClient, requestKey: MutationKey): boolean {
  return queryClient.isMutating({ mutationKey: requestKey }) > 0;
}
