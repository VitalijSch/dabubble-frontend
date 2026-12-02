import type { Page } from "@playwright/test";

import { mockCsrf } from "./loginSteps";
import { answerLikeDjango, type MockedAnswer } from "./signUpSteps";

export const ACCEPTED = 202;

export const sendEmailButton = (page: Page) => page.getByRole("button", { name: "E-Mail senden" });

export async function mockPasswordReset(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(
    page,
    "/api/v1/auth/password-reset/",
    (request): unknown => request.postDataJSON(),
    answer,
  );
}

export const emailSentNotice = (page: Page) =>
  page.getByRole("status").filter({ hasText: "E-Mail gesendet" });
