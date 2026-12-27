import type { Page } from "@playwright/test";

import { boxOf } from "./boxes";
import { expect, test } from "./fixtures";
import { LOGGED_IN_USER } from "./loginSteps";
import {
  openRemoveEliseDialog,
  removeEliseButton,
  removeFriendButtons,
  removeFriendDialog,
} from "./removeFriendSteps";
import { logIn } from "./session";
import { expectNoHorizontalScroll, SMALL_PHONE } from "./viewports";
import {
  FRIENDS,
  mockFriends,
  openAppAs,
  peopleInList,
  workspaceMenu,
  YOU_IN_FRIENDS,
} from "./workspaceSteps";

const FRIEND_WITH_LONG_NAME = {
  id: 9,
  full_name: "Maximiliane Schmidt-Hohenstein",
  avatar: null,
  default_avatar: "avatar_2",
  is_online: true,
  is_you: false,
};

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, [YOU_IN_FRIENDS, ...FRIENDS]);
  await openAppAs(page, LOGGED_IN_USER);
});

test("every friend can be removed, but not your own entry", async ({ page }) => {
  await expect(peopleInList(page)).toHaveCount(FRIENDS.length + 1);

  await expect(removeFriendButtons(page)).toHaveCount(FRIENDS.length);
  await expect(removeEliseButton(page)).toHaveAccessibleDescription("Elise Roth");
});

test("the remove button appears when the mouse is over the friend", async ({ page }) => {
  await expect(fadeOfRemoveElise(page)).toHaveCSS("opacity", "0");

  await elise(page).hover();

  await expect(fadeOfRemoveElise(page)).toHaveCSS("opacity", "1");
});

test("the remove button appears when the keyboard reaches the friend", async ({ page }) => {
  await elise(page).focus();
  await page.keyboard.press("Tab");

  await expect(removeEliseButton(page)).toBeFocused();
  await expect(fadeOfRemoveElise(page)).toHaveCSS("opacity", "1");
});

test.describe("on a phone", () => {
  test.use({ viewport: SMALL_PHONE, isMobile: true, hasTouch: true });

  test("the remove button is always visible", async ({ page }) => {
    await expect(fadeOfRemoveElise(page)).toHaveCSS("opacity", "1");
    await expectNoHorizontalScroll(page);
  });

  test("a long name leaves room for the remove button", async ({ page }) => {
    await mockFriends(page, [FRIEND_WITH_LONG_NAME]);
    await page.reload();

    await expect(removeFriendButtons(page)).toHaveCount(1);

    const menu = await boxOf(workspaceMenu(page));
    const button = await boxOf(removeFriendButtons(page));
    expect(button.x + button.width).toBeLessThanOrEqual(menu.x + menu.width);
  });

  test("the remove friend dialog fits with a gap on both sides", async ({ page }) => {
    await openRemoveEliseDialog(page);

    const dialog = await boxOf(removeFriendDialog(page));
    expect(dialog.x).toBeCloseTo(16, 0);
    expect(dialog.width).toBeCloseTo(SMALL_PHONE.width - 32, 0);
  });
});

const elise = (page: Page) => peopleInList(page).filter({ hasText: "Elise Roth" });
const fadeOfRemoveElise = (page: Page) => removeEliseButton(page).locator("..");
