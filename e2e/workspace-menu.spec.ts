import type { Page } from "@playwright/test";

import { boxOf, positionInside } from "./boxes";
import { expect, test } from "./fixtures";
import { LOGGED_IN_USER } from "./loginSteps";
import { logIn } from "./session";
import {
  DESKTOP,
  expectNoHorizontalScroll,
  expectNoVerticalScroll,
  LAPTOP,
  PHONE,
} from "./viewports";
import {
  addChannelButton,
  addChannelRow,
  channelInList,
  channelsToggle,
  cutOffFriends,
  directMessageList,
  directMessagesToggle,
  FRIENDS,
  holdFriends,
  manyFriends,
  mockFriends,
  mockFriendsFailure,
  mockNotifications,
  NO_CONNECTION,
  newMessageButton,
  openAppAs,
  RECONNECTING,
  waitForFriendsLoad,
  workspaceLogo,
  workspaceMenu,
  YOU_IN_FRIENDS,
} from "./workspaceSteps";

const MORE_FRIENDS_THAN_FIT = 12;
const FRIENDS_LOADING = "Direktnachrichten werden geladen";
const NO_FRIENDS_YET = "Du hast noch keine Freunde.";
const FRIENDS_NOT_LOADED = "Deine Freunde konnten gerade nicht geladen werden.";
const FORBIDDEN = 403;
const NOT_FOUND = 404;
const ELISE = 5;
const EVERYONE_ONLINE = FRIENDS.map((friend) => ({ ...friend, is_online: true }));

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
});

test("the workspace menu matches the Figma position at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);

  const menu = await boxOf(workspaceMenu(page));
  expect(menu.x).toBeCloseTo(20, 0);
  expect(menu.width).toBeCloseTo(366, 0);
  expect(menu.y + menu.height).toBeCloseTo(DESKTOP.height - 25, 0);
  expect(menu.height).toBeCloseTo(940, 0);
});

test("the workspace menu shows the workspace and a button for a new message", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);

  await expect(workspaceMenu(page).getByRole("heading", { name: "Devspace" })).toBeVisible();
  await expect(newMessageButton(page)).toBeVisible();
});

test("the workspace title row matches the Figma at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);
  const menu = await boxOf(workspaceMenu(page));

  expect(await positionInside(menu, workspaceLogo(page))).toEqual({ x: 30, y: 32 });
  const button = await boxOf(newMessageButton(page));
  expect(button.width).toBeCloseTo(40, 0);
  expect(menu.x + menu.width - (button.x + button.width)).toBeCloseTo(30, 0);
});

test("the workspace menu shows the channels heading with a button to add a channel", async ({
  page,
}) => {
  await openAppAs(page, LOGGED_IN_USER);

  await expect(workspaceMenu(page).getByRole("heading", { name: "Channels" })).toBeVisible();
  await expect(addChannelButton(page)).toBeVisible();
});

test("the channels heading sits below the title row at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);
  const menu = await boxOf(workspaceMenu(page));

  const button = await boxOf(addChannelButton(page));
  expect(button.width).toBeCloseTo(30, 0);
  expect(await positionInside(menu, addChannelButton(page))).toEqual({ x: 306, y: 125 });
});

test("the channel list shows the open channel and a row to add a channel", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);

  await expect(channelInList(page, "Entwicklerteam")).toHaveAttribute("aria-current", "page");
  await expect(addChannelRow(page)).toBeVisible();
});

test("the channel list sits below the channels heading at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);
  const menu = await boxOf(workspaceMenu(page));

  expect(await positionInside(menu, channelInList(page, "Entwicklerteam"))).toEqual({
    x: 55,
    y: 188,
  });
  expect(await positionInside(menu, addChannelRow(page))).toEqual({ x: 65, y: 234 });
});

test("clicking the channels heading closes the channel list", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);

  await channelsToggle(page).click();

  await expect(channelsToggle(page)).toHaveAttribute("aria-expanded", "false");
  await expect(channelInList(page, "Entwicklerteam")).toBeHidden();
  await expect(addChannelRow(page)).toBeHidden();
});

test("clicking the closed channels heading opens the channel list again", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);
  await channelsToggle(page).click();
  await expect(addChannelRow(page)).toBeHidden();

  await channelsToggle(page).click();

  await expect(channelsToggle(page)).toHaveAttribute("aria-expanded", "true");
  await expect(channelInList(page, "Entwicklerteam")).toBeVisible();
});

test("the direct message list shows your friends in the order the backend sends", async ({
  page,
}) => {
  await openAppAs(page, LOGGED_IN_USER);

  await expect(
    workspaceMenu(page).getByRole("heading", { name: "Direktnachrichten" }),
  ).toBeVisible();
  await expect(directMessageList(page).getByRole("button")).toHaveText([
    "Sofia Müller",
    "Noah Braun",
    "Elise Roth",
  ]);
});

test("the direct message list marks your own entry with (Du)", async ({ page }) => {
  await mockFriends(page, [YOU_IN_FRIENDS, ...FRIENDS]);
  await openAppAs(page, LOGGED_IN_USER);

  await expect(directMessageList(page).getByRole("button")).toHaveText([
    `${LOGGED_IN_USER.full_name} (Du)`,
    "Sofia Müller",
    "Noah Braun",
    "Elise Roth",
  ]);
});

test("the direct message list shows a skeleton until the friends are loaded", async ({ page }) => {
  const answer = await holdFriends(page);
  await openAppAs(page, LOGGED_IN_USER);

  await expect(workspaceMenu(page).getByRole("status")).toHaveAccessibleName(FRIENDS_LOADING);

  answer.release();
  await expect(directMessageList(page).getByRole("button")).toHaveCount(FRIENDS.length);
  await expect(workspaceMenu(page).getByRole("status")).toHaveCount(0);
});

test("the direct message list stays calm while it tries loading the friends again", async ({
  page,
}) => {
  await cutOffFriends(page);
  await openAppAs(page, LOGGED_IN_USER);

  await expect(workspaceMenu(page).getByText(RECONNECTING)).toHaveRole("status");
  await expect(workspaceMenu(page).getByRole("alert")).toHaveCount(0);
});

test("the direct message list says there is no connection while the browser is offline", async ({
  page,
  context,
}) => {
  await cutOffFriends(page);
  await openAppAs(page, LOGGED_IN_USER);
  await expect(workspaceMenu(page).getByText(RECONNECTING)).toBeVisible();

  await context.setOffline(true);

  await expect(workspaceMenu(page).getByText(NO_CONNECTION)).toHaveRole("status");
});

test("the direct message list says so when you have no friends yet", async ({ page }) => {
  await mockFriends(page, []);
  await openAppAs(page, LOGGED_IN_USER);

  await expect(workspaceMenu(page).getByText(NO_FRIENDS_YET)).toBeVisible();
  await expect(directMessageList(page)).toHaveCount(0);
});

test("the direct message list says so when the friends cannot be loaded", async ({ page }) => {
  await mockFriendsFailure(page, NOT_FOUND);
  await openAppAs(page, LOGGED_IN_USER);

  await expect(workspaceMenu(page).getByRole("alert")).toContainText(FRIENDS_NOT_LOADED);
});

test("the direct message list shows nothing once the backend session has ended", async ({
  page,
}) => {
  await mockFriendsFailure(page, FORBIDDEN);
  await openAppAs(page, LOGGED_IN_USER);
  await expect(workspaceMenu(page).getByRole("status")).toHaveCount(0);

  await expect(directMessageList(page)).toHaveCount(0);
  await expect(workspaceMenu(page).getByRole("alert")).toHaveCount(0);
  await expect(workspaceMenu(page).getByText(NO_FRIENDS_YET)).toHaveCount(0);
});

test("clicking the direct messages heading closes the direct message list", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);

  await directMessagesToggle(page).click();

  await expect(directMessagesToggle(page)).toHaveAttribute("aria-expanded", "false");
  await expect(directMessageList(page)).toBeHidden();
});

test("the direct message list sits below the channels at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);
  const menu = await boxOf(workspaceMenu(page));

  const firstFriend = directMessageList(page).getByRole("button", { name: "Sofia Müller" });
  expect(await positionInside(menu, firstFriend)).toEqual({ x: 55, y: 363 });
  expect((await boxOf(firstFriend)).height).toBeCloseTo(58, 0);
});

test("each person in the direct message list shows their avatar", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);

  const sofia = directMessageList(page).getByRole("button", { name: "Sofia Müller" });
  await expect(sofia.locator("img")).toHaveAttribute("src", /avatar_1\.png/);
});

test("each person in the direct message list shows whether they are online", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);

  const sofia = directMessageList(page).getByRole("button", { name: "Sofia Müller" });
  await expect(sofia.getByRole("img", { name: "Online" })).toBeVisible();
  await expect(elise(page).getByRole("img", { name: "Offline" })).toBeVisible();
});

test("a friend shows as online as soon as the backend says so", async ({ page }) => {
  const notifications = await openAppWithLiveConnection(page);

  await mockFriends(page, EVERYONE_ONLINE);
  await notifications.send({ type: "friend.online", friend_id: ELISE });

  await expect(elise(page).getByRole("img", { name: "Online" })).toBeVisible();
});

test("the friends load again once the live connection is back", async ({ page }) => {
  const notifications = await openAppWithLiveConnection(page);

  await mockFriends(page, EVERYONE_ONLINE);
  await notifications.dropConnection();

  await expect(elise(page).getByRole("img", { name: "Online" })).toBeVisible();
});

test("the friends load again when the live connection opens during the first load", async ({
  page,
}) => {
  const notifications = await mockNotifications(page);
  await holdFriends(page);
  await openAppAs(page, LOGGED_IN_USER);
  await expect(workspaceMenu(page).getByRole("status")).toHaveAccessibleName(FRIENDS_LOADING);

  await mockFriends(page, EVERYONE_ONLINE);
  notifications.open();

  await expect(elise(page).getByRole("img", { name: "Online" })).toBeVisible();
});

test("on a 1440 × 900 laptop the menu fits the screen without the page scrolling", async ({
  page,
}) => {
  await page.setViewportSize(LAPTOP);
  await mockFriends(page, manyFriends(MORE_FRIENDS_THAN_FIT));
  await openAppAs(page, LOGGED_IN_USER);
  await expect(directMessageList(page).getByRole("button")).toHaveCount(MORE_FRIENDS_THAN_FIT);

  const menu = await boxOf(workspaceMenu(page));
  expect(menu.y + menu.height).toBeCloseTo(LAPTOP.height - 25, 0);
  await expectNoVerticalScroll(page);
});

test("on a 1440 × 900 laptop the last friend can be scrolled into the menu", async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await mockFriends(page, manyFriends(MORE_FRIENDS_THAN_FIT));
  await openAppAs(page, LOGGED_IN_USER);
  const lastPerson = directMessageList(page).getByRole("button", {
    name: `Freund ${MORE_FRIENDS_THAN_FIT}`,
  });

  await lastPerson.scrollIntoViewIfNeeded();

  const menu = await boxOf(workspaceMenu(page));
  const person = await boxOf(lastPerson);
  expect(person.y + person.height).toBeLessThanOrEqual(menu.y + menu.height);
});

test("the workspace menu does not overflow on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await openAppAs(page, LOGGED_IN_USER);

  await expectNoHorizontalScroll(page);
  await expectNoVerticalScroll(page);
});

const elise = (page: Page) => directMessageList(page).getByRole("button", { name: "Elise Roth" });

async function openAppWithLiveConnection(page: Page) {
  const notifications = await mockNotifications(page);
  await openAppAs(page, LOGGED_IN_USER);
  await expect(elise(page).getByRole("img", { name: "Offline" })).toBeVisible();
  const reloadAfterConnect = waitForFriendsLoad(page);
  notifications.open();
  await reloadAfterConnect;
  return notifications;
}
