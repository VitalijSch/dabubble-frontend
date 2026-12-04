import { expect, test } from "@playwright/test";

import { boxOf } from "./boxes";
import { LOGGED_IN_USER } from "./loginSteps";
import { logIn } from "./session";
import { DESKTOP } from "./viewports";
import { openAppAs, workspaceMenu } from "./workspaceSteps";

test.beforeEach(async ({ context, baseURL }) => {
  await logIn(context, baseURL);
});

test("the workspace menu matches the Figma position at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);

  const menu = await boxOf(workspaceMenu(page));
  expect(menu.x).toBeCloseTo(20, 0);
  expect(menu.width).toBeCloseTo(366, 0);
  expect(menu.y + menu.height).toBeCloseTo(DESKTOP.height - 25, 0);
  expect(menu.height).toBeCloseTo(940, 0);
});
