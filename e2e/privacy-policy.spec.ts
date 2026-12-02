import { expect, test } from "@playwright/test";

import { boxOf } from "./boxes";

import {
  DESKTOP,
  expectNoHorizontalScroll,
  expectNoVerticalScroll,
  LAPTOP,
  PHONE,
  SMALL_PHONE,
  TALL_PHONE,
} from "./viewports";

const PRIVACY_POLICY_PATH = "/privacy-policy";
const CONTACT_EMAIL = "schwab.vitalij@gmail.com";
const CARD_PADDING_ON_PHONES = 40;

test("the privacy policy shows the heading, the controller and the date it applies from", async ({
  page,
}) => {
  await page.goto(PRIVACY_POLICY_PATH);

  await expect(page).toHaveTitle("Datenschutzerklärung – DABubble");
  await expect(page.getByRole("heading", { level: 1, name: "Datenschutzerklärung" })).toBeVisible();
  await expect(page.getByText("Stand: 1. Dezember 2026")).toBeVisible();

  const controller = page.locator("address");
  await expect(controller).toContainText("Vitalij Schwab");
  await expect(controller).toContainText("Kirschbaumallee 18");
  await expect(controller).toContainText("77933 Lahr");

  await expect(page.getByRole("link", { name: CONTACT_EMAIL }).first()).toHaveAttribute(
    "href",
    `mailto:${CONTACT_EMAIL}`,
  );
});

test("the privacy policy opens external links in a new tab", async ({ page }) => {
  await page.goto(PRIVACY_POLICY_PATH);

  for (const url of [
    "https://policies.google.com/privacy",
    "https://www.baden-wuerttemberg.datenschutz.de",
  ]) {
    const link = page.getByRole("link", { name: url });
    await expect(link).toHaveAttribute("href", url);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
});

test("the privacy policy sits in the same frame and card as the login", async ({ page }) => {
  await page.goto(PRIVACY_POLICY_PATH);

  await expect(page.getByRole("img", { name: "DABubble" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Rechtliches" })).toBeVisible();

  const card = page.getByRole("region", { name: "Datenschutzerklärung" });
  await expect(card.getByRole("heading", { name: "1. Verantwortlicher" })).toBeVisible();
  await expect(card.getByRole("link", { name: "Zurück" })).toHaveAttribute("href", "/login");
});

for (const [screen, viewport] of Object.entries({ DESKTOP, LAPTOP, TALL_PHONE })) {
  test(`the privacy policy card fits on the ${screen} screen and its text scrolls`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(PRIVACY_POLICY_PATH);

    await expectNoVerticalScroll(page);
    const lastSection = page.getByRole("heading", {
      name: "17. Änderungen dieser Datenschutzerklärung",
    });
    await expect(lastSection).not.toBeInViewport();
    await lastSection.scrollIntoViewIfNeeded();
    await expect(lastSection).toBeInViewport();
    await expectNoVerticalScroll(page);
  });
}

for (const [screen, viewport] of Object.entries({ PHONE, SMALL_PHONE })) {
  test(`the privacy policy does not overflow on the ${screen} screen`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(PRIVACY_POLICY_PATH);

    await expectNoHorizontalScroll(page);
  });
}

for (const [screen, viewport] of Object.entries({ PHONE, SMALL_PHONE })) {
  test(`the privacy policy text stays inside the card's padding on the ${screen} screen`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(PRIVACY_POLICY_PATH);

    const card = page.getByRole("region", { name: "Datenschutzerklärung" });
    const cardBox = await boxOf(card);
    const textBox = await boxOf(card.locator("[tabindex='0']"));

    expect(textBox.y + textBox.height).toBeLessThanOrEqual(
      cardBox.y + cardBox.height - CARD_PADDING_ON_PHONES,
    );
  });
}
