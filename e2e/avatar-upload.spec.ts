import { expect, test } from "@playwright/test";

import {
  avatarPicture,
  ONE_PIXEL_PNG,
  reachAvatarStep,
  uploadInput,
  uploadPicture,
  nextStepButton,
} from "./signUpSteps";

const ANY_TEXT = /\S/;
const JUST_OVER_TWO_MEGABYTES = 2 * 1024 * 1024 + 1;

test("the big preview says it can be clicked to upload an own picture", async ({ page }) => {
  await reachAvatarStep(page);

  await expect(uploadInput(page)).toHaveAttribute("type", "file");
  await expect(uploadInput(page)).toHaveAttribute(
    "accept",
    ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp",
  );
  await expect(uploadInput(page)).toHaveAccessibleDescription("JPG, PNG oder WEBP max. 2 MB");

  const filePickerOpens = page.waitForEvent("filechooser");
  await page.getByRole("img", { name: "Noch kein Avatar gewählt" }).click();
  await filePickerOpens;

  await page.getByRole("img", { name: "Noch kein Avatar gewählt" }).hover();
  await expect(page.getByText("Bild hochladen", { exact: true })).toBeVisible();
});

test("uploading a picture shows it in the preview and enables Weiter", async ({ page }) => {
  await reachAvatarStep(page);
  await avatarPicture(page, 3).click();

  await uploadPicture(page);

  await expect(page.getByRole("img", { name: "Hochgeladenes Bild" })).toHaveAttribute(
    "src",
    /^blob:/,
  );
  await expect(page.getByRole("radio", { name: "Avatar 3" })).not.toBeChecked();
  await expect(nextStepButton(page)).toBeEnabled();
});

test("picking an avatar after an upload replaces the uploaded picture", async ({ page }) => {
  await reachAvatarStep(page);
  await uploadPicture(page);

  await avatarPicture(page, 5).click();

  await expect(page.getByRole("img", { name: "Hochgeladenes Bild" })).toHaveCount(0);
  await expect(page.getByRole("img", { name: "Gewählter Avatar" })).toHaveAttribute(
    "src",
    /avatar_5\.png/,
  );
});

test("a wrong file is refused with a message and changes nothing", async ({ page }) => {
  await reachAvatarStep(page);
  const message = page.getByRole("main").getByRole("alert").filter({ hasText: ANY_TEXT });

  await uploadInput(page).setInputFiles({
    name: "anim.gif",
    mimeType: "image/gif",
    buffer: ONE_PIXEL_PNG,
  });
  await expect(message).toHaveText("Bitte wähle ein Bild im Format JPG, PNG oder WEBP.");

  await uploadInput(page).setInputFiles({
    name: "riesig.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.alloc(JUST_OVER_TWO_MEGABYTES),
  });
  await expect(message).toHaveText("Das Bild ist zu groß (max. 2 MB).");
  await expect(page.getByRole("img", { name: "Noch kein Avatar gewählt" })).toBeVisible();
  await expect(nextStepButton(page)).toBeDisabled();

  await avatarPicture(page, 1).click();
  await expect(message).toHaveCount(0);
});
