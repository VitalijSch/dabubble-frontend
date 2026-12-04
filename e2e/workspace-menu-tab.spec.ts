import { expect, test } from "@playwright/test";

import { boxOf } from "./boxes";
import { LOGGED_IN_USER } from "./loginSteps";
import { logIn } from "./session";
import { DESKTOP, PHONE } from "./viewports";
import { openAppAs, workspaceMenu, workspaceMenuTab } from "./workspaceSteps";

const PURPLE_1 = "rgb(68, 77, 242)";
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

test("clicking the tab hides the workspace menu", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);

  await workspaceMenuTab(page).click();

  await expect(workspaceMenu(page)).toBeHidden();
  await expect(workspaceMenuTab(page)).toHaveText("Workspace-Menü öffnen");
  await expect(workspaceMenuTab(page)).toHaveAttribute("aria-expanded", "false");
});

test("clicking the tab again shows the workspace menu", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);

  await workspaceMenuTab(page).click();
  await workspaceMenuTab(page).click();

  await expect(workspaceMenu(page)).toBeVisible();
  await expect(workspaceMenuTab(page)).toHaveText("Workspace-Menü schließen");
  await expect(workspaceMenuTab(page)).toHaveAttribute("aria-expanded", "true");
});

test("a workspace menu closed on a desktop shows again on a phone", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);
  await workspaceMenuTab(page).click();
  await expect(workspaceMenu(page)).toBeHidden();

  await page.setViewportSize(PHONE);

  await expect(workspaceMenu(page)).toBeVisible();
});

test("hovering the tab turns its label purple", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);

  await workspaceMenuTab(page).hover();

  await expect(workspaceMenuTab(page)).toHaveCSS("color", PURPLE_1);
});

test("the tab shows a purple outline when reached with the keyboard", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);

  await workspaceMenuTab(page).focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");

  await expect(workspaceMenuTab(page)).toBeFocused();
  await expect(workspaceMenuTab(page)).toHaveCSS("outline-color", PURPLE_1);
});
