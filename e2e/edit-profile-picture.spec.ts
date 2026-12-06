import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { LOGGED_IN_USER, OK } from "./loginSteps";
import { logIn } from "./session";
import { BAD_REQUEST, ONE_PIXEL_PNG } from "./signUpSteps";
import {
  editCard,
  editCardPicture,
  expectBackOnProfileCard,
  mockPictureChange,
  openEditCard,
  pictureUpload,
  profileCard,
  saveButton,
} from "./workspaceSteps";

const SAVED_PICTURE_URL = "http://localhost:8000/media/avatars/ich.png";
const WITH_UPLOADED_PICTURE = { ...LOGGED_IN_USER, avatar: SAVED_PICTURE_URL };
const WRONG_FORMAT = "Bitte wähle ein Bild im Format JPG, PNG oder WEBP.";

test.beforeEach(async ({ context, baseURL }) => {
  await logIn(context, baseURL);
});

async function pickPicture(page: Page, name = "ich.png") {
  await pictureUpload(page).setInputFiles({ name, mimeType: "image/png", buffer: ONE_PIXEL_PNG });
}

async function serveSavedPicture(page: Page) {
  await page.route(SAVED_PICTURE_URL, (route) =>
    route.fulfill({ contentType: "image/png", body: ONE_PIXEL_PNG }),
  );
}

test("a picked picture shows on the edit card before it is saved", async ({ page }) => {
  await openEditCard(page);

  await pickPicture(page);

  await expect(editCardPicture(page)).toHaveAttribute("src", /^blob:/);
});

test("Speichern sends the picked picture and the profile card shows the saved one", async ({
  page,
}) => {
  await serveSavedPicture(page);
  await openEditCard(page);
  const changes = await mockPictureChange(page, { status: OK, body: WITH_UPLOADED_PICTURE });

  await pickPicture(page);
  await saveButton(page).click();

  await expectBackOnProfileCard(page);
  expect(changes).toHaveLength(1);
  expect(changes[0]).toContain('name="avatar"; filename="ich.png"');
  await expect(profileCard(page).getByRole("img", { name: "Profilbild" })).toHaveAttribute(
    "src",
    SAVED_PICTURE_URL,
  );
});

test("a picture in a format the backend does not take is not picked", async ({ page }) => {
  await openEditCard(page);
  const changes = await mockPictureChange(page, { status: OK, body: WITH_UPLOADED_PICTURE });

  await pickPicture(page, "ich.gif");
  await expect(editCard(page).getByRole("alert")).toHaveText(WRONG_FORMAT);
  await saveButton(page).click();

  await expectBackOnProfileCard(page);
  expect(changes).toEqual([]);
});

test("the backend's message about the picture shows under the picture", async ({ page }) => {
  const tooLarge = "Das Bild ist zu groß (max. 2 MB).";
  await openEditCard(page);
  await mockPictureChange(page, { status: BAD_REQUEST, body: { avatar: [tooLarge] } });

  await pickPicture(page);
  await saveButton(page).click();

  await expect(editCard(page).getByRole("alert")).toHaveText(tooLarge);
  await expect(editCardPicture(page)).toHaveAttribute("src", /^blob:/);
});

test("a picked picture is forgotten when the edit card opens again", async ({ page }) => {
  await openEditCard(page);
  await pickPicture(page);

  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Bearbeiten" }).click();

  await expect(editCardPicture(page)).not.toHaveAttribute("src", /^blob:/);
});
