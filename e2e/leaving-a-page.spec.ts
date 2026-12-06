import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { sendEmailButton } from "./forgotPasswordSteps";
import {
  fillLogin,
  LOGGED_IN_USER,
  loginButton,
  mockLogin,
  mockMe,
  OK,
  openLoginAfterIntro,
} from "./loginSteps";
import {
  avatarPicture,
  emailInput,
  mockSignUp,
  mockSignUpCheck,
  nameInput,
  NEW_USER,
  nextStepButton,
  NO_CONTENT,
  passwordInput,
  reachAvatarStep,
  TOO_MANY_REQUESTS,
  fillSignUp,
} from "./signUpSteps";
import { dropdownButton, logOutItem, mockLogOut } from "./workspaceSteps";

const SERVER_ERROR = 500;
const SLOW_DOWN = { detail: "Zu viele Anfragen. Bitte warte kurz." };

const showPasswordButton = (page: Page) => page.getByRole("button", { name: "Passwort anzeigen" });
const cardMessage = (page: Page) => page.getByRole("main").getByRole("alert");
const backLink = (page: Page) => page.getByRole("link", { name: "Zurück" });

async function logInWithEmail(page: Page) {
  await mockLogin(page, { status: OK, body: LOGGED_IN_USER });
  await mockMe(page, { status: OK, body: LOGGED_IN_USER });
  await openLoginAfterIntro(page);
  await fillLogin(page);
  await loginButton(page).click();
  await expect(page).toHaveURL(/\/$/);
}

async function logOut(page: Page) {
  await mockLogOut(page, { status: NO_CONTENT });
  await dropdownButton(page).click();
  await logOutItem(page).click();
  await expect(page).toHaveURL(/\/login$/);
}

function typedPasswords(page: Page) {
  return page
    .locator('input[name="password"]')
    .evaluateAll((inputs) =>
      inputs.flatMap((input) => (input instanceof HTMLInputElement ? [input.value] : [])),
    );
}

async function expectNoFieldMessages(page: Page) {
  await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");
  await expect(passwordInput(page)).not.toHaveAttribute("aria-invalid");
}

test("while logged in, the page soon keeps no typed password", async ({ page }) => {
  await logInWithEmail(page);

  await expect.poll(() => typedPasswords(page)).not.toContain(NEW_USER.password);
});

test("after logging out, the login form is empty", async ({ page }) => {
  await logInWithEmail(page);

  await logOut(page);

  await expect(emailInput(page)).toHaveValue("");
  await expect(passwordInput(page)).toHaveValue("");
  await expect(showPasswordButton(page)).toBeHidden();
});

test("after logging in with Enter and out again, the login form shows no messages", async ({
  page,
}) => {
  await mockLogin(page, { status: OK, body: LOGGED_IN_USER });
  await mockMe(page, { status: OK, body: LOGGED_IN_USER });
  await openLoginAfterIntro(page);
  await fillLogin(page);
  await passwordInput(page).press("Enter");
  await expect(page).toHaveURL(/\/$/);

  await logOut(page);

  await expectNoFieldMessages(page);
});

test("a failed login's message is gone after logging in and out again", async ({ page }) => {
  await mockLogin(page, { status: SERVER_ERROR });
  await mockMe(page, { status: OK, body: LOGGED_IN_USER });
  await openLoginAfterIntro(page);
  await fillLogin(page);
  await loginButton(page).click();
  await expect(passwordInput(page)).toHaveAttribute("aria-invalid", "true");
  await mockLogin(page, { status: OK, body: LOGGED_IN_USER });
  await loginButton(page).click();
  await expect(page).toHaveURL(/\/$/);

  await logOut(page);

  await expectNoFieldMessages(page);
});

test("going back from the avatar step keeps the sign-up details but not the old message", async ({
  page,
}) => {
  await mockSignUpCheck(page, { status: TOO_MANY_REQUESTS, body: SLOW_DOWN });
  await page.goto("/sign-up");
  await fillSignUp(page);
  await nextStepButton(page).click();
  await expect(cardMessage(page)).toHaveText(SLOW_DOWN.detail);
  await mockSignUpCheck(page, { status: NO_CONTENT });
  await nextStepButton(page).click();
  await expect(page).toHaveURL(/\/sign-up\/avatar$/);

  await backLink(page).click();

  await expect(page).toHaveURL(/\/sign-up$/);
  await expect(nameInput(page)).toHaveValue(NEW_USER.full_name);
  await expect(emailInput(page)).toHaveValue(NEW_USER.email);
  await expect(passwordInput(page)).toHaveValue(NEW_USER.password);
  await expect(cardMessage(page)).toBeEmpty();
});

test("the avatar step's message is gone after going back and on again", async ({ page }) => {
  await mockSignUp(page, { status: TOO_MANY_REQUESTS, body: SLOW_DOWN });
  await reachAvatarStep(page);
  await avatarPicture(page, 1).click();
  await nextStepButton(page).click();
  await expect(cardMessage(page)).toHaveText(SLOW_DOWN.detail);

  await backLink(page).click();
  await expect(page).toHaveURL(/\/sign-up$/);
  await nextStepButton(page).click();

  await expect(page).toHaveURL(/\/sign-up\/avatar$/);
  await expect(cardMessage(page)).toBeEmpty();
});

test("the forgot-password card starts empty after going to the login and back", async ({
  page,
}) => {
  await page.goto("/forgot-password");
  await emailInput(page).fill("frederik");
  await sendEmailButton(page).click();
  await expect(emailInput(page)).toHaveAttribute("aria-invalid", "true");

  await backLink(page).click();
  await page.getByRole("link", { name: "Passwort vergessen?" }).click();

  await expect(page).toHaveURL(/\/forgot-password$/);
  await expect(emailInput(page)).toHaveValue("");
  await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");
});
