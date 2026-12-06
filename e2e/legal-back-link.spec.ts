import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";

const backArrow = (page: Page) => page.getByRole("link", { name: "Zurück" });

const legalLink = (page: Page, name: "Impressum" | "Datenschutz") =>
  page.getByRole("navigation", { name: "Rechtliches" }).getByRole("link", { name });

for (const name of ["Impressum", "Datenschutz"] as const) {
  test(`the back arrow on the ${name} page returns to the sign-up the user came from`, async ({
    page,
  }) => {
    await page.goto("/sign-up");
    await legalLink(page, name).click();
    await expect(page).not.toHaveURL(/\/sign-up$/);

    await backArrow(page).click();

    await expect(page).toHaveURL(/\/sign-up$/);
  });
}

test("the back arrow walks back through each legal page the user opened", async ({ page }) => {
  await page.goto("/sign-up");
  await legalLink(page, "Impressum").click();
  await expect(page).toHaveURL(/\/imprint$/);
  await legalLink(page, "Datenschutz").click();
  await expect(page).toHaveURL(/\/privacy-policy$/);

  await backArrow(page).click();
  await expect(page).toHaveURL(/\/imprint$/);

  await backArrow(page).click();
  await expect(page).toHaveURL(/\/sign-up$/);
});

for (const path of ["/imprint", "/privacy-policy"]) {
  test(`the back arrow on ${path} leads to the login when the page was opened directly`, async ({
    page,
  }) => {
    await page.goto(path);

    await backArrow(page).click();

    await expect(page).toHaveURL(/\/login$/);
  });
}
