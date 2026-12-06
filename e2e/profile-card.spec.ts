import type { Page } from "@playwright/test";

import { boxOf, settledBoxOf } from "./boxes";
import { expect, test } from "./fixtures";
import { GOOGLE_ONLY_USER, GUEST_USER, LOGGED_IN_USER, mockMe } from "./loginSteps";
import { logIn } from "./session";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";
import {
  dimmedPage,
  dropdown,
  dropdownButton,
  openProfileCard,
  profileCard,
  profileItem,
  profileMenu,
} from "./workspaceSteps";

const CARD_WIDTH = 500;
const CARD_HEIGHT = 600;
const AVATAR_SIZE = 200;
const GAP_BELOW_PROFILE_MENU = 16;
const OVERHANG_RIGHT_OF_PROFILE_MENU = 15;
const SPOT_BESIDE_THE_CARD = { x: 100, y: 500 };
const SERVER_ERROR = 500;
const EMAIL_BLUE = "rgb(19, 129, 255)";
const PURPLE_3 = "rgb(83, 90, 241)";
const ONLINE_GREEN = "rgb(146, 200, 62)";
const PURPLE_1 = "rgb(68, 77, 242)";
const MUTED_GRAY = "rgb(104, 104, 104)";
const NO_EMAIL_FOR_GUESTS = "Gastzugang ohne E-Mail-Adresse";

const closeButton = (page: Page) => profileCard(page).getByRole("button", { name: "Schließen" });

test.beforeEach(async ({ context, baseURL }) => {
  await logIn(context, baseURL);
});

test("the profile card says which new email waits for the link", async ({ page }) => {
  await openProfileCard(page, { ...LOGGED_IN_USER, pending_email: "noah.braun@beispiel.de" });

  await expect(profileCard(page).getByText(LOGGED_IN_USER.email)).toBeVisible();
  await expect(
    profileCard(page).getByRole("status").filter({ hasText: "noah.braun@beispiel.de" }),
  ).toContainText("Öffne ihn, um deine neue E-Mail-Adresse zu bestätigen.");
});

test("choosing Profil shows the profile card instead of the dropdown", async ({ page }) => {
  await openProfileCard(page);

  await expect(dropdown(page)).toBeHidden();
  await expect(dimmedPage(page)).toBeVisible();
});

test("the profile card shows the user's name, status, email and avatar", async ({ page }) => {
  await openProfileCard(page);

  const card = profileCard(page);
  await expect(card.getByText(LOGGED_IN_USER.full_name)).toBeVisible();
  await expect(card.getByText("Online")).toBeVisible();
  await expect(card.getByRole("button", { name: "Bearbeiten" })).toBeVisible();
  await expect(card.getByText(LOGGED_IN_USER.email)).toBeVisible();
  await expect(card.getByRole("img", { name: "Profilbild" })).toHaveAttribute(
    "src",
    /avatar_2\.png/,
  );
});

test("the profile card shows Bearbeiten, the status and the email in their colors", async ({
  page,
}) => {
  await openProfileCard(page);

  const card = profileCard(page);
  await expect(card.getByRole("button", { name: "Bearbeiten" })).toHaveCSS("color", PURPLE_3);
  await expect(card.getByText("Online")).toHaveCSS("color", ONLINE_GREEN);
  await expect(card.getByText(LOGGED_IN_USER.email)).toHaveCSS("color", EMAIL_BLUE);
});

test("the user's own email is plain text, not a link to write to themselves", async ({ page }) => {
  await openProfileCard(page);

  await expect(profileCard(page).getByRole("link")).toHaveCount(0);
  await expect(profileCard(page).getByText(LOGGED_IN_USER.email)).toHaveCSS("cursor", "auto");
});

test("hovering Bearbeiten turns it purple behind a light pill", async ({ page }) => {
  await openProfileCard(page);
  const editButton = profileCard(page).getByRole("button", { name: "Bearbeiten" });

  await editButton.hover();

  await expect(editButton).toHaveCSS("color", PURPLE_1);
  await expect
    .poll(() => editButton.evaluate((button) => getComputedStyle(button, "::before").opacity))
    .toBe("1");
});

test("a guest sees their profile but cannot edit it", async ({ page }) => {
  await openProfileCard(page, GUEST_USER);

  const card = profileCard(page);
  await expect(card.getByText(GUEST_USER.full_name, { exact: true })).toBeVisible();
  await expect(card.getByText("Online")).toBeVisible();
  await expect(card.getByRole("button", { name: "Bearbeiten" })).toHaveCount(0);
});

test("a user who only signs in with Google sees their email but cannot edit the profile", async ({
  page,
}) => {
  await openProfileCard(page, GOOGLE_ONLY_USER);

  const card = profileCard(page);
  await expect(card.getByText(GOOGLE_ONLY_USER.email)).toBeVisible();
  await expect(card.getByRole("button", { name: "Bearbeiten" })).toHaveCount(0);
});

test("a guest sees a note instead of the guest account's internal email", async ({ page }) => {
  await openProfileCard(page, GUEST_USER);

  const card = profileCard(page);
  await expect(card.getByText(GUEST_USER.email)).toHaveCount(0);
  await expect(card.getByText(NO_EMAIL_FOR_GUESTS)).toHaveCSS("color", MUTED_GRAY);
});

test("the guest's profile card keeps the size of the design", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openProfileCard(page, GUEST_USER);

  const box = await settledBoxOf(profileCard(page));
  expect(box.width).toBeCloseTo(CARD_WIDTH, 0);
  expect(box.height).toBeCloseTo(CARD_HEIGHT, 0);
});

test("the profile card puts the focus on its close button", async ({ page }) => {
  await openProfileCard(page);

  await expect(closeButton(page)).toBeFocused();
});

test("the close button goes back to the dropdown", async ({ page }) => {
  await openProfileCard(page);

  await closeButton(page).click();

  await expect(profileCard(page)).toBeHidden();
  await expect(dropdown(page)).toBeVisible();
  await expect(profileItem(page)).toBeFocused();
});

test("clicking beside the profile card goes back to the dropdown", async ({ page }) => {
  await openProfileCard(page);

  await page.mouse.click(SPOT_BESIDE_THE_CARD.x, SPOT_BESIDE_THE_CARD.y);

  await expect(profileCard(page)).toBeHidden();
  await expect(dropdown(page)).toBeVisible();
  await expect(dimmedPage(page)).toBeVisible();
});

test("Escape goes back to the dropdown, and Escape again closes it", async ({ page }) => {
  await openProfileCard(page);

  await page.keyboard.press("Escape");
  await expect(profileCard(page)).toBeHidden();
  await expect(dropdown(page)).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dropdown(page)).toBeHidden();
  await expect(dropdownButton(page)).toBeFocused();
});

test("Profil cannot be chosen while the profile could not be loaded", async ({ page }) => {
  await mockMe(page, { status: SERVER_ERROR });
  await page.goto("/");
  await dropdownButton(page).click();

  await expect(profileItem(page)).toBeDisabled();
});

test("the profile card matches the design below the profile menu at 1920 × 1080", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await openProfileCard(page);

  const menu = await boxOf(profileMenu(page));
  const box = await settledBoxOf(profileCard(page));
  expect(box.width).toBeCloseTo(CARD_WIDTH, 0);
  expect(box.height).toBeCloseTo(CARD_HEIGHT, 0);
  expect(box.y).toBeCloseTo(menu.y + menu.height + GAP_BELOW_PROFILE_MENU, 0);
  expect(box.x + box.width).toBeCloseTo(menu.x + menu.width + OVERHANG_RIGHT_OF_PROFILE_MENU, 0);
  const avatar = await boxOf(profileCard(page).getByRole("img", { name: "Profilbild" }));
  expect(avatar.x + avatar.width / 2).toBeCloseTo(box.x + box.width / 2, 0);
  expect(avatar.width).toBeGreaterThanOrEqual(AVATAR_SIZE);
});

test("the open profile card fits on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await openProfileCard(page);

  const box = await settledBoxOf(profileCard(page));
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(PHONE.width);
  await expectNoHorizontalScroll(page);
});
