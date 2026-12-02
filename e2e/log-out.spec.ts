import { expect, type Page, test } from "@playwright/test";

import {
  GUEST_USER,
  guestLoginButton,
  LOGGED_IN_USER,
  mockCsrf,
  mockGuestLogin,
  mockMe,
  OK,
} from "./loginSteps";
import { logIn, SESSION_COOKIE } from "./session";
import { answerLikeDjango, heldAnswer, type MockedAnswer, NO_CONTENT } from "./signUpSteps";
import { dropdown, dropdownButton, openAppAs, profileMenu } from "./workspaceSteps";

const SERVER_ERROR = 500;
const LOG_OUT_FAILED =
  "Das Abmelden hat leider nicht geklappt. Bitte versuche es in einem Moment noch einmal.";

const logOutItem = (page: Page) => page.getByRole("button", { name: "Log out" });

async function mockLogOut(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(page, "/api/v1/auth/logout/", (request) => request.method(), answer);
}

async function clickLogOut(page: Page) {
  await openAppAs(page, LOGGED_IN_USER);
  await page.getByRole("button", { name: "Profilmenü" }).click();
  await logOutItem(page).click();
}

async function logOutAndLogInAsGuest(page: Page, guestAnswer: MockedAnswer) {
  await mockLogOut(page, { status: NO_CONTENT });
  await clickLogOut(page);
  await expect(page).toHaveURL(/\/login$/);
  await mockGuestLogin(page, { status: OK, body: GUEST_USER });
  await mockMe(page, guestAnswer);
  await guestLoginButton(page).click();
  await expect(page).toHaveURL(/\/$/);
}

test.beforeEach(async ({ context, baseURL }) => {
  await logIn(context, baseURL);
});

test("Log out ends the session and goes back to the login page", async ({ page, context }) => {
  const logOutRequests = await mockLogOut(page, { status: NO_CONTENT });

  await clickLogOut(page);

  await expect(page).toHaveURL(/\/login$/);
  expect(logOutRequests).toEqual(["POST"]);
  const cookies = await context.cookies();
  expect(cookies.some((cookie) => cookie.name === SESSION_COOKIE)).toBe(false);
});

test("Log out cannot be clicked twice while the log out is on its way", async ({ page }) => {
  const answer = heldAnswer();
  const logOutRequests = await mockLogOut(page, {
    status: NO_CONTENT,
    holdUntil: answer.released,
  });

  await clickLogOut(page);

  await expect(logOutItem(page)).toBeDisabled();
  answer.release();
  await expect(page).toHaveURL(/\/login$/);
  expect(logOutRequests).toHaveLength(1);
});

test("a log out that fails says so and keeps the user in the app", async ({ page }) => {
  await mockLogOut(page, { status: SERVER_ERROR });

  await clickLogOut(page);

  await expect(page.getByTestId("profile-dropdown").getByRole("alert")).toHaveText(LOG_OUT_FAILED);
  await expect(page).toHaveURL(/\/$/);
  await expect(logOutItem(page)).toBeEnabled();
});

test("after logging out and in again, the profile menu starts closed", async ({ page }) => {
  await logOutAndLogInAsGuest(page, { status: OK, body: GUEST_USER });

  await expect(dropdownButton(page)).toHaveAttribute("aria-expanded", "false");
  await expect(dropdown(page)).toBeHidden();
  await expect(dropdownButton(page)).not.toBeFocused();
});

test("after logging out and in again, Log out can be clicked again", async ({ page }) => {
  await logOutAndLogInAsGuest(page, { status: OK, body: GUEST_USER });

  await dropdownButton(page).click();

  await expect(logOutItem(page)).toBeEnabled();
});

test("after logging in as someone else, the previous user's name is not shown", async ({
  page,
}) => {
  const guestAnswer = heldAnswer();
  await logOutAndLogInAsGuest(page, {
    status: OK,
    body: GUEST_USER,
    holdUntil: guestAnswer.released,
  });

  await expect(profileMenu(page)).not.toContainText(LOGGED_IN_USER.full_name);
  guestAnswer.release();
  await expect(profileMenu(page)).toContainText(GUEST_USER.full_name);
});
