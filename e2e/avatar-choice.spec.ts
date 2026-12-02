import { expect, test } from "@playwright/test";

import { positionInside } from "./boxes";
import {
  avatarPicture,
  expectCardFrameMatchesFigma,
  nameInput,
  passwordInput,
  reachAvatarStep,
  nextStepButton,
} from "./signUpSteps";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";

test("the avatar step shows the name entered on the sign-up card", async ({ page }) => {
  await reachAvatarStep(page, "Ada Lovelace");

  await expect(page).toHaveURL(/\/sign-up\/avatar$/);
  await expect(page.getByText("Ada Lovelace", { exact: true })).toBeVisible();
});

test("opening the avatar step directly sends you to the sign-up card", async ({ page }) => {
  await page.goto("/sign-up/avatar");

  await expect(page).toHaveURL(/\/sign-up$/);
  await expect(page.getByRole("heading", { name: "Konto erstellen" })).toBeVisible();
});

test("a reload on the avatar step starts the sign-up again", async ({ page }) => {
  await reachAvatarStep(page);

  await page.reload();

  await expect(page).toHaveURL(/\/sign-up$/);
  await expect(passwordInput(page)).toHaveValue("");
});

test("details changed after going back must be checked again", async ({ page }) => {
  await reachAvatarStep(page);
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Konto erstellen" })).toBeVisible();

  await nameInput(page).fill("Ada Lovelace");
  await page.goForward();

  await expect(page).toHaveURL(/\/sign-up$/);
  await expect(nameInput(page)).toHaveValue("Ada Lovelace");
  await nextStepButton(page).click();
  await expect(page.getByText("Ada Lovelace", { exact: true })).toBeVisible();
});

test("the avatar card shows the empty preview, the six avatars and the way back", async ({
  page,
}) => {
  await reachAvatarStep(page);

  await expect(page).toHaveTitle("Avatar wählen · DABubble");
  await expect(page.getByRole("heading", { name: "Wähle deinen Avatar" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Zurück" })).toHaveAttribute("href", "/sign-up");
  await expect(page.getByRole("img", { name: "Noch kein Avatar gewählt" })).toBeVisible();
  const avatars = page.getByRole("group", { name: "Aus der Liste wählen" }).getByRole("radio");
  await expect(avatars).toHaveCount(6);
  await expect(nextStepButton(page)).toBeDisabled();
});

test("picking an avatar shows it in the preview and enables Weiter", async ({ page }) => {
  await reachAvatarStep(page);

  await avatarPicture(page, 4).click();
  await expect(page.getByRole("radio", { name: "Avatar 4" })).toBeChecked();
  await expect(page.getByRole("img", { name: "Gewählter Avatar" })).toHaveAttribute(
    "src",
    /avatar_4\.png/,
  );
  await expect(page.getByRole("img", { name: "Noch kein Avatar gewählt" })).toHaveCount(0);
  await expect(nextStepButton(page)).toBeEnabled();

  await avatarPicture(page, 2).click();
  await expect(page.getByRole("radio", { name: "Avatar 4" })).not.toBeChecked();
  await expect(page.getByRole("img", { name: "Gewählter Avatar" })).toHaveAttribute(
    "src",
    /avatar_2\.png/,
  );
});

test("the avatars can be picked with the keyboard", async ({ page }) => {
  await reachAvatarStep(page);

  await page.getByRole("radio", { name: "Avatar 1" }).focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");

  await expect(page.getByRole("radio", { name: "Avatar 2" })).toBeChecked();
});

test("the header does not offer to create an account while signing up", async ({ page }) => {
  await reachAvatarStep(page);

  await expect(page.getByRole("heading", { name: "Wähle deinen Avatar" })).toBeVisible();
  await expect(page.getByText("Neu bei DABubble?")).toHaveCount(0);
});

test("the card matches the Figma positions at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await reachAvatarStep(page);

  const card = await expectCardFrameMatchesFigma(
    page,
    page.getByRole("region", { name: "Wähle deinen Avatar" }),
  );

  expect(
    await positionInside(card, page.getByRole("img", { name: "Noch kein Avatar gewählt" })),
  ).toEqual({ x: 219, y: 151 });
  expect(
    await positionInside(card, page.getByRole("radio", { name: "Avatar 1" }).locator("..")),
  ).toEqual({ x: 67, y: 446 });
});

test("the card does not overflow on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await reachAvatarStep(page);

  await expectNoHorizontalScroll(page);
});
