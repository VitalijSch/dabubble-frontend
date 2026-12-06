import type { Page } from "@playwright/test";

import { boxOf } from "./boxes";
import { expect, test } from "./fixtures";
import {
  ACCEPTED,
  emailSentNotice,
  mockPasswordReset,
  sendEmailButton,
} from "./forgotPasswordSteps";
import { emailInput, NEW_USER, TOO_MANY_REQUESTS } from "./signUpSteps";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";

const NOTICE_STAYS_AT_MOST_MS = 4_000;
const BOTTOM_MARGIN = 50;
const FIGMA_NOTICE = { width: 441, height: 149 };

function pixelsIn(translateX: string | number | null | undefined): number {
  return Number(String(translateX).match(/^translateX\((.+)px\)$/)?.[1]);
}

async function sendResetEmail(page: Page) {
  await page.goto("/forgot-password");
  await emailInput(page).fill(NEW_USER.email);
  await sendEmailButton(page).click();
}

test("after the email is sent, the notice says so and the card can't be used", async ({ page }) => {
  await mockPasswordReset(page, { status: ACCEPTED });

  await sendResetEmail(page);

  await expect(emailSentNotice(page)).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.locator("[inert]")).toContainText("Passwort zurücksetzen");
  await expect(page).toHaveURL(/\/forgot-password$/);
});

test("after the notice the login page opens without it", async ({ page }) => {
  await mockPasswordReset(page, { status: ACCEPTED });

  await sendResetEmail(page);

  await expect(page).toHaveURL(/\/login$/, { timeout: NOTICE_STAYS_AT_MOST_MS });
  await expect(emailSentNotice(page)).toHaveCount(0);
});

test("coming back after the notice shows an empty card that stays", async ({ page }) => {
  await page.clock.install();
  await mockPasswordReset(page, { status: ACCEPTED });
  await sendResetEmail(page);
  await expect(emailSentNotice(page)).toBeVisible();
  await page.clock.runFor(NOTICE_STAYS_AT_MOST_MS);
  await expect(page).toHaveURL(/\/login$/);

  await page.getByRole("link", { name: "Passwort vergessen?" }).click();
  await expect(page.getByRole("heading", { name: "Passwort zurücksetzen" })).toBeVisible();
  await page.clock.runFor(NOTICE_STAYS_AT_MOST_MS);

  await expect(page).toHaveURL(/\/forgot-password$/);
  await expect(emailInput(page)).toHaveValue("");
  await expect(emailSentNotice(page)).toHaveCount(0);
});

test("a failed request shows no notice and stays on the card", async ({ page }) => {
  await mockPasswordReset(page, {
    status: TOO_MANY_REQUESTS,
    body: { detail: "Zu viele Anfragen." },
  });

  await sendResetEmail(page);

  await expect(emailInput(page)).toHaveAccessibleDescription("Zu viele Anfragen.");
  await expect(emailSentNotice(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/forgot-password$/);
});

test("the notice slides in from the right edge to between card and edge, in the Figma size", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await mockPasswordReset(page, { status: ACCEPTED });

  await sendResetEmail(page);

  const box = emailSentNotice(page);
  const slideFrom = await box.evaluate((element) => {
    const slideIn = element.getAnimations()[0]?.effect;
    if (!(slideIn instanceof KeyframeEffect)) throw new Error("the box does not slide in");
    return slideIn.getKeyframes()[0]?.transform;
  });
  const card = await boxOf(page.getByRole("main").getByRole("region"));
  await expect
    .poll(() =>
      box.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return {
          centre: Math.round(rect.left + rect.width / 2),
          bottom: Math.round(innerHeight - rect.bottom),
        };
      }),
    )
    .toEqual({
      centre: Math.round((card.x + card.width + DESKTOP.width) / 2),
      bottom: BOTTOM_MARGIN,
    });
  const { x, width, height } = await boxOf(box);
  expect(pixelsIn(slideFrom)).toBeCloseTo(DESKTOP.width - x, 0);
  expect({ width, height }).toEqual(FIGMA_NOTICE);
});

test("the notice fits on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await mockPasswordReset(page, { status: ACCEPTED });

  await sendResetEmail(page);

  await expect(emailSentNotice(page)).toBeInViewport({ ratio: 1 });
  await expectNoHorizontalScroll(page);
});
