import {
  type BrowserContext,
  expect,
  type Page,
  type Request,
  type Route,
  type WebSocketRoute,
} from "@playwright/test";

import { LOGGED_IN_USER, mockCsrf, mockMe, OK } from "./loginSteps";
import { answerLikeDjango, corsHeadersFor, heldAnswer, type MockedAnswer } from "./signUpSteps";

export const RECONNECTING = "Verbindung wird wiederhergestellt…";
export const NO_CONNECTION = "Keine Verbindung zum Server. Wir versuchen es weiter…";

const SERVER_GOING_AWAY = 1001;
const NOT_LOGGED_IN_CLOSE = 4401;

export const noConnection = (route: Route) => route.abort("internetdisconnected");

export const profileMenu = (page: Page) => page.getByTestId("profile-menu");
export const workspaceMenu = (page: Page) =>
  page.getByRole("navigation", { name: "Workspace-Menü" });
export const workspaceLogo = (page: Page) => workspaceMenu(page).getByTestId("workspace-logo");
export const newMessageButton = (page: Page) =>
  workspaceMenu(page).getByRole("button", { name: "Neue Nachricht" });
export const addChannelButton = (page: Page) =>
  workspaceMenu(page).getByLabel("Channel hinzufügen");
export const addChannelRow = (page: Page) =>
  workspaceMenu(page).getByRole("button").filter({ hasText: "Channel hinzufügen" });
export const channelsToggle = (page: Page) =>
  workspaceMenu(page).getByRole("button", { name: "Channels", exact: true });
export const directMessagesToggle = (page: Page) =>
  workspaceMenu(page).getByRole("button", { name: "Direktnachrichten", exact: true });
export const directMessageList = (page: Page) =>
  workspaceMenu(page).getByRole("list", { name: "Direktnachrichten" });
export const peopleInList = (page: Page) =>
  directMessageList(page)
    .getByRole("button")
    .filter({ has: page.getByRole("img") });
export const channelInList = (page: Page, channel: string) =>
  workspaceMenu(page)
    .getByRole("list", { name: "Channels" })
    .getByRole("button", { name: channel });
export const workspaceMenuTab = (page: Page) =>
  page.getByRole("button", { name: /^Workspace-Menü (schließen|öffnen)$/ });
export const dropdownButton = (page: Page) => page.getByRole("button", { name: "Profilmenü" });
export const dropdown = (page: Page) => page.getByTestId("profile-dropdown");
export const dimmedPage = (page: Page) => page.getByTestId("dimmed-page");
export const profileItem = (page: Page) =>
  page.getByRole("button", { name: "Profil", exact: true });
export const logOutItem = (page: Page) => page.getByRole("button", { name: "Log out" });
export const profileCard = (page: Page) =>
  page.getByRole("dialog", { name: "Profil", exact: true });
export const editButton = (page: Page) =>
  profileCard(page).getByRole("button", { name: "Bearbeiten" });

export const editCard = (page: Page) =>
  page.getByRole("dialog", { name: "Dein Profil bearbeiten" });
export const nameField = (page: Page) =>
  editCard(page).getByRole("textbox", { name: "Vollständiger Name" });
export const emailField = (page: Page) =>
  editCard(page).getByRole("textbox", { name: "E-Mail-Adresse" });
export const passwordField = (page: Page) => editCard(page).getByLabel("Aktuelles Passwort");
export const cancelButton = (page: Page) =>
  editCard(page).getByRole("button", { name: "Abbrechen" });
export const saveButton = (page: Page) => editCard(page).getByRole("button", { name: "Speichern" });
export const pictureUpload = (page: Page) => editCard(page).getByLabel("Eigenes Bild hochladen");
export const editCardPicture = (page: Page) =>
  editCard(page).getByRole("img", { name: "Profilbild" });
export const avatarCircleButton = (page: Page) =>
  editCard(page).getByRole("button", { name: "Avatar aus der Liste wählen" });
export const avatarCircle = (page: Page) =>
  editCard(page).getByRole("group", { name: "Avatare zur Auswahl" });
export const avatarInCircle = (page: Page, number: number) =>
  avatarCircle(page).getByRole("button", { name: `Avatar ${number}`, exact: true });

export const FRIENDS = [
  {
    id: 3,
    full_name: "Sofia Müller",
    avatar: null,
    default_avatar: "avatar_1",
    is_online: true,
    is_you: false,
  },
  {
    id: 4,
    full_name: "Noah Braun",
    avatar: null,
    default_avatar: "avatar_6",
    is_online: true,
    is_you: false,
  },
  {
    id: 5,
    full_name: "Elise Roth",
    avatar: null,
    default_avatar: "avatar_5",
    is_online: false,
    is_you: false,
  },
];

export const YOU_IN_FRIENDS = {
  id: LOGGED_IN_USER.id,
  full_name: LOGGED_IN_USER.full_name,
  avatar: null,
  default_avatar: LOGGED_IN_USER.default_avatar,
  is_online: true,
  is_you: true,
};

export function manyFriends(count: number): typeof FRIENDS {
  return Array.from({ length: count }, (_, index) => ({
    id: 100 + index,
    full_name: `Freund ${index + 1}`,
    avatar: null,
    default_avatar: "avatar_3",
    is_online: true,
    is_you: false,
  }));
}

export function mockFriends(page: Page, friends: typeof FRIENDS) {
  const firstPage = { count: friends.length, next: null, previous: null, results: friends };
  return page.route(isFriendsList, (route) =>
    route.fulfill({ status: OK, headers: corsHeadersFor(route.request()), json: firstPage }),
  );
}

export function mockFriendsFailure(page: Page, status: number) {
  return page.route(isFriendsList, (route) =>
    route.fulfill({ status, headers: corsHeadersFor(route.request()) }),
  );
}

export async function holdFriends(page: Page) {
  const answer = heldAnswer();
  await page.route(isFriendsList, async (route) => {
    await answer.released;
    await route.fallback();
  });
  return answer;
}

export function cutOffFriends(page: Page) {
  return page.route(isFriendsList, noConnection);
}

export function waitForFriendsLoad(page: Page) {
  return page.waitForResponse((response) => isFriendsList(new URL(response.url())));
}

function isFriendsList(url: URL): boolean {
  return url.pathname === "/api/v1/friends/";
}

export async function mockNotifications(page: Page) {
  const firstSocket = Promise.withResolvers<WebSocketRoute>();
  let latestSocket = firstSocket.promise;
  const opening = heldAnswer();
  await page.routeWebSocket(isNotificationsSocket, async (route) => {
    firstSocket.resolve(route);
    latestSocket = Promise.resolve(route);
    await opening.released;
  });
  return {
    open: opening.release,
    async send(event: object) {
      (await latestSocket).send(JSON.stringify(event));
    },
    async dropConnection() {
      await (await latestSocket).close({ code: SERVER_GOING_AWAY });
    },
    async endLogin() {
      await (await latestSocket).close({ code: NOT_LOGGED_IN_CLOSE });
    },
  };
}

export function answerNotificationsQuietly(context: BrowserContext) {
  return context.routeWebSocket(isNotificationsSocket, openWithoutEvents);
}

function openWithoutEvents() {}

function isNotificationsSocket(url: URL): boolean {
  return url.pathname === "/ws/notifications/";
}

export async function mockLogOut(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(page, "/api/v1/auth/logout/", (request) => request.method(), answer);
}

export function mockProfileChange(page: Page, answer: MockedAnswer) {
  return mockPatchOfProfile(page, (request): unknown => request.postDataJSON(), answer);
}

export function mockPictureChange(page: Page, answer: MockedAnswer) {
  return mockPatchOfProfile(page, (request) => request.postData() ?? "", answer);
}

async function mockPatchOfProfile<Recorded>(
  page: Page,
  record: (request: Request) => Recorded,
  { status, body, holdUntil }: MockedAnswer,
) {
  await mockCsrf(page);
  const changes: Recorded[] = [];
  await page.route("**/api/v1/me/", async (route) => {
    const request = route.request();
    if (request.method() !== "PATCH") return route.fallback();
    changes.push(record(request));
    await holdUntil;
    return route.fulfill({ status, headers: corsHeadersFor(request), json: body });
  });
  return changes;
}

export async function mockEmailChange(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(
    page,
    "/api/v1/me/email/",
    (request): unknown => request.postDataJSON(),
    answer,
  );
}

export function mockEmailChangeConfirmation(page: Page, answer: MockedAnswer) {
  return answerLikeDjango(
    page,
    "/api/v1/me/email/confirm/",
    (request): unknown => request.postDataJSON(),
    answer,
  );
}

export async function openAppAs(page: Page, user: typeof LOGGED_IN_USER) {
  await mockMe(page, { status: OK, body: user });
  await page.goto("/");
}

export async function openDropdown(page: Page, user = LOGGED_IN_USER) {
  await openAppAs(page, user);
  await dropdownButton(page).click();
  await expect(dropdown(page)).toBeVisible();
}

export async function openProfileCard(page: Page, user = LOGGED_IN_USER) {
  await openDropdown(page, user);
  await profileItem(page).click();
  await expect(profileCard(page)).toBeVisible();
}

export async function openEditCard(page: Page, user = LOGGED_IN_USER) {
  await openProfileCard(page, user);
  await editButton(page).click();
  await expect(editCard(page)).toBeVisible();
}

export async function expectBackOnProfileCard(page: Page) {
  await expect(editCard(page)).toBeHidden();
  await expect(profileCard(page)).toBeVisible();
  await expect(editButton(page)).toBeFocused();
}
