import { isTemporaryStatus } from "@/lib/tryAgain";

import { deliver } from "./askBackend";
import { isNotLoggedInStatus } from "./sessionStatus";

type FailedLoad = { kind: "loggedOut" } | { kind: "temporaryFailure" } | { kind: "failed" };
export type EveryPageAnswer<Item> = { kind: "loaded"; items: Item[] } | FailedLoad;

type Page<Item> = { results: Item[]; next?: string | null };
type PageReply<Item> = { data?: Page<Item>; response: Response };
type AskForPage<Item> = (page: number) => Promise<PageReply<Item>>;
type PageAnswer<Item> = { kind: "page"; items: Item[]; hasNextPage: boolean } | FailedLoad;

const FIRST_PAGE = 1;

export async function loadEveryPage<Item>(
  askForPage: AskForPage<Item>,
): Promise<EveryPageAnswer<Item>> {
  const items: Item[] = [];
  for (let page = FIRST_PAGE; ; page += 1) {
    const answer = await loadPage(askForPage, page);
    if (answer.kind !== "page") return answer;
    items.push(...answer.items);
    if (!answer.hasNextPage) return { kind: "loaded", items };
  }
}

async function loadPage<Item>(
  askForPage: AskForPage<Item>,
  page: number,
): Promise<PageAnswer<Item>> {
  const delivery = await deliver(() => askForPage(page));
  if (!delivery.isDelivered) return { kind: "temporaryFailure" };
  const { data, response } = delivery.reply;
  if (data === undefined) return answerForFailedStatus(response.status);
  return { kind: "page", items: data.results, hasNextPage: typeof data.next === "string" };
}

function answerForFailedStatus(status: number): FailedLoad {
  if (isNotLoggedInStatus(status)) return { kind: "loggedOut" };
  if (isTemporaryStatus(status)) return { kind: "temporaryFailure" };
  return { kind: "failed" };
}
