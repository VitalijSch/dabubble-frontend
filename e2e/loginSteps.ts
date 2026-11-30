import { expect, type Page } from "@playwright/test";

import {
  answerLikeDjango,
  emailInput,
  type MockedAnswer,
  NEW_USER,
  passwordInput,
} from "./signUpSteps";

const INTRO_PLAYS_AT_MOST_MS = 5_000;

export const OK = 200;

export const LOGGED_IN_USER = {
  id: 1,
  email: NEW_USER.email,
  full_name: NEW_USER.full_name,
  avatar: null,
  default_avatar: "avatar_2",
  date_joined: "2026-11-28T10:00:00Z",
  is_guest: false,
};

export const WRONG_CREDENTIALS = "E-Mail-Adresse oder Passwort ist falsch.";

export const loginButton = (page: Page) =>
  page.getByRole("button", { name: "Anmelden", exact: true });

export async function openLoginAfterIntro(page: Page) {
  await page.goto("/login");
  await expect(page.getByTestId("intro")).toBeHidden({ timeout: INTRO_PLAYS_AT_MOST_MS });
}

export async function fillLogin(page: Page) {
  await emailInput(page).fill(NEW_USER.email);
  await passwordInput(page).fill(NEW_USER.password);
}

export async function mockLogin(page: Page, answer: MockedAnswer) {
  await answerLikeDjango(page, "/api/v1/auth/csrf/", () => "csrf", { status: 204 });
  return answerLikeDjango(
    page,
    "/api/v1/auth/login/",
    (request): unknown => request.postDataJSON(),
    answer,
  );
}
