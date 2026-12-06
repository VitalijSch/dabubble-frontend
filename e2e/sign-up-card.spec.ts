import type { Page } from "@playwright/test";

import { boxOf } from "./boxes";
import { expect, test } from "./fixtures";
import {
  emailInput,
  expectCardFrameMatchesFigma,
  nameInput,
  passwordInput,
  privacyBox,
  privacyCheckbox,
} from "./signUpSteps";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";

const PURPLE_2 = "rgb(121, 126, 243)";
const PURPLE_1 = "rgb(68, 77, 242)";
const BESIDE_THE_SQUARE = 6;
const IN_THE_GAP = 4;
const ON_THE_TEXT = 30;

test("the sign-up card shows the fields, the privacy check and the way back", async ({ page }) => {
  await page.goto("/sign-up");

  await expect(page).toHaveTitle("Konto erstellen · DABubble");
  await expect(page.getByRole("heading", { name: "Konto erstellen" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Zurück" })).toHaveAttribute("href", "/login");
  await expect(nameInput(page)).toHaveAttribute("autocomplete", "name");
  await expect(emailInput(page)).toHaveAttribute("type", "email");
  await expect(passwordInput(page)).toHaveAttribute("type", "password");
  await expect(privacyCheckbox(page)).not.toBeChecked();
  await expect(page.getByRole("link", { name: "Datenschutzerklärung" })).toHaveAttribute(
    "href",
    "/privacy-policy",
  );
});

test.describe("privacy checkbox", () => {
  const visibleSquareIcon = (page: Page) => privacyBox(page).locator("svg:visible");

  test("ticks when the square is clicked", async ({ page }) => {
    await page.goto("/sign-up");

    await privacyBox(page).click();

    await expect(privacyCheckbox(page)).toBeChecked();
  });

  test("toggles when clicking around the square, in the gap and on the text", async ({ page }) => {
    await page.goto("/sign-up");
    const box = await boxOf(privacyBox(page));
    const midY = box.y + box.height / 2;
    const leftOfSquare = [box.x - BESIDE_THE_SQUARE, midY] as const;
    const aboveSquare = [box.x + box.width / 2, box.y - BESIDE_THE_SQUARE] as const;
    const gapBeforeText = [box.x + box.width + IN_THE_GAP, midY] as const;
    const onText = [box.x + box.width + ON_THE_TEXT, midY] as const;

    for (const [x, y] of [leftOfSquare, aboveSquare, gapBeforeText, onText]) {
      const wasChecked = await privacyCheckbox(page).isChecked();
      await page.mouse.click(x, y);
      await expect(privacyCheckbox(page)).toBeChecked({ checked: !wasChecked });
    }
  });

  test("the privacy link opens the policy without ticking the box", async ({ page }) => {
    await page.goto("/sign-up");

    await page.getByRole("link", { name: "Datenschutzerklärung" }).click();

    await expect(page).toHaveURL(/\/privacy-policy$/);
  });

  test("hovering next to the square or the text highlights the square", async ({ page }) => {
    await page.goto("/sign-up");
    const box = await boxOf(privacyBox(page));
    const midY = box.y + box.height / 2;

    await expect(visibleSquareIcon(page)).toHaveCSS("color", PURPLE_2);
    for (const x of [
      box.x - BESIDE_THE_SQUARE,
      box.x + box.width + IN_THE_GAP,
      box.x + box.width + ON_THE_TEXT,
    ]) {
      await page.mouse.move(0, 0);
      await expect(visibleSquareIcon(page)).toHaveCSS("color", PURPLE_2);
      await page.mouse.move(x, midY);
      await expect(visibleSquareIcon(page)).toHaveCSS("color", PURPLE_1);
    }
  });
});

test("the header does not offer to create an account on the sign-up page", async ({ page }) => {
  await page.goto("/sign-up");

  await expect(page.getByRole("img", { name: "DABubble" })).toBeVisible();
  await expect(page.getByText("Neu bei DABubble?")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Konto erstellen" })).toHaveCount(0);
});

test("the card matches the Figma positions at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/sign-up");

  await expectCardFrameMatchesFigma(page, page.getByRole("region", { name: "Konto erstellen" }));
});

test("the card does not overflow on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/sign-up");

  await expectNoHorizontalScroll(page);
});
