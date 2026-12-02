import { expect, type Locator, type Page, test } from "@playwright/test";

import { boxOf, positionInside } from "./boxes";
import {
  changePasswordButton,
  newPasswordInput,
  repeatedPasswordInput,
  RESET_LINK,
} from "./resetPasswordSteps";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";

const FIGMA_CARD = { width: 692, height: 423 };
const FIGMA_FIELD = { x: 146, width: 400 };
const FIGMA_GAP = 40;
const FIGMA_BUTTON = { right: 546, height: 49 };

const resetPasswordCard = (page: Page) =>
  page.getByRole("region", { name: "Passwort zurücksetzen" });
const boxAround = (input: Locator) => input.page().locator("label").filter({ has: input });

test("the reset-password card asks for the new password twice", async ({ page }) => {
  await page.goto(RESET_LINK);

  await expect(page).toHaveTitle("Passwort zurücksetzen · DABubble");
  await expect(page.getByRole("heading", { name: "Passwort zurücksetzen" })).toBeVisible();
  for (const input of [newPasswordInput(page), repeatedPasswordInput(page)]) {
    await expect(input).toHaveAttribute("type", "password");
    await expect(input).toHaveAttribute("autocomplete", "new-password");
  }
  await expect(newPasswordInput(page)).toHaveAttribute("placeholder", "Neues Passwort");
  await expect(repeatedPasswordInput(page)).toHaveAttribute(
    "placeholder",
    "Neues Passwort bestätigen",
  );
  await expect(page.getByRole("link", { name: "Zurück" })).toHaveAttribute("href", "/login");
});

test("the new password can't be sent yet, so it never ends up in the address", async ({ page }) => {
  await page.goto(RESET_LINK);

  await expect(changePasswordButton(page)).toBeDisabled();
  await newPasswordInput(page).fill("Geheim123!");
  await repeatedPasswordInput(page).fill("Geheim123!");
  await repeatedPasswordInput(page).press("Enter");

  await expect(page).toHaveURL(RESET_LINK);
});

test("the header does not offer to create an account on the reset-password card", async ({
  page,
}) => {
  await page.goto(RESET_LINK);

  await expect(page.getByRole("img", { name: "DABubble" })).toBeVisible();
  await expect(page.getByText("Neu bei DABubble?")).toHaveCount(0);
});

test("search engines do not index the reset link", async ({ page }) => {
  await page.goto(RESET_LINK);

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

test("the card matches the Figma positions at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto(RESET_LINK);

  const card = await boxOf(resetPasswordCard(page));
  const newPasswordBox = await boxOf(boxAround(newPasswordInput(page)));
  const repeatedPasswordBox = await boxOf(boxAround(repeatedPasswordInput(page)));
  const button = await boxOf(changePasswordButton(page));

  expect(card.width).toBe(FIGMA_CARD.width);
  expect(card.height).toBeCloseTo(FIGMA_CARD.height, -1);
  expect(await positionInside(card, page.getByRole("link", { name: "Zurück" }))).toEqual({
    x: 32,
    y: 45,
  });
  expect(await positionInside(card, page.getByRole("heading"))).toMatchObject({ y: 40 });
  for (const field of [newPasswordBox, repeatedPasswordBox]) {
    expect(Math.round(field.x - card.x)).toBe(FIGMA_FIELD.x);
    expect(field.width).toBe(FIGMA_FIELD.width);
  }
  expect(Math.round(repeatedPasswordBox.y - bottomOf(newPasswordBox))).toBe(FIGMA_GAP);
  expect(Math.round(button.y - bottomOf(repeatedPasswordBox))).toBe(FIGMA_GAP);
  expect(Math.round(button.x + button.width - card.x)).toBe(FIGMA_BUTTON.right);
  expect(button.height).toBe(FIGMA_BUTTON.height);
});

test("the card does not overflow on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(RESET_LINK);

  await expectNoHorizontalScroll(page);
});

function bottomOf(box: { y: number; height: number }): number {
  return box.y + box.height;
}
