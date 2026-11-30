import { expect, test } from "@playwright/test";

import {
  fillLogin,
  LOGGED_IN_USER,
  loginButton,
  mockLogin,
  OK,
  openLoginAfterIntro,
  WRONG_CREDENTIALS,
} from "./loginSteps";
import { SESSION_COOKIE } from "./session";
import {
  BAD_REQUEST,
  emailInput,
  heldAnswer,
  NEW_USER,
  passwordInput,
  TOO_MANY_REQUESTS,
} from "./signUpSteps";

test("Anmelden logs in with email and password and opens the app", async ({ page, context }) => {
  const requests = await mockLogin(page, { status: OK, body: LOGGED_IN_USER });
  await openLoginAfterIntro(page);
  await fillLogin(page);

  await loginButton(page).click();

  await expect(page).toHaveURL(/\/$/);
  expect(requests).toEqual([{ email: NEW_USER.email, password: NEW_USER.password }]);
  const cookieNames = (await context.cookies()).map((cookie) => cookie.name);
  expect(cookieNames).toContain(SESSION_COOKIE);
});

test("after logging in, the login page sends back to the app", async ({ page }) => {
  await mockLogin(page, { status: OK, body: LOGGED_IN_USER });
  await openLoginAfterIntro(page);
  await fillLogin(page);
  await loginButton(page).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/login");

  await expect(page).toHaveURL(/\/$/);
});

test("Anmelden is disabled while the backend checks, so it is sent only once", async ({ page }) => {
  const answer = heldAnswer();
  const requests = await mockLogin(page, {
    status: OK,
    body: LOGGED_IN_USER,
    holdUntil: answer.released,
  });
  await openLoginAfterIntro(page);
  await fillLogin(page);

  await loginButton(page).click();
  await expect(loginButton(page)).toBeDisabled();
  await loginButton(page).click({ force: true });
  answer.release();

  await expect(page).toHaveURL(/\/$/);
  expect(requests).toHaveLength(1);
});

test("a wrong email or password shows the backend's message under the password", async ({
  page,
}) => {
  await mockLogin(page, { status: BAD_REQUEST, body: { detail: WRONG_CREDENTIALS } });
  await openLoginAfterIntro(page);
  await fillLogin(page);

  await loginButton(page).click();

  await expect(passwordInput(page)).toHaveAccessibleDescription(WRONG_CREDENTIALS);
  await expect(passwordInput(page)).toHaveAttribute("aria-invalid", "true");
  await expect(passwordInput(page)).toBeFocused();
  await expect(page.getByRole("region", { name: "Anmeldung" }).getByRole("alert")).toHaveCount(0);
  await expect(page).toHaveURL(/\/login$/);
  await expect(loginButton(page)).toBeEnabled();
});

test("the backend's message disappears when either field is edited", async ({ page }) => {
  await mockLogin(page, { status: BAD_REQUEST, body: { detail: WRONG_CREDENTIALS } });
  await openLoginAfterIntro(page);
  await fillLogin(page);
  await loginButton(page).click();
  await expect(passwordInput(page)).toHaveAccessibleDescription(WRONG_CREDENTIALS);

  await emailInput(page).fill("frederik@neu.de");

  await expect(passwordInput(page)).not.toHaveAttribute("aria-invalid");
});

test("a field the backend found wrong shows its message under the input", async ({ page }) => {
  const message = "Gib eine gültige E-Mail-Adresse an.";
  await mockLogin(page, { status: BAD_REQUEST, body: { email: [message] } });
  await openLoginAfterIntro(page);
  await fillLogin(page);

  await loginButton(page).click();

  await expect(emailInput(page)).toHaveAccessibleDescription(message);
  await expect(emailInput(page)).toBeFocused();
});

test("too many attempts show the backend's message", async ({ page }) => {
  await mockLogin(page, {
    status: TOO_MANY_REQUESTS,
    body: { detail: "Zu viele Anfragen. Bitte warte kurz." },
  });
  await openLoginAfterIntro(page);
  await fillLogin(page);

  await loginButton(page).click();

  await expect(passwordInput(page)).toHaveAccessibleDescription(
    "Zu viele Anfragen. Bitte warte kurz.",
  );
});

test("logging in never puts the password in the URL", async ({ page }) => {
  await mockLogin(page, { status: BAD_REQUEST, body: { detail: WRONG_CREDENTIALS } });
  await openLoginAfterIntro(page);
  await fillLogin(page);

  await loginButton(page).click();

  await expect(passwordInput(page)).toHaveAccessibleDescription(WRONG_CREDENTIALS);
  expect(page.url()).not.toContain(NEW_USER.password);
});
