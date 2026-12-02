import { expect, test } from "@playwright/test";

import {
  changePasswordButton,
  LINK,
  linkInvalidHeading,
  mockResetLinkCheck,
  newPasswordInput,
  requestNewLinkButton,
  RESET_LINK,
} from "./resetPasswordSteps";
import { BAD_REQUEST, heldAnswer, NO_CONTENT, TOO_MANY_REQUESTS } from "./signUpSteps";

const LINK_UNUSABLE = "Dieser Link ist ungültig, abgelaufen oder wurde bereits verwendet.";
const CHECK_FAILED =
  "Dein Link konnte gerade nicht geprüft werden. Bitte versuche es in einem Moment noch einmal.";
const TOO_MANY_CHECKS = "Zu viele Anfragen. Bitte warte kurz.";
const SERVER_ERROR = 500;

test.describe("opening the page without the link from the email", () => {
  for (const address of [
    "/reset-password",
    "/reset-password?uid=MQ",
    "/reset-password?token=abc",
    "/reset-password?uid=&token=abc",
  ]) {
    test(`${address} says the link is invalid without asking the backend`, async ({ page }) => {
      const requests = await mockResetLinkCheck(page, { status: NO_CONTENT });

      await page.goto(address);

      await expect(linkInvalidHeading(page)).toBeVisible();
      await expect(page.getByText(LINK_UNUSABLE)).toBeVisible();
      await expect(newPasswordInput(page)).toHaveCount(0);
      expect(requests).toEqual([]);
    });
  }
});

test("the link from the email is checked once and then shows the form", async ({ page }) => {
  const requests = await mockResetLinkCheck(page, { status: NO_CONTENT });

  await page.goto(RESET_LINK);

  await expect(newPasswordInput(page)).toBeVisible();
  await expect(changePasswordButton(page)).toBeEnabled();
  expect(requests[0]).toEqual(LINK);
});

test("says that it is checking the link while the backend answers", async ({ page }) => {
  const answer = heldAnswer();
  await mockResetLinkCheck(page, { status: NO_CONTENT, holdUntil: answer.released });

  await page.goto(RESET_LINK);

  await expect(page.getByRole("status")).toHaveText(/wir prüfen deinen Link/);
  await expect(newPasswordInput(page)).toHaveCount(0);
  answer.release();
  await expect(newPasswordInput(page)).toBeVisible();
});

test("a link the backend rejects offers to request a new one", async ({ page }) => {
  await mockResetLinkCheck(page, { status: BAD_REQUEST, body: { detail: "Link ungültig." } });

  await page.goto(RESET_LINK);

  await expect(linkInvalidHeading(page)).toBeVisible();
  await expect(newPasswordInput(page)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Zurück" })).toHaveAttribute("href", "/login");
  await requestNewLinkButton(page).click();
  await expect(page).toHaveURL(/\/forgot-password$/);
});

test("shows the backend's message when there were too many checks", async ({ page }) => {
  await mockResetLinkCheck(page, {
    status: TOO_MANY_REQUESTS,
    body: { detail: TOO_MANY_CHECKS },
  });

  await page.goto(RESET_LINK);

  await expect(page.getByRole("alert").filter({ hasText: TOO_MANY_CHECKS })).toBeVisible();
  await expect(linkInvalidHeading(page)).toHaveCount(0);
});

test("when the check fails, trying again shows the form once the backend answers", async ({
  page,
}) => {
  await mockResetLinkCheck(page, { status: SERVER_ERROR });
  await page.goto(RESET_LINK);
  await expect(page.getByRole("alert").filter({ hasText: CHECK_FAILED })).toBeVisible();
  await expect(newPasswordInput(page)).toHaveCount(0);

  await mockResetLinkCheck(page, { status: NO_CONTENT });
  await page.getByRole("button", { name: "Erneut versuchen" }).click();

  await expect(newPasswordInput(page)).toBeVisible();
});

test("the token in the address never leaks to other sites through the referrer", async ({
  request,
}) => {
  const resetPage = await request.get(RESET_LINK);
  const loginPage = await request.get("/login");

  expect(resetPage.headers()["referrer-policy"]).toBe("no-referrer");
  expect(loginPage.headers()["referrer-policy"]).toBe("strict-origin-when-cross-origin");
});
