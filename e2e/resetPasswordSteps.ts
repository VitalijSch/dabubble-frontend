import type { Page } from "@playwright/test";

export const RESET_LINK = "/reset-password?uid=MQ&token=cz8k1x-0f3b5c7d9e1a2b4c6d8e";

export const newPasswordInput = (page: Page) =>
  page.getByLabel("Neues Passwort", { exact: true }).filter({ visible: true });
export const repeatedPasswordInput = (page: Page) =>
  page.getByLabel("Neues Passwort bestätigen").filter({ visible: true });
export const changePasswordButton = (page: Page) =>
  page.getByRole("button", { name: "Passwort ändern" });
