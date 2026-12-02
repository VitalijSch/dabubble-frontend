import type { Page } from "@playwright/test";

import { type LOGGED_IN_USER, mockMe, OK } from "./loginSteps";

export const profileMenu = (page: Page) => page.getByTestId("profile-menu");

export async function openAppAs(page: Page, user: typeof LOGGED_IN_USER) {
  await mockMe(page, { status: OK, body: user });
  await page.goto("/");
}
