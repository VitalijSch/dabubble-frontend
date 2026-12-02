import { expect, type Page } from "@playwright/test";

import { mockCsrf } from "./loginSteps";
import { answerLikeDjango, type MockedAnswer, NO_CONTENT } from "./signUpSteps";

export const LINK = { uid: "MQ", token: "cz8k1x-0f3b5c7d9e1a2b4c6d8e" };
export const RESET_LINK = `/reset-password?uid=${LINK.uid}&token=${LINK.token}`;

export const newPasswordInput = (page: Page) =>
  page.getByLabel("Neues Passwort", { exact: true }).filter({ visible: true });
export const repeatedPasswordInput = (page: Page) =>
  page.getByLabel("Neues Passwort bestätigen").filter({ visible: true });
export const changePasswordButton = (page: Page) =>
  page.getByRole("button", { name: "Passwort ändern" });

export const linkInvalidHeading = (page: Page) =>
  page.getByRole("heading", { name: "Link ungültig" });
export const requestNewLinkButton = (page: Page) =>
  page.getByRole("link", { name: "Neuen Link anfordern" });

export function mockResetLinkCheck(page: Page, answer: MockedAnswer) {
  return answerLikeDjango(
    page,
    "/api/v1/auth/password-reset/check/",
    (request): unknown => request.postDataJSON(),
    answer,
  );
}

export async function mockNewPassword(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(
    page,
    "/api/v1/auth/password-reset/confirm/",
    (request): unknown => request.postDataJSON(),
    answer,
  );
}

export async function openUsableResetLink(page: Page) {
  await mockResetLinkCheck(page, { status: NO_CONTENT });
  await page.goto(RESET_LINK);
  await expect(newPasswordInput(page)).toBeVisible();
}

export async function fillNewPassword(page: Page, newPassword: string) {
  await newPasswordInput(page).fill(newPassword);
  await repeatedPasswordInput(page).fill(newPassword);
}

export const passwordChangedNotice = (page: Page) =>
  page.getByRole("status").filter({ hasText: "Anmelden" });
