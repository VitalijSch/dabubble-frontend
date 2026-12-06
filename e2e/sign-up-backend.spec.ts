import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import {
  BAD_REQUEST,
  EMAIL_TAKEN,
  emailInput,
  fillSignUp,
  heldAnswer,
  mockSignUpCheck,
  nameInput,
  NEW_USER,
  NO_CONTENT,
  PASSWORD_TOO_SHORT,
  passwordInput,
  TOO_MANY_REQUESTS,
  nextStepButton,
} from "./signUpSteps";

test("Weiter checks the details with the backend and goes on to the avatar step", async ({
  page,
}) => {
  const requests = await mockSignUpCheck(page, { status: NO_CONTENT });
  await page.goto("/sign-up");
  await fillSignUp(page);

  await nextStepButton(page).click();

  await expect(page).toHaveURL(/\/sign-up\/avatar$/);
  await expect(page.getByRole("heading", { name: "Wähle deinen Avatar" })).toBeVisible();
  expect(requests).toEqual([{ ...NEW_USER, accept_privacy_policy: true }]);
});

test("Weiter is disabled while the backend checks, so it is sent only once", async ({ page }) => {
  const answer = heldAnswer();
  const requests = await mockSignUpCheck(page, { status: NO_CONTENT, holdUntil: answer.released });
  await page.goto("/sign-up");
  await fillSignUp(page);

  await nextStepButton(page).click();
  await expect(nextStepButton(page)).toBeDisabled();
  await nextStepButton(page).click({ force: true });
  answer.release();

  await expect(page).toHaveURL(/\/sign-up\/avatar$/);
  expect(requests).toHaveLength(1);
});

test.describe("coming back from the avatar step", () => {
  for (const [how, goBack] of [
    ["with Zurück", (page: Page) => page.getByRole("link", { name: "Zurück" }).click()],
    ["with the browser's back button", (page: Page) => page.goBack()],
  ] as const) {
    test(`keeps the values and Weiter enabled ${how}`, async ({ page }) => {
      await mockSignUpCheck(page, { status: NO_CONTENT });
      await page.goto("/sign-up");
      await fillSignUp(page);
      await nextStepButton(page).click();
      await expect(page).toHaveURL(/\/sign-up\/avatar$/);

      await goBack(page);

      await expect(page).toHaveURL(/\/sign-up$/);
      await expect(nameInput(page)).toHaveValue(NEW_USER.full_name);
      await expect(emailInput(page)).toHaveValue(NEW_USER.email);
      await expect(nextStepButton(page)).toBeEnabled();
    });
  }
});

test("the backend's messages show under the inputs and clear when the input is edited", async ({
  page,
}) => {
  await mockSignUpCheck(page, {
    status: BAD_REQUEST,
    body: {
      email: [EMAIL_TAKEN],
      password: [
        PASSWORD_TOO_SHORT,
        "Dieses Passwort ist zu üblich.",
        "Dieses Passwort ist komplett numerisch.",
      ],
    },
  });
  await page.goto("/sign-up");
  await fillSignUp(page);

  await nextStepButton(page).click();

  await expect(emailInput(page)).toHaveAccessibleDescription(EMAIL_TAKEN);
  await expect(emailInput(page)).toHaveAttribute("aria-invalid", "true");
  await expect(passwordInput(page)).toHaveAccessibleDescription(PASSWORD_TOO_SHORT);
  await expect(page).toHaveURL(/\/sign-up$/);
  await expect(nextStepButton(page)).toBeEnabled();

  await emailInput(page).fill("frederik@neu.de");
  await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");
  await expect(passwordInput(page)).toHaveAccessibleDescription(PASSWORD_TOO_SHORT);
});

test("a message for the whole form shows above Weiter", async ({ page }) => {
  await mockSignUpCheck(page, {
    status: TOO_MANY_REQUESTS,
    body: { detail: "Zu viele Anfragen. Bitte warte kurz." },
  });
  await page.goto("/sign-up");
  await fillSignUp(page);

  await nextStepButton(page).click();

  const card = page.getByRole("region", { name: "Konto erstellen" });
  await expect(card.getByRole("alert")).toHaveText("Zu viele Anfragen. Bitte warte kurz.");
  await expect(page).toHaveURL(/\/sign-up$/);
});

test("submitting never puts the password in the URL", async ({ page }) => {
  await mockSignUpCheck(page, { status: BAD_REQUEST, body: { email: [EMAIL_TAKEN] } });
  await page.goto("/sign-up");
  await fillSignUp(page);

  await nextStepButton(page).click();

  await expect(emailInput(page)).toHaveAttribute("aria-invalid", "true");
  expect(page.url()).not.toContain(NEW_USER.password);
  await expect(page).toHaveURL(/\/sign-up$/);
});
