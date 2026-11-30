import { expect, test } from "@playwright/test";

import {
  fillLogin,
  GUEST_USER,
  guestLoginButton,
  loginButton,
  mockGuestLogin,
  OK,
  openLoginAfterIntro,
} from "./loginSteps";
import { SESSION_COOKIE } from "./session";
import { heldAnswer, passwordInput, TOO_MANY_REQUESTS } from "./signUpSteps";

const SERVER_ERROR = 500;
const GUEST_SESSION_SECONDS = 24 * 60 * 60;
const CLOCK_SLACK_SECONDS = 60;
const GUEST_LOGIN_FAILED =
  "Der Gäste-Login hat leider nicht geklappt. Bitte versuche es in einem Moment noch einmal.";

test("Gäste-Login logs in as a guest without a body and opens the app", async ({ page }) => {
  const requests = await mockGuestLogin(page, { status: OK, body: GUEST_USER });
  await openLoginAfterIntro(page);

  await guestLoginButton(page).click();

  await expect(page).toHaveURL(/\/$/);
  expect(requests).toEqual([""]);
});

test("a guest stays logged in for the guest's one day only", async ({ page, context }) => {
  await mockGuestLogin(page, { status: OK, body: GUEST_USER });
  await openLoginAfterIntro(page);

  await guestLoginButton(page).click();
  await expect(page).toHaveURL(/\/$/);

  const session = (await context.cookies()).find((cookie) => cookie.name === SESSION_COOKIE);
  const secondsLeft = (session?.expires ?? 0) - Date.now() / 1000;
  expect(secondsLeft).toBeGreaterThan(GUEST_SESSION_SECONDS - CLOCK_SLACK_SECONDS);
  expect(secondsLeft).toBeLessThanOrEqual(GUEST_SESSION_SECONDS);
});

test("both login buttons are disabled while the guest login runs, so it is sent only once", async ({
  page,
}) => {
  const answer = heldAnswer();
  const requests = await mockGuestLogin(page, {
    status: OK,
    body: GUEST_USER,
    holdUntil: answer.released,
  });
  await openLoginAfterIntro(page);

  await guestLoginButton(page).click();
  await expect(guestLoginButton(page)).toBeDisabled();
  await expect(loginButton(page)).toBeDisabled();
  await guestLoginButton(page).click({ force: true });
  answer.release();

  await expect(page).toHaveURL(/\/$/);
  expect(requests).toHaveLength(1);
});

test("the guest login does not check the email and password fields", async ({ page }) => {
  await mockGuestLogin(page, { status: OK, body: GUEST_USER });
  await openLoginAfterIntro(page);
  await passwordInput(page).fill("x");

  await guestLoginButton(page).click();

  await expect(page).toHaveURL(/\/$/);
});

test("too many guest logins show the backend's message under the password", async ({ page }) => {
  const message = "Zu viele Anfragen. Bitte warte kurz.";
  await mockGuestLogin(page, { status: TOO_MANY_REQUESTS, body: { detail: message } });
  await openLoginAfterIntro(page);

  await guestLoginButton(page).click();

  await expect(passwordInput(page)).toHaveAccessibleDescription(message);
  await expect(page).toHaveURL(/\/login$/);
  await expect(guestLoginButton(page)).toBeEnabled();
});

test("a broken guest login shows a generic message that goes away when typing", async ({
  page,
}) => {
  await mockGuestLogin(page, { status: SERVER_ERROR });
  await openLoginAfterIntro(page);

  await guestLoginButton(page).click();
  await expect(passwordInput(page)).toHaveAccessibleDescription(GUEST_LOGIN_FAILED);

  await fillLogin(page);

  await expect(passwordInput(page)).not.toHaveAttribute("aria-invalid");
});
