import type { Page } from "@playwright/test";

import { boxOf } from "./boxes";
import { expect, test } from "./fixtures";
import {
  ACCOUNT_CREATED,
  avatarPicture,
  BAD_REQUEST,
  accountCreatedNotice,
  EMAIL_TAKEN,
  emailInput,
  heldAnswer,
  mockSignUp,
  nameInput,
  NEW_USER,
  passwordInput,
  privacyCheckbox,
  reachAvatarStep,
  uploadInput,
  uploadPicture,
  nextStepButton,
} from "./signUpSteps";
import { DESKTOP } from "./viewports";

const CREATED_USER = {
  id: 1,
  email: NEW_USER.email,
  full_name: NEW_USER.full_name,
  avatar: null,
  default_avatar: "avatar_4",
  date_joined: "2026-11-28T10:00:00Z",
  is_guest: false,
  has_password: true,
  pending_email: "",
};

const NOTICE_STAYS_AT_MOST_MS = 6_000;
const BOTTOM_MARGIN = 50;

async function createAccountWithAvatar4(page: Page) {
  await reachAvatarStep(page);
  await avatarPicture(page, 4).click();
  await nextStepButton(page).click();
}

test("Weiter is disabled while the account is being created", async ({ page }) => {
  const answer = heldAnswer();
  const requests = await mockSignUp(page, {
    status: ACCOUNT_CREATED,
    body: CREATED_USER,
    holdUntil: answer.released,
  });

  await createAccountWithAvatar4(page);

  await expect(nextStepButton(page)).toBeDisabled();
  answer.release();
  await expect(accountCreatedNotice(page)).toBeVisible();
  expect(requests).toHaveLength(1);
});

test("Weiter sends the details with the chosen avatar", async ({ page }) => {
  const requests = await mockSignUp(page, { status: ACCOUNT_CREATED, body: CREATED_USER });

  await createAccountWithAvatar4(page);

  await expect(accountCreatedNotice(page)).toBeVisible();
  for (const [name, sent] of [
    ["full_name", NEW_USER.full_name],
    ["email", NEW_USER.email],
    ["password", NEW_USER.password],
    ["accept_privacy_policy", "true"],
    ["default_avatar", "avatar_4"],
  ])
    expect(requests[0]).toMatch(new RegExp(`name="${name}"\\r\\n\\r\\n${sent}\\r\\n`));
});

test("the account-created notice says to check the inbox and the card can't be used", async ({
  page,
}) => {
  await mockSignUp(page, { status: ACCOUNT_CREATED, body: CREATED_USER });

  await createAccountWithAvatar4(page);

  await expect(accountCreatedNotice(page)).toContainText(NEW_USER.email);
  await expect(accountCreatedNotice(page)).toContainText("Bestätige darin deine Adresse");
  const main = page.getByRole("main");
  await expect(main.getByText("Wähle deinen Avatar", { exact: true })).toBeVisible();
  await expect(main.locator("[inert]")).toContainText("Wähle deinen Avatar");
  await expect(page).toHaveURL(/\/sign-up\/avatar$/);
});

test("the account-created notice slides in from the right edge to between card and edge", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await mockSignUp(page, { status: ACCOUNT_CREATED, body: CREATED_USER });

  await createAccountWithAvatar4(page);

  const box = accountCreatedNotice(page);
  const slideFrom = await box.evaluate((element) => {
    const slideIn = element.getAnimations()[0]?.effect;
    if (!(slideIn instanceof KeyframeEffect)) throw new Error("the box does not slide in");
    return slideIn.getKeyframes()[0]?.transform;
  });
  const card = await boxOf(page.getByRole("main").getByRole("region"));
  await expect
    .poll(() =>
      box.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return {
          centre: Math.round(rect.left + rect.width / 2),
          bottom: Math.round(innerHeight - rect.bottom),
        };
      }),
    )
    .toEqual({
      centre: Math.round((card.x + card.width + DESKTOP.width) / 2),
      bottom: BOTTOM_MARGIN,
    });
  const { x } = await boxOf(box);
  expect(slideFrom).toBe(`translateX(${DESKTOP.width - x}px)`);
});

test("after the notice the login page opens without it", async ({ page }) => {
  await mockSignUp(page, { status: ACCOUNT_CREATED, body: CREATED_USER });

  await createAccountWithAvatar4(page);

  await expect(page).toHaveURL(/\/login$/, { timeout: NOTICE_STAYS_AT_MOST_MS });
  await expect(accountCreatedNotice(page)).toHaveCount(0);
});

test("an uploaded picture is sent as the avatar file", async ({ page }) => {
  const requests = await mockSignUp(page, {
    status: ACCOUNT_CREATED,
    body: { ...CREATED_USER, default_avatar: "" },
  });
  await reachAvatarStep(page);
  await uploadPicture(page);

  await nextStepButton(page).click();

  await expect(accountCreatedNotice(page)).toBeVisible();
  expect(requests[0]).toContain('name="avatar"; filename="ich.png"');
  expect(requests[0]).not.toContain('name="default_avatar"');
});

test("a refused avatar shows its message under the preview", async ({ page }) => {
  await mockSignUp(page, {
    status: BAD_REQUEST,
    body: { avatar: ["Die hochgeladene Datei ist kein Bild."] },
  });
  await reachAvatarStep(page);
  await uploadPicture(page);

  await nextStepButton(page).click();

  await expect(uploadInput(page)).toHaveAccessibleDescription(
    /Die hochgeladene Datei ist kein Bild\./,
  );
  await expect(nextStepButton(page)).toBeEnabled();
});

test("an email taken meanwhile shows the backend's message above Weiter", async ({ page }) => {
  await mockSignUp(page, { status: BAD_REQUEST, body: { email: [EMAIL_TAKEN] } });
  await reachAvatarStep(page);
  await avatarPicture(page, 1).click();

  await nextStepButton(page).click();

  await expect(page.getByRole("main").getByRole("alert")).toHaveText(EMAIL_TAKEN);
  await expect(page).toHaveURL(/\/sign-up\/avatar$/);
});

for (const [way, goToSignUp] of [
  ["the back button", (page: Page) => page.goBack()],
  [
    "Konto erstellen on the login page",
    (page: Page) => page.getByRole("link", { name: "Konto erstellen" }).click(),
  ],
] as const) {
  test(`after the account is created, ${way} leads to an empty sign-up card`, async ({ page }) => {
    await mockSignUp(page, { status: ACCOUNT_CREATED, body: CREATED_USER });
    await createAccountWithAvatar4(page);
    await expect(page).toHaveURL(/\/login$/, { timeout: NOTICE_STAYS_AT_MOST_MS });

    await goToSignUp(page);

    await expect(page).toHaveURL(/\/sign-up$/);
    await expect(nameInput(page)).toHaveValue("");
    await expect(emailInput(page)).toHaveValue("");
    await expect(passwordInput(page)).toHaveValue("");
    await expect(privacyCheckbox(page)).not.toBeChecked();
  });
}
