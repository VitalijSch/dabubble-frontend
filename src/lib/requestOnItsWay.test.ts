import { MutationObserver, QueryClient } from "@tanstack/react-query";
import { expect, it } from "vitest";

import { isRequestOnItsWay } from "./requestOnItsWay";

const REMOVE_ELISE = ["removeFriend", 5];
const REMOVE_SOFIA = ["removeFriend", 9];

it("is on its way from the moment it is sent until the answer is there", async () => {
  const queryClient = new QueryClient();
  const answer = Promise.withResolvers<void>();
  const removal = new MutationObserver(queryClient, {
    mutationKey: REMOVE_ELISE,
    mutationFn: () => answer.promise,
  });
  expect(isRequestOnItsWay(queryClient, REMOVE_ELISE)).toBe(false);

  const sent = removal.mutate();

  expect(isRequestOnItsWay(queryClient, REMOVE_ELISE)).toBe(true);
  expect(isRequestOnItsWay(queryClient, REMOVE_SOFIA)).toBe(false);
  answer.resolve();
  await sent;
  expect(isRequestOnItsWay(queryClient, REMOVE_ELISE)).toBe(false);
});
