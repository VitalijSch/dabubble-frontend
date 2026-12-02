import { expect, test } from "@playwright/test";

import { ACCEPTED, mockPasswordReset, sendEmailButton } from "./forgotPasswordSteps";
import { emailInput, heldAnswer, NEW_USER, TOO_MANY_REQUESTS } from "./signUpSteps";

const SERVER_ERROR = 500;
const TOO_MANY_REQUESTS_MESSAGE = "Zu viele Anfragen. Bitte versuche es später noch einmal.";
const PASSWORD_RESET_FAILED =
  "Die E-Mail konnte leider nicht gesendet werden. Bitte versuche es in einem Moment noch einmal.";

test("E-Mail senden asks the backend for a reset email to the typed address", async ({ page }) => {
  const requests = await mockPasswordReset(page, { status: ACCEPTED });
  await page.goto("/forgot-password");
  await emailInput(page).fill(` ${NEW_USER.email} `);

  await sendEmailButton(page).click();

  await expect.poll(() => requests).toEqual([{ email: NEW_USER.email }]);
  await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");
  await expect(page).toHaveURL(/\/forgot-password$/);
});

test("an invalid email is not sent to the backend", async ({ page }) => {
  const requests = await mockPasswordReset(page, { status: ACCEPTED });
  await page.goto("/forgot-password");
  await emailInput(page).fill("frederik@");

  await sendEmailButton(page).click();

  await expect(emailInput(page)).toHaveAttribute("aria-invalid", "true");
  expect(requests).toEqual([]);
});

test("E-Mail senden is disabled while the backend answers, so it is sent only once", async ({
  page,
}) => {
  const answer = heldAnswer();
  const requests = await mockPasswordReset(page, {
    status: ACCEPTED,
    holdUntil: answer.released,
  });
  await page.goto("/forgot-password");
  await emailInput(page).fill(NEW_USER.email);

  await sendEmailButton(page).click();
  await expect(sendEmailButton(page)).toBeDisabled();
  await sendEmailButton(page).click({ force: true });
  answer.release();

  await expect(sendEmailButton(page)).toBeEnabled();
  expect(requests).toHaveLength(1);
});

test("too many requests shows the backend's message under the email and focuses it", async ({
  page,
}) => {
  await mockPasswordReset(page, {
    status: TOO_MANY_REQUESTS,
    body: { detail: TOO_MANY_REQUESTS_MESSAGE },
  });
  await page.goto("/forgot-password");
  await emailInput(page).fill(NEW_USER.email);

  await sendEmailButton(page).click();

  await expect(emailInput(page)).toHaveAccessibleDescription(TOO_MANY_REQUESTS_MESSAGE);
  await expect(emailInput(page)).toBeFocused();
});

test("a server error shows a generic message under the email", async ({ page }) => {
  await mockPasswordReset(page, { status: SERVER_ERROR });
  await page.goto("/forgot-password");
  await emailInput(page).fill(NEW_USER.email);

  await sendEmailButton(page).click();

  await expect(emailInput(page)).toHaveAccessibleDescription(PASSWORD_RESET_FAILED);
});
