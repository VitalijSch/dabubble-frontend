import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { googleLoginLink, LOGGED_IN_USER, mockMe, OK, openLoginAfterIntro } from "./loginSteps";
import { SESSION_COOKIE } from "./session";
import { heldAnswer } from "./signUpSteps";
import { profileMenu } from "./workspaceSteps";

const FORBIDDEN = 403;
const MEMBER_SESSION_SECONDS = 14 * 24 * 60 * 60;
const CLOCK_SLACK_SECONDS = 60;
const BACK_FROM_GOOGLE = "/login/google?result=success";
const GOOGLE_LOGIN_FAILED =
  "Die Anmeldung mit Google hat leider nicht geklappt. Bitte versuche es in einem Moment noch einmal.";

const MESSAGE_OF_REASON = {
  cancelled: "Du hast die Anmeldung mit Google abgebrochen.",
  emailNotVerified:
    "Google hat deine E-Mail-Adresse noch nicht bestätigt. Bestätige sie bei Google oder melde dich mit E-Mail-Adresse und Passwort an.",
  tooManyRequests:
    "Zu viele Anmeldeversuche. Bitte warte einen Moment und versuche es dann noch einmal.",
  failed: GOOGLE_LOGIN_FAILED,
};

const failedHeading = (page: Page) =>
  page.getByRole("heading", { name: "Anmeldung mit Google fehlgeschlagen" });

test("Anmelden mit Google is a plain link to the backend's Google login", async ({ page }) => {
  await openLoginAfterIntro(page);

  await expect(googleLoginLink(page)).toHaveAttribute(
    "href",
    /^https?:\/\/[^/]+\/api\/v1\/auth\/google\/$/,
  );
});

test("coming back from Google logged in opens the app for a member's two weeks", async ({
  page,
  context,
}) => {
  const requests = await mockMe(page, { status: OK, body: LOGGED_IN_USER });

  await page.goto(BACK_FROM_GOOGLE);

  await expect(page).toHaveURL(/\/$/);
  await expect(profileMenu(page).getByText(LOGGED_IN_USER.full_name)).toBeVisible();
  expect(requests[0]).toBe("GET");
  const session = (await context.cookies()).find((cookie) => cookie.name === SESSION_COOKIE);
  const secondsLeft = (session?.expires ?? 0) - Date.now() / 1000;
  expect(secondsLeft).toBeGreaterThan(MEMBER_SESSION_SECONDS - CLOCK_SLACK_SECONDS);
  expect(secondsLeft).toBeLessThanOrEqual(MEMBER_SESSION_SECONDS);
});

test("says that it is logging in while the backend confirms the session", async ({ page }) => {
  const answer = heldAnswer();
  await mockMe(page, { status: OK, body: LOGGED_IN_USER, holdUntil: answer.released });

  await page.goto(BACK_FROM_GOOGLE);

  await expect(page.getByRole("status")).toHaveText(/wir melden dich an/);
  answer.release();
  await expect(page).toHaveURL(/\/$/);
});

test("a success the backend has no session for stays on a failure and opens nothing", async ({
  page,
  context,
}) => {
  await mockMe(page, { status: FORBIDDEN, body: { detail: "Nicht angemeldet." } });

  await page.goto(BACK_FROM_GOOGLE);

  await expect(failedHeading(page)).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: GOOGLE_LOGIN_FAILED })).toBeVisible();
  const cookieNames = (await context.cookies()).map((cookie) => cookie.name);
  expect(cookieNames).not.toContain(SESSION_COOKIE);
});

for (const [reason, message] of Object.entries(MESSAGE_OF_REASON)) {
  test(`explains the reason ${reason} and leads back to the login`, async ({ page }) => {
    await page.goto(`/login/google?error=${reason}`);

    await expect(failedHeading(page)).toBeVisible();
    await expect(page.getByRole("alert").filter({ hasText: message })).toBeVisible();
    await page.getByRole("link", { name: "Zur Anmeldung" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
}

test("opening the page without Google's answer sends a guest to the login", async ({ page }) => {
  await page.goto("/login/google");

  await expect(page).toHaveURL(/\/login$/);
});
