import { expect, type Page, test } from "@playwright/test";

import { boxOf, settledBoxOf } from "./boxes";
import { LOGGED_IN_USER } from "./loginSteps";
import { logIn } from "./session";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";
import {
  dimmedPage,
  editButton,
  openProfileCard,
  profileCard,
  profileMenu,
} from "./workspaceSteps";

const CARD_WIDTH = 500;
const CARD_HEIGHT = 698;
const AVATAR_SIZE = 200;
const GAP_BELOW_PROFILE_MENU = 16;
const OVERHANG_RIGHT_OF_PROFILE_MENU = 15;
const SPOT_BESIDE_THE_CARD = { x: 100, y: 500 };
const LINE_PURPLE = "rgb(173, 176, 217)";
const PURPLE_1 = "rgb(68, 77, 242)";
const PURPLE_2 = "rgb(121, 126, 243)";
const WHITE = "rgb(255, 255, 255)";
const NEW_NAME = "Noah Braun";
const NEW_EMAIL = "noah.braun@beispiel.de";

const editCard = (page: Page) => page.getByRole("dialog", { name: "Dein Profil bearbeiten" });
const nameField = (page: Page) =>
  editCard(page).getByRole("textbox", { name: "Vollständiger Name" });
const emailField = (page: Page) => editCard(page).getByRole("textbox", { name: "E-Mail-Adresse" });
const cancelButton = (page: Page) => editCard(page).getByRole("button", { name: "Abbrechen" });
const saveButton = (page: Page) => editCard(page).getByRole("button", { name: "Speichern" });
const closeButton = (page: Page) => editCard(page).getByRole("button", { name: "Schließen" });

async function openEditCard(page: Page) {
  await openProfileCard(page);
  await editButton(page).click();
  await expect(editCard(page)).toBeVisible();
}

async function expectBackOnProfileCard(page: Page) {
  await expect(editCard(page)).toBeHidden();
  await expect(profileCard(page)).toBeVisible();
  await expect(editButton(page)).toBeFocused();
}

test.beforeEach(async ({ context, baseURL }) => {
  await logIn(context, baseURL);
});

test("Bearbeiten shows the edit card instead of the profile card", async ({ page }) => {
  await openEditCard(page);

  await expect(profileCard(page)).toBeHidden();
  await expect(dimmedPage(page)).toBeVisible();
});

test("the edit card starts with the user's email", async ({ page }) => {
  await openEditCard(page);

  await expect(emailField(page)).toHaveValue(LOGGED_IN_USER.email);
  await expect(emailField(page)).toHaveAttribute("type", "email");
  await expect(emailField(page)).toHaveAttribute("placeholder", "beispielname@email.com");
});

test("the edit card starts with the user's name and avatar", async ({ page }) => {
  await openEditCard(page);

  await expect(nameField(page)).toHaveValue(LOGGED_IN_USER.full_name);
  await expect(nameField(page)).toHaveAttribute("placeholder", "Name eingeben");
  await expect(editCard(page).getByRole("img", { name: "Profilbild" })).toHaveAttribute(
    "src",
    /avatar_2\.png/,
  );
  await expect(cancelButton(page)).toBeVisible();
  await expect(saveButton(page)).toBeVisible();
});

test("the edit card shows the name field and the buttons in their colors", async ({ page }) => {
  await openEditCard(page);
  await nameField(page).blur();

  await expect(nameField(page)).toHaveCSS("border-color", LINE_PURPLE);
  await expect(emailField(page)).toHaveCSS("border-color", LINE_PURPLE);
  await expect(cancelButton(page)).toHaveCSS("border-color", PURPLE_2);
  await expect(cancelButton(page)).toHaveCSS("color", PURPLE_1);
  await expect(saveButton(page)).toHaveCSS("background-color", PURPLE_1);
  await expect(saveButton(page)).toHaveCSS("color", WHITE);
});

test("the edit card puts the focus in the name field", async ({ page }) => {
  await openEditCard(page);

  await expect(nameField(page)).toBeFocused();
});

test("Abbrechen goes back to the profile card", async ({ page }) => {
  await openEditCard(page);

  await cancelButton(page).click();

  await expectBackOnProfileCard(page);
});

test("the close button goes back to the profile card", async ({ page }) => {
  await openEditCard(page);

  await closeButton(page).click();

  await expectBackOnProfileCard(page);
});

test("Escape goes back to the profile card", async ({ page }) => {
  await openEditCard(page);

  await page.keyboard.press("Escape");

  await expectBackOnProfileCard(page);
});

test("clicking beside the edit card goes back to the profile card", async ({ page }) => {
  await openEditCard(page);

  await page.mouse.click(SPOT_BESIDE_THE_CARD.x, SPOT_BESIDE_THE_CARD.y);

  await expect(editCard(page)).toBeHidden();
  await expect(profileCard(page)).toBeVisible();
});

test("a name typed and then cancelled is gone when the edit card opens again", async ({ page }) => {
  await openEditCard(page);
  await nameField(page).fill(NEW_NAME);

  await cancelButton(page).click();
  await editButton(page).click();

  await expect(nameField(page)).toHaveValue(LOGGED_IN_USER.full_name);
});

test("an email typed and then cancelled is gone when the edit card opens again", async ({
  page,
}) => {
  await openEditCard(page);
  await emailField(page).fill(NEW_EMAIL);

  await cancelButton(page).click();
  await editButton(page).click();

  await expect(emailField(page)).toHaveValue(LOGGED_IN_USER.email);
});

test("the edit card matches the design below the profile menu at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openEditCard(page);

  const menu = await boxOf(profileMenu(page));
  const box = await settledBoxOf(editCard(page));
  expect(box.width).toBeCloseTo(CARD_WIDTH, 0);
  expect(box.height).toBeCloseTo(CARD_HEIGHT, 0);
  expect(box.y).toBeCloseTo(menu.y + menu.height + GAP_BELOW_PROFILE_MENU, 0);
  expect(box.x + box.width).toBeCloseTo(menu.x + menu.width + OVERHANG_RIGHT_OF_PROFILE_MENU, 0);
  const avatar = await boxOf(editCard(page).getByRole("img", { name: "Profilbild" }));
  expect(avatar.x + avatar.width / 2).toBeCloseTo(box.x + box.width / 2, 0);
  expect(avatar.width).toBeGreaterThanOrEqual(AVATAR_SIZE);
});

test("the open edit card fits on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await openEditCard(page);

  const box = await settledBoxOf(editCard(page));
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(PHONE.width);
  await expectNoHorizontalScroll(page);
});
