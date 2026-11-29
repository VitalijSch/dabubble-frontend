import { expect, test } from "@playwright/test";

import { boxOf } from "./boxes";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";

test("auth pages show the logo, the sign-up link and the legal links", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByRole("img", { name: "DABubble" })).toBeVisible();
  await expect(page.getByText("Neu bei DABubble?")).toBeVisible();
  await expect(page.getByRole("link", { name: "Konto erstellen" })).toHaveAttribute(
    "href",
    "/sign-up",
  );

  const legal = page.getByRole("navigation", { name: "Rechtliches" });
  await expect(legal.getByRole("link", { name: "Impressum" })).toHaveAttribute(
    "href",
    "/impressum",
  );
  await expect(legal.getByRole("link", { name: "Datenschutz" })).toHaveAttribute(
    "href",
    "/datenschutz",
  );
});

test("the frame matches the Figma positions at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/login");

  const logo = await page.getByRole("img", { name: "DABubble" }).boundingBox();
  expect(logo).toMatchObject({ x: 75, y: 75, height: 70 });

  const signUp = await boxOf(page.getByRole("link", { name: "Konto erstellen" }));
  expect(signUp.y).toBeCloseTo(110, 0);
  expect(signUp.x + signUp.width).toBeCloseTo(1855, 0);

  const legal = await boxOf(page.getByRole("navigation", { name: "Rechtliches" }));
  expect(legal.y + legal.height).toBeCloseTo(1080 - 48, 0);
  expect(legal.x + legal.width / 2).toBeCloseTo(960, 0);
});

test("the frame does not overflow on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/login");

  await expectNoHorizontalScroll(page);
});
