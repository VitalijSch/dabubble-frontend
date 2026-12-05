import { expect, type Page, type Route, test } from "@playwright/test";

import { boxOf } from "./boxes";
import { LOGGED_IN_USER, mockMe, OK } from "./loginSteps";
import { logIn, SESSION_COOKIE } from "./session";
import { heldAnswer } from "./signUpSteps";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";
import { openAppAs, profileMenu } from "./workspaceSteps";

const FORBIDDEN = 403;
const SERVICE_UNAVAILABLE = 503;
const RECONNECTING = "Verbindung wird wiederhergestellt…";
const NO_CONNECTION = "Keine Verbindung zum Server. Wir versuchen es weiter…";
const ME = "**/api/v1/me/";
const PROFILE_NOT_LOADED = "Dein Profil konnte gerade nicht geladen werden.";
const PROFILE_LOADING = "Profil wird geladen";
const PICTURE_LOADING = "Profilbild wird geladen";
const NOT_FOUND = 404;
const PAUSES_BETWEEN_QUICK_TRIES_MS = 1_000 + 2_000 + 4_000;
const PAUSE_AFTER_QUICK_TRIES_MS = 8_000;
const EXPECT_TIMEOUT_MS = 5_000;
const UNTIL_QUICK_TRIES_FAILED = { timeout: PAUSES_BETWEEN_QUICK_TRIES_MS + EXPECT_TIMEOUT_MS };
const UNTIL_NEXT_TRY = { timeout: PAUSE_AFTER_QUICK_TRIES_MS + EXPECT_TIMEOUT_MS };
const ONE_TRY = 1;

const noConnection = (route: Route) => route.abort("internetdisconnected");

const profilePicture = (page: Page) => profileMenu(page).getByRole("img", { name: "Profilbild" });

const isPictureOf = (avatarFile: string) => (url: URL) =>
  url.searchParams.get("url") === `/avatars/${avatarFile}`;

async function holdPicture(page: Page, avatarFile: string) {
  const answer = heldAnswer();
  await page.route(isPictureOf(avatarFile), async (route) => {
    await answer.released;
    await route.fallback();
  });
  return answer;
}

test.beforeEach(async ({ context, baseURL }) => {
  await logIn(context, baseURL);
});

test("the header shows the logo and the logged-in user's name and avatar", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);

  await expect(page.getByRole("banner").getByRole("img", { name: "DABubble" })).toBeVisible();
  await expect(profileMenu(page).getByText(LOGGED_IN_USER.full_name)).toBeVisible();
  await expect(profilePicture(page)).toHaveAttribute("src", /avatar_2\.png/);
  await expect(profileMenu(page).getByText("Online")).toBeAttached();
});

test("the header shows a skeleton until the user is loaded", async ({ page }) => {
  const answer = heldAnswer();
  await mockMe(page, { status: OK, body: LOGGED_IN_USER, holdUntil: answer.released });
  await page.goto("/");

  await expect(profileMenu(page).getByRole("status")).toHaveAccessibleName(PROFILE_LOADING);
  await expect(profilePicture(page)).toHaveCount(0);

  answer.release();
  await expect(profileMenu(page).getByText(LOGGED_IN_USER.full_name)).toBeVisible();
  await expect(profileMenu(page).getByRole("status")).toHaveCount(0);
});

test("the skeleton sits where the profile menu will be at 1920 × 1080", async ({ page }) => {
  const answer = heldAnswer();
  await mockMe(page, { status: OK, body: LOGGED_IN_USER, holdUntil: answer.released });
  await page.setViewportSize(DESKTOP);
  await page.goto("/");
  await expect(profileMenu(page).getByRole("status")).toBeVisible();

  const skeleton = await boxOf(profileMenu(page));
  expect(skeleton.y).toBeCloseTo(25, 0);
  expect(skeleton.height).toBeCloseTo(70, 0);
  expect(skeleton.x + skeleton.width).toBeCloseTo(DESKTOP.width - 34, 0);
  answer.release();
});

test("the avatar stays a skeleton until its picture has loaded", async ({ page }) => {
  const picture = await holdPicture(page, "avatar_2.png");
  await mockMe(page, { status: OK, body: LOGGED_IN_USER });
  await page.goto("/", { waitUntil: "commit" });

  await expect(profileMenu(page).getByText(LOGGED_IN_USER.full_name)).toBeVisible();
  await expect(profileMenu(page).getByRole("status")).toHaveAccessibleName(PICTURE_LOADING);

  picture.release();
  await expect(profileMenu(page).getByRole("status")).toHaveCount(0);
  await expect(profilePicture(page)).toBeVisible();
});

test("an avatar whose picture does not load falls back to the placeholder", async ({ page }) => {
  await page.route(isPictureOf("avatar_2.png"), (route) => route.fulfill({ status: NOT_FOUND }));
  await openAppAs(page, LOGGED_IN_USER);

  await expect(profilePicture(page)).toHaveAttribute("src", /avatar_0\.png/);
  await expect(profileMenu(page).getByRole("status")).toHaveCount(0);
});

test("the header shows the placeholder for a user without an avatar", async ({ page }) => {
  await openAppAs(page, { ...LOGGED_IN_USER, default_avatar: "" });

  await expect(profilePicture(page)).toHaveAttribute("src", /avatar_0\.png/);
});

test("the header shows the user when loading works on a later try", async ({ page }) => {
  await mockMe(page, { status: OK, body: LOGGED_IN_USER });
  await page.route(ME, noConnection, { times: 1 });
  await page.goto("/");

  await expect(profileMenu(page).getByText(LOGGED_IN_USER.full_name)).toBeVisible();
  await expect(profileMenu(page).getByRole("alert")).toHaveCount(0);
});

test("the header stays calm while it tries loading the user again", async ({ page }) => {
  await mockMe(page, { status: SERVICE_UNAVAILABLE });
  await page.goto("/");

  await expect(profileMenu(page).getByText(RECONNECTING)).toHaveRole("status");
  await expect(profileMenu(page).getByRole("alert")).toHaveCount(0);
});

test("the header says there is no connection once the quick tries have failed", async ({
  page,
}) => {
  await mockMe(page, { status: SERVICE_UNAVAILABLE });
  await page.goto("/");

  await expect(profileMenu(page).getByText(NO_CONNECTION)).toBeVisible(UNTIL_QUICK_TRIES_FAILED);
  await expect(profileMenu(page).getByText(NO_CONNECTION)).toHaveRole("status");
  await expect(profileMenu(page).getByRole("alert")).toHaveCount(0);
});

test("the header loads the user by itself once the backend answers again", async ({ page }) => {
  await mockMe(page, { status: OK, body: LOGGED_IN_USER });
  await page.route(ME, noConnection);
  await page.goto("/");
  await expect(profileMenu(page).getByText(NO_CONNECTION)).toBeVisible(UNTIL_QUICK_TRIES_FAILED);

  await page.unroute(ME, noConnection);

  await expect(profileMenu(page).getByText(LOGGED_IN_USER.full_name)).toBeVisible(UNTIL_NEXT_TRY);
});

test("the header loads the user at once when the browser is back online", async ({
  page,
  context,
}) => {
  await mockMe(page, { status: OK, body: LOGGED_IN_USER });
  await page.route(ME, noConnection);
  await page.goto("/");
  await expect(profileMenu(page).getByText(RECONNECTING)).toBeVisible();
  await context.setOffline(true);
  await expect(profileMenu(page).getByText(NO_CONNECTION)).toBeVisible();

  await page.unroute(ME, noConnection);
  await context.setOffline(false);

  await expect(profileMenu(page).getByText(LOGGED_IN_USER.full_name)).toBeVisible();
});

test("the header says so when the profile cannot be loaded", async ({ page }) => {
  const requests = await mockMe(page, { status: NOT_FOUND });
  await page.goto("/");

  await expect(profileMenu(page).getByRole("alert")).toContainText(PROFILE_NOT_LOADED);
  expect(requests).toHaveLength(ONE_TRY);
});

test("a user whose backend session has ended goes back to the login page", async ({
  page,
  context,
}) => {
  await mockMe(page, { status: FORBIDDEN, body: { detail: "Nicht angemeldet." } });
  await page.goto("/");

  await expect(page).toHaveURL(/\/login$/);
  const cookies = await context.cookies();
  expect(cookies.some((cookie) => cookie.name === SESSION_COOKIE)).toBe(false);
});

test("the profile menu matches the Figma position at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);
  await expect(profileMenu(page).getByText(LOGGED_IN_USER.full_name)).toBeVisible();

  const menu = await boxOf(profileMenu(page));
  expect(menu.y).toBeCloseTo(25, 0);
  expect(menu.height).toBeCloseTo(70, 0);
  expect(menu.x + menu.width).toBeCloseTo(DESKTOP.width - 34, 0);
});

test("the header does not overflow on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await openAppAs(page, LOGGED_IN_USER);

  await expectNoHorizontalScroll(page);
});

test("the header with an error does not overflow on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await mockMe(page, { status: NOT_FOUND });
  await page.goto("/");
  await expect(profileMenu(page).getByRole("alert")).toBeVisible();

  await expectNoHorizontalScroll(page);
});
