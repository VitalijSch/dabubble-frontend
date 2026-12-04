import { expect, test } from "@playwright/test";

import { boxOf } from "./boxes";
import { LOGGED_IN_USER } from "./loginSteps";
import { logIn } from "./session";
import { DESKTOP, PHONE } from "./viewports";
import { openAppAs, workspaceMenuTab } from "./workspaceSteps";

const FIGMA_TAB_TOP = DESKTOP.height / 2 + 41;

test.beforeEach(async ({ context, baseURL }) => {
  await logIn(context, baseURL);
});

test("the workspace menu tab matches the Figma position at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);

  const tab = await boxOf(workspaceMenuTab(page));
  expect(tab.x).toBeCloseTo(0, 0);
  expect(tab.y).toBeCloseTo(FIGMA_TAB_TOP, 0);
  expect(tab.width).toBeCloseTo(56, 0);
  expect(tab.height).toBeCloseTo(347, 0);
});

test("the workspace menu tab is hidden on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await openAppAs(page, LOGGED_IN_USER);

  await expect(workspaceMenuTab(page)).toBeHidden();
});
