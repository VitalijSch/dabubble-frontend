import { expect, type Page } from "@playwright/test";

import {
  answerLikeDjango,
  emailInput,
  type MockedAnswer,
  NEW_USER,
  NO_CONTENT,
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
  has_password: true,
  pending_email: "",
};

export const GUEST_USER = {
  ...LOGGED_IN_USER,
  id: 2,
  email: "gast-7f3a@guest.invalid",
  full_name: "Gast",
  is_guest: true,
  has_password: false,
};

export const GOOGLE_ONLY_USER = {
  ...LOGGED_IN_USER,
  id: 3,
  email: "frederik@gmail.com",
  has_password: false,
};

export const WRONG_CREDENTIALS = "E-Mail-Adresse oder Passwort ist falsch.";

export const loginButton = (page: Page) =>
  page.getByRole("button", { name: "Anmelden", exact: true });

export const guestLoginButton = (page: Page) => page.getByRole("button", { name: "Gäste-Login" });

export const googleLoginLink = (page: Page) =>
  page.getByRole("link", { name: "Anmelden mit Google" });

export async function openLoginAfterIntro(page: Page) {
  await page.goto("/login");
  await expect(page.getByTestId("intro")).toBeHidden({ timeout: INTRO_PLAYS_AT_MOST_MS });
}

export async function fillLogin(page: Page) {
  await emailInput(page).fill(NEW_USER.email);
  await passwordInput(page).fill(NEW_USER.password);
}

export async function mockLogin(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(
    page,
    "/api/v1/auth/login/",
    (request): unknown => request.postDataJSON(),
    answer,
  );
}

export async function mockGuestLogin(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(
    page,
    "/api/v1/auth/guest-login/",
    (request) => request.postData() ?? "",
    answer,
  );
}

export function mockMe(page: Page, answer: MockedAnswer) {
  return answerLikeDjango(page, "/api/v1/me/", (request) => request.method(), answer);
}

export function mockCsrf(page: Page) {
  return answerLikeDjango(page, "/api/v1/auth/csrf/", () => "csrf", { status: NO_CONTENT });
}
