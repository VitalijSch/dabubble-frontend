import type { Page } from "@playwright/test";

import { settledBoxOf } from "./boxes";
import { expect, test } from "./fixtures";
import { LOGGED_IN_USER, OK } from "./loginSteps";
import { logIn } from "./session";
import { ONE_PIXEL_PNG } from "./signUpSteps";
import { expectNoHorizontalScroll, SMALL_PHONE } from "./viewports";
import {
  avatarCircle,
  avatarCircleButton,
  avatarInCircle,
  dimmedPage,
  editButton,
  editCard,
  editCardPicture,
  expectBackOnProfileCard,
  mockProfileChange,
  openEditCard,
  pictureUpload,
  profileCard,
  saveButton,
} from "./workspaceSteps";

const AVATARS_IN_THE_PACK = 6;
const WITH_AVATAR_4 = { ...LOGGED_IN_USER, default_avatar: "avatar_4" };

test.beforeEach(async ({ context, baseURL }) => {
  await logIn(context, baseURL);
});

async function openAvatarCircle(page: Page) {
  await avatarCircleButton(page).click();
  await expect(avatarCircle(page)).toBeVisible();
}

test("the avatar button opens all avatars of the pack around the picture", async ({ page }) => {
  await openEditCard(page);
  await expect(avatarCircle(page)).toBeHidden();

  await openAvatarCircle(page);

  await expect(avatarCircleButton(page)).toHaveAttribute("aria-expanded", "true");
  await expect(avatarCircle(page).getByRole("button")).toHaveCount(AVATARS_IN_THE_PACK);
  await expect(avatarCircle(page).getByRole("button", { pressed: true })).toHaveAccessibleName(
    "Avatar 2",
  );
  await expect(avatarInCircle(page, 2)).toBeFocused();
});

test("a chosen avatar shows on the edit card and the circle closes", async ({ page }) => {
  await openEditCard(page);
  await openAvatarCircle(page);

  await avatarInCircle(page, 4).click();

  await expect(avatarCircle(page)).toBeHidden();
  await expect(editCardPicture(page)).toHaveAttribute("src", /avatar_4\.png/);
  await expect(avatarCircleButton(page)).toBeFocused();
});

test("Speichern sends the chosen avatar and the profile card shows it", async ({ page }) => {
  await openEditCard(page);
  const changes = await mockProfileChange(page, { status: OK, body: WITH_AVATAR_4 });

  await openAvatarCircle(page);
  await avatarInCircle(page, 4).click();
  await saveButton(page).click();

  await expectBackOnProfileCard(page);
  expect(changes).toEqual([{ default_avatar: "avatar_4" }]);
  await expect(profileCard(page).getByRole("img", { name: "Profilbild" })).toHaveAttribute(
    "src",
    /avatar_4\.png/,
  );
});

test("choosing the avatar the user already has sends nothing", async ({ page }) => {
  await openEditCard(page);
  const changes = await mockProfileChange(page, { status: OK, body: LOGGED_IN_USER });

  await openAvatarCircle(page);
  await avatarInCircle(page, 2).click();
  await saveButton(page).click();

  await expectBackOnProfileCard(page);
  expect(changes).toEqual([]);
});

test("an avatar chosen after an uploaded picture replaces it", async ({ page }) => {
  await openEditCard(page);
  const changes = await mockProfileChange(page, { status: OK, body: WITH_AVATAR_4 });

  await pictureUpload(page).setInputFiles({
    name: "ich.png",
    mimeType: "image/png",
    buffer: ONE_PIXEL_PNG,
  });
  await openAvatarCircle(page);
  await avatarInCircle(page, 4).click();
  await saveButton(page).click();

  await expectBackOnProfileCard(page);
  expect(changes).toEqual([{ default_avatar: "avatar_4" }]);
});

test("Escape closes only the circle and keeps the picture", async ({ page }) => {
  await openEditCard(page);
  await openAvatarCircle(page);

  await page.keyboard.press("Escape");

  await expect(avatarCircle(page)).toBeHidden();
  await expect(editCard(page)).toBeVisible();
  await expect(editCardPicture(page)).toHaveAttribute("src", /avatar_2\.png/);
  await expect(avatarCircleButton(page)).toBeFocused();
});

test("a click beside the circle closes it and keeps the picture", async ({ page }) => {
  await openEditCard(page);
  await openAvatarCircle(page);

  await editCard(page).click({ position: { x: 24, y: 24 } });

  await expect(avatarCircle(page)).toBeHidden();
  await expect(editCard(page)).toBeVisible();
  await expect(editCardPicture(page)).toHaveAttribute("src", /avatar_2\.png/);
});

test("the arrow keys move around the circle and Enter chooses", async ({ page }) => {
  await openEditCard(page);
  await openAvatarCircle(page);

  await page.keyboard.press("ArrowRight");
  await expect(avatarInCircle(page, 3)).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(avatarInCircle(page, 6)).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(avatarCircle(page)).toBeHidden();
  await expect(editCardPicture(page)).toHaveAttribute("src", /avatar_6\.png/);
});

test("the circle is closed when the edit card opens again", async ({ page }) => {
  await openEditCard(page);
  await openAvatarCircle(page);

  await dimmedPage(page).click({ position: { x: 10, y: 10 } });
  await expect(editCard(page)).toBeHidden();
  await expect(avatarCircleButton(page)).toBeHidden();
  await editButton(page).click();

  await expect(avatarCircle(page)).toBeHidden();
  await expect(avatarCircleButton(page)).toHaveAttribute("aria-expanded", "false");
});

test.describe("on a small phone", () => {
  test.use({ viewport: SMALL_PHONE });

  test("the open circle fits on the screen", async ({ page }) => {
    await openEditCard(page);
    await openAvatarCircle(page);

    for (let number = 1; number <= AVATARS_IN_THE_PACK; number++) {
      const avatar = await settledBoxOf(avatarInCircle(page, number));
      expect(avatar.x).toBeGreaterThanOrEqual(0);
      expect(avatar.x + avatar.width).toBeLessThanOrEqual(SMALL_PHONE.width);
    }
    await expectNoHorizontalScroll(page);
  });
});
