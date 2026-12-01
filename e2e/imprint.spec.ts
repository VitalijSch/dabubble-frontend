import { expect, test } from "@playwright/test";

import {
  DESKTOP,
  expectNoHorizontalScroll,
  expectNoVerticalScroll,
  LAPTOP,
  PHONE,
  TALL_PHONE,
} from "./viewports";

const IMPRINT_PATH = "/impressum";
const CONTACT_EMAIL = "schwab.vitalij@gmail.com";

test("the imprint shows the heading, the name, the address and the email link", async ({
  page,
}) => {
  await page.goto(IMPRINT_PATH);

  await expect(page).toHaveTitle("Impressum – DABubble");
  await expect(page.getByRole("heading", { level: 1, name: "Impressum" })).toBeVisible();

  const address = page.locator("address");
  await expect(address).toContainText("Vitalij Schwab");
  await expect(address).toContainText("Kirschbaumallee 18");
  await expect(address).toContainText("77933 Lahr");
  await expect(address).toContainText("Deutschland");

  await expect(page.getByRole("link", { name: CONTACT_EMAIL })).toHaveAttribute(
    "href",
    `mailto:${CONTACT_EMAIL}`,
  );
});

test("the imprint sits in the same frame and card as the login", async ({ page }) => {
  await page.goto(IMPRINT_PATH);

  await expect(page.getByRole("img", { name: "DABubble" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Rechtliches" })).toBeVisible();

  const card = page.getByRole("region", { name: "Impressum" });
  await expect(card.getByRole("heading", { name: "Kontakt" })).toBeVisible();
  await expect(card.getByRole("link", { name: "Zurück" })).toHaveAttribute("href", "/login");
});

for (const [screen, viewport] of Object.entries({ DESKTOP, LAPTOP, TALL_PHONE })) {
  test(`the imprint card fits on the ${screen} screen and its text scrolls`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(IMPRINT_PATH);

    await expectNoVerticalScroll(page);
    const lastSection = page.getByRole("heading", { name: "Urheberrecht" });
    await expect(lastSection).not.toBeInViewport();
    await lastSection.scrollIntoViewIfNeeded();
    await expect(lastSection).toBeInViewport();
    await expectNoVerticalScroll(page);
  });
}

test("the imprint does not overflow on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(IMPRINT_PATH);

  await expectNoHorizontalScroll(page);
});
