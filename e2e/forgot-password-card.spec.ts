import type { Page } from "@playwright/test";

import { boxOf, positionInside } from "./boxes";
import { expect, test } from "./fixtures";
import { openLoginAfterIntro } from "./loginSteps";
import { emailInput } from "./signUpSteps";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";

const FIGMA_CARD = { width: 698, height: 469 };
const FIGMA_EMAIL_BOX = { x: 106, y: 192, width: 486 };
const FIGMA_SEND_BUTTON = { right: 592, y: 380, height: 49 };

const resetPasswordCard = (page: Page) =>
  page.getByRole("region", { name: "Passwort zurücksetzen" });
const sendEmailButton = (page: Page) => page.getByRole("button", { name: "E-Mail senden" });
const emailBox = (page: Page) => page.locator("label").filter({ has: emailInput(page) });

test("the forgot-password card asks for the email address and offers to send the email", async ({
  page,
}) => {
  await page.goto("/forgot-password");

  await expect(page).toHaveTitle("Passwort zurücksetzen · DABubble");
  await expect(page.getByRole("heading", { name: "Passwort zurücksetzen" })).toBeVisible();
  await expect(page.getByText("Bitte geben Sie Ihre E-Mail-Adresse ein.")).toBeVisible();
  await expect(emailInput(page)).toHaveAttribute("type", "email");
  await expect(emailInput(page)).toHaveAttribute("placeholder", "beispielname@email.com");
  await expect(
    page.getByText("Wir senden Ihnen eine E-Mail, über die Sie Ihr Passwort ändern können."),
  ).toBeVisible();
  await expect(sendEmailButton(page)).toBeVisible();
  await expect(page.getByRole("link", { name: "Zurück" })).toHaveAttribute("href", "/login");
});

test("the login page leads to the forgot-password card", async ({ page }) => {
  await openLoginAfterIntro(page);

  await page.getByRole("link", { name: "Passwort vergessen?" }).click();

  await expect(page).toHaveURL(/\/forgot-password$/);
});

test("the header does not offer to create an account on the forgot-password card", async ({
  page,
}) => {
  await page.goto("/forgot-password");

  await expect(page.getByRole("img", { name: "DABubble" })).toBeVisible();
  await expect(page.getByText("Neu bei DABubble?")).toHaveCount(0);
});

test("the card matches the Figma positions at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/forgot-password");

  const card = await boxOf(resetPasswordCard(page));
  const field = await boxOf(emailBox(page));
  const button = await boxOf(sendEmailButton(page));

  expect(card.width).toBe(FIGMA_CARD.width);
  expect(card.height).toBeCloseTo(FIGMA_CARD.height, 0);
  expect(await positionInside(card, page.getByRole("link", { name: "Zurück" }))).toEqual({
    x: 32,
    y: 45,
  });
  expect(await positionInside(card, page.getByRole("heading"))).toMatchObject({ y: 40 });
  expect(await positionInside(card, emailBox(page))).toEqual({
    x: FIGMA_EMAIL_BOX.x,
    y: FIGMA_EMAIL_BOX.y,
  });
  expect(field.width).toBe(FIGMA_EMAIL_BOX.width);
  expect(Math.round(button.x + button.width - card.x)).toBe(FIGMA_SEND_BUTTON.right);
  expect(Math.round(button.y - card.y)).toBe(FIGMA_SEND_BUTTON.y);
  expect(button.height).toBe(FIGMA_SEND_BUTTON.height);
});

test("the card does not overflow on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/forgot-password");

  await expectNoHorizontalScroll(page);
});
