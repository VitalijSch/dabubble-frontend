import { expect, type Locator, type Page, type Request } from "@playwright/test";

import { boxOf, positionInside } from "./boxes";

export type MockedAnswer = { status: number; body?: unknown; holdUntil?: Promise<void> };

export const ACCOUNT_CREATED = 201;
export const NO_CONTENT = 204;
export const BAD_REQUEST = 400;
export const TOO_MANY_REQUESTS = 429;

export const NEW_USER = {
  full_name: "Frederik Beck",
  email: "frederik@beispiel.de",
  password: "geheim123",
};

export const EMAIL_TAKEN = "Diese E-Mail-Adresse wird bereits verwendet.";
export const PASSWORD_TOO_SHORT =
  "Dieses Passwort ist zu kurz. Es muss mindestens 8 Zeichen enthalten.";

export const ONE_PIXEL_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

export function heldAnswer() {
  const { promise, resolve } = Promise.withResolvers<void>();
  return { released: promise, release: () => resolve() };
}

export function mockSignUpCheck(page: Page, answer: MockedAnswer) {
  return answerLikeDjango(
    page,
    "/api/v1/auth/sign-up/check/",
    (request): unknown => request.postDataJSON(),
    answer,
  );
}

export function mockSignUp(page: Page, answer: MockedAnswer) {
  return answerLikeDjango(
    page,
    "/api/v1/auth/sign-up/",
    (request) => request.postData() ?? "",
    answer,
  );
}

export function mockVerifyEmail(page: Page, answer: MockedAnswer) {
  return answerLikeDjango(
    page,
    "/api/v1/auth/verify-email/",
    (request): unknown => request.postDataJSON(),
    answer,
  );
}

export async function answerLikeDjango<Recorded>(
  page: Page,
  path: string,
  record: (request: Request) => Recorded,
  { status, body, holdUntil }: MockedAnswer,
) {
  const requests: Recorded[] = [];
  await page.route(`**${path}`, async (route) => {
    const headers = corsHeadersFor(route.request());
    if (route.request().method() === "OPTIONS")
      return route.fulfill({ status: NO_CONTENT, headers });
    requests.push(record(route.request()));
    await holdUntil;
    return body === undefined
      ? route.fulfill({ status, headers })
      : route.fulfill({ status, headers, json: body });
  });
  return requests;
}

export function corsHeadersFor(request: Request) {
  return {
    "Access-Control-Allow-Origin": request.headers()["origin"] ?? "*",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Headers": "content-type, x-csrftoken",
    "Access-Control-Allow-Methods": "POST, PATCH, DELETE, OPTIONS",
  };
}

export const nextStepButton = (page: Page) => page.getByRole("button", { name: "Weiter" });
export const nameInput = (page: Page) =>
  page.getByLabel("Name und Nachname").filter({ visible: true });
export const emailInput = (page: Page) =>
  page.getByLabel("E-Mail-Adresse").filter({ visible: true });
export const passwordInput = (page: Page) =>
  page.getByLabel("Passwort", { exact: true }).filter({ visible: true });
export const privacyCheckbox = (page: Page) =>
  page.getByRole("checkbox", { name: "Ich stimme der Datenschutzerklärung zu." });
export const privacyBox = (page: Page) => page.getByTestId("privacy-box");
export const uploadInput = (page: Page) => page.getByLabel("Eigenes Bild hochladen");
export const avatarPicture = (page: Page, number: number) =>
  page.getByRole("img", { name: `Avatar ${number}` });
export const accountCreatedNotice = (page: Page) =>
  page.getByRole("status").filter({ hasText: "Prüfe dein Postfach!" });

export async function fillSignUp(page: Page, name = NEW_USER.full_name) {
  await nameInput(page).fill(name);
  await emailInput(page).fill(NEW_USER.email);
  await passwordInput(page).fill(NEW_USER.password);
  await privacyBox(page).click();
}

export async function reachAvatarStep(page: Page, name = NEW_USER.full_name) {
  await mockSignUpCheck(page, { status: NO_CONTENT });
  await page.goto("/sign-up");
  await fillSignUp(page, name);
  await nextStepButton(page).click();
  await expect(page.getByRole("heading", { name: "Wähle deinen Avatar" })).toBeVisible();
}

export async function uploadPicture(page: Page) {
  await uploadInput(page).setInputFiles({
    name: "ich.png",
    mimeType: "image/png",
    buffer: ONE_PIXEL_PNG,
  });
}

export async function expectCardFrameMatchesFigma(page: Page, card: Locator) {
  const frame = await boxOf(card);
  expect(frame.width).toBe(606);
  expect(frame.height).toBeCloseTo(669, 0);
  expect(await positionInside(frame, page.getByRole("link", { name: "Zurück" }))).toEqual({
    x: 32,
    y: 45,
  });
  expect(await positionInside(frame, page.getByRole("heading"))).toMatchObject({ y: 40 });

  const button = await boxOf(nextStepButton(page));
  expect(Math.round(button.x + button.width - frame.x)).toBe(553);
  expect(Math.round(button.y - frame.y)).toBe(580);
  expect(button.height).toBe(49);
  return frame;
}
