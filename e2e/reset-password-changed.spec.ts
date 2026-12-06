import type { Page } from "@playwright/test";

import { boxOf } from "./boxes";
import { expect, test } from "./fixtures";
import {
  changePasswordButton,
  fillNewPassword,
  mockNewPassword,
  mockResetLinkCheck,
  newPasswordInput,
  openUsableResetLink,
  passwordChangedNotice,
  repeatedPasswordInput,
  RESET_LINK,
} from "./resetPasswordSteps";
import { BAD_REQUEST, NO_CONTENT } from "./signUpSteps";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";

const NEW_PASSWORD = "Geheim123!";
const NOTICE_STAYS_AT_MOST_MS = 4_000;
const BOTTOM_MARGIN = 50;
const FIGMA_NOTICE = { width: 273, height: 149 };

function pixelsIn(translateX: string | number | null | undefined): number {
  return Number(String(translateX).match(/^translateX\((.+)px\)$/)?.[1]);
}

async function changePassword(page: Page) {
  await mockNewPassword(page, { status: NO_CONTENT });
  await openUsableResetLink(page);
  await fillNewPassword(page, NEW_PASSWORD);
  await changePasswordButton(page).click();
}

test("after the password is changed, the notice says Anmelden and the card can't be used", async ({
  page,
}) => {
  await changePassword(page);

  await expect(passwordChangedNotice(page)).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.locator("[inert]")).toContainText("Passwort zurücksetzen");
  await expect(page).toHaveURL(RESET_LINK);
});

test("after the notice the login page opens without it, and the notice never comes back", async ({
  page,
}) => {
  await page.clock.install();
  await changePassword(page);
  await expect(passwordChangedNotice(page)).toBeVisible();

  await page.clock.runFor(NOTICE_STAYS_AT_MOST_MS);
  await expect(page).toHaveURL(/\/login$/);
  await expect(passwordChangedNotice(page)).toHaveCount(0);

  await page.clock.runFor(NOTICE_STAYS_AT_MOST_MS);
  await expect(page).toHaveURL(/\/login$/);
  await expect(passwordChangedNotice(page)).toHaveCount(0);
});

test("a password that was not changed shows no notice and stays on the card", async ({ page }) => {
  await mockNewPassword(page, { status: BAD_REQUEST, body: { new_password: ["Zu üblich."] } });
  await openUsableResetLink(page);
  await fillNewPassword(page, NEW_PASSWORD);

  await changePasswordButton(page).click();

  await expect(newPasswordInput(page)).toHaveAccessibleDescription("Zu üblich.");
  await expect(passwordChangedNotice(page)).toHaveCount(0);
  await expect(page).toHaveURL(RESET_LINK);
});

test("coming back to the link checks it again and shows no old passwords", async ({ page }) => {
  await openUsableResetLink(page);
  await fillNewPassword(page, NEW_PASSWORD);
  await page.getByRole("link", { name: "Zurück" }).click();
  await expect(page).toHaveURL(/\/login$/);
  const checksAfterLeaving = await mockResetLinkCheck(page, { status: NO_CONTENT });

  await page.goBack();

  await expect(newPasswordInput(page)).toBeVisible();
  await expect(newPasswordInput(page)).toHaveValue("");
  await expect(repeatedPasswordInput(page)).toHaveValue("");
  expect(checksAfterLeaving).toHaveLength(1);
});

test("coming back to a link that was used meanwhile says it is invalid", async ({ page }) => {
  await openUsableResetLink(page);
  await page.getByRole("link", { name: "Zurück" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await mockResetLinkCheck(page, { status: BAD_REQUEST, body: { detail: "Link ungültig." } });

  await page.goBack();

  await expect(page.getByRole("heading", { name: "Link ungültig" })).toBeVisible();
  await expect(newPasswordInput(page)).toHaveCount(0);
});

test("the notice slides in from the right edge to between card and edge, in the Figma size", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await changePassword(page);

  const box = passwordChangedNotice(page);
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

  await changePassword(page);

  await expect(passwordChangedNotice(page)).toBeInViewport({ ratio: 1 });
  await expectNoHorizontalScroll(page);
});
