import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { logIn } from "./session";
import { BAD_REQUEST, heldAnswer, NO_CONTENT } from "./signUpSteps";
import { mockEmailChangeConfirmation } from "./workspaceSteps";

const TEMPORARY_REDIRECT = 307;
const LINK = { uid: "MQ", token: "cz8k1x-0f3b5c7d9e1a2b4c6d8e" };
const EMAIL_CHANGE_LINK = `/confirm-email-change?uid=${LINK.uid}&token=${LINK.token}`;
const goToAppLink = (page: Page) => page.getByRole("link", { name: "Weiter zu DABubble" });
const EMAIL_TAKEN_MEANWHILE =
  "Diese E-Mail-Adresse wird inzwischen von einem anderen Konto verwendet.";

test.describe("opening the page without the link from the email", () => {
  for (const address of ["/confirm-email-change", "/confirm-email-change?uid=MQ"]) {
    test(`sends a guest from ${address} to the login page`, async ({ request }) => {
      const response = await request.get(address, { maxRedirects: 0 });

      expect(response.status()).toBe(TEMPORARY_REDIRECT);
      expect(response.headers()["location"]).toBe("/login");
    });
  }

  test("sends a logged-in user to the main page", async ({ page, context, baseURL }) => {
    await logIn(context, baseURL);

    await page.goto("/confirm-email-change");

    await expect(page).toHaveURL(/\/$/);
  });
});

test("the link from the email changes the email, once, and leads a guest to the login", async ({
  page,
}) => {
  const requests = await mockEmailChangeConfirmation(page, { status: NO_CONTENT });

  await page.goto(EMAIL_CHANGE_LINK);

  await expect(page.getByRole("heading", { name: "E-Mail-Adresse geändert" })).toBeVisible();
  expect(requests).toEqual([LINK]);
  await expect(goToAppLink(page)).toHaveCount(0);
  await page.getByRole("link", { name: "Zur Anmeldung" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("says that it is confirming while the backend answers", async ({ page }) => {
  const answer = heldAnswer();
  await mockEmailChangeConfirmation(page, { status: NO_CONTENT, holdUntil: answer.released });

  await page.goto(EMAIL_CHANGE_LINK);

  await expect(page.getByRole("status")).toHaveText(/wir bestätigen deine neue E-Mail-Adresse/);
  answer.release();
  await expect(page.getByRole("heading", { name: "E-Mail-Adresse geändert" })).toBeVisible();
});

test("shows the backend's message when another account took the email meanwhile", async ({
  page,
}) => {
  await mockEmailChangeConfirmation(page, {
    status: BAD_REQUEST,
    body: { detail: EMAIL_TAKEN_MEANWHILE },
  });

  await page.goto(EMAIL_CHANGE_LINK);

  await expect(page.getByRole("heading", { name: "Bestätigung fehlgeschlagen" })).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: EMAIL_TAKEN_MEANWHILE })).toBeVisible();
});

test("a logged-in user stays logged in and goes on to the app instead of the login", async ({
  page,
  context,
  baseURL,
}) => {
  await logIn(context, baseURL);
  await mockEmailChangeConfirmation(page, { status: NO_CONTENT });

  await page.goto(EMAIL_CHANGE_LINK);
  await expect(page.getByRole("heading", { name: "E-Mail-Adresse geändert" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Zur Anmeldung" })).toHaveCount(0);
  await goToAppLink(page).click();

  await expect(page).toHaveURL(/\/$/);
});

test("does not offer to create an account", async ({ page }) => {
  await mockEmailChangeConfirmation(page, { status: NO_CONTENT });

  await page.goto(EMAIL_CHANGE_LINK);

  await expect(page.getByRole("heading", { name: "E-Mail-Adresse geändert" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Konto erstellen" })).toHaveCount(0);
});
