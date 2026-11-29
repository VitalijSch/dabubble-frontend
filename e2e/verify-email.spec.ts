import { expect, test } from "@playwright/test";

import { logIn } from "./session";
import { BAD_REQUEST, heldAnswer, mockVerifyEmail, NO_CONTENT } from "./signUpSteps";

const TEMPORARY_REDIRECT = 307;
const LINK = { uid: "MQ", token: "cz8k1x-0f3b5c7d9e1a2b4c6d8e" };
const EMAIL_LINK = `/verify-email?uid=${LINK.uid}&token=${LINK.token}`;
const LINK_UNUSABLE = "Dieser Link ist ungültig, abgelaufen oder wurde bereits verwendet.";

test.describe("opening the page without the link from the email", () => {
  for (const address of ["/verify-email", "/verify-email?uid=MQ", "/verify-email?token=abc"]) {
    test(`sends a guest from ${address} to the login page`, async ({ request }) => {
      const response = await request.get(address, { maxRedirects: 0 });

      expect(response.status()).toBe(TEMPORARY_REDIRECT);
      expect(response.headers()["location"]).toBe("/login");
    });
  }

  test("sends a logged-in user to the main page", async ({ page, context, baseURL }) => {
    await logIn(context, baseURL);

    await page.goto("/verify-email");

    await expect(page).toHaveURL(/\/$/);
  });
});

test("the link from the email activates the account, once, and leads to the login", async ({
  page,
}) => {
  const requests = await mockVerifyEmail(page, { status: NO_CONTENT });

  await page.goto(EMAIL_LINK);

  await expect(page.getByRole("heading", { name: "E-Mail-Adresse bestätigt" })).toBeVisible();
  expect(requests).toEqual([LINK]);
  await page.getByRole("link", { name: "Zur Anmeldung" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("says that it is verifying while the backend answers", async ({ page }) => {
  const answer = heldAnswer();
  await mockVerifyEmail(page, { status: NO_CONTENT, holdUntil: answer.released });

  await page.goto(EMAIL_LINK);

  await expect(page.getByRole("status")).toHaveText(/wir bestätigen deine E-Mail-Adresse/);
  answer.release();
  await expect(page.getByRole("heading", { name: "E-Mail-Adresse bestätigt" })).toBeVisible();
});

test("shows the backend's message when the link is invalid, expired or already used", async ({
  page,
}) => {
  await mockVerifyEmail(page, { status: BAD_REQUEST, body: { detail: LINK_UNUSABLE } });

  await page.goto(EMAIL_LINK);

  await expect(page.getByRole("heading", { name: "Bestätigung fehlgeschlagen" })).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: LINK_UNUSABLE })).toBeVisible();
});

test("a logged-in user may verify through the link too", async ({ page, context, baseURL }) => {
  await logIn(context, baseURL);
  await mockVerifyEmail(page, { status: NO_CONTENT });

  await page.goto(EMAIL_LINK);

  await expect(page.getByRole("heading", { name: "E-Mail-Adresse bestätigt" })).toBeVisible();
});

test("does not offer to create an account", async ({ page }) => {
  await mockVerifyEmail(page, { status: NO_CONTENT });

  await page.goto(EMAIL_LINK);

  await expect(page.getByRole("heading", { name: "E-Mail-Adresse bestätigt" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Konto erstellen" })).toHaveCount(0);
});
