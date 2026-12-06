import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { DESKTOP, TALL_PHONE } from "./viewports";

const INTRO_PLAYS_AT_MOST_MS = 5_000;
const NAME_HAS_SLID_OUT_MS = 1_600;
const FRAME_STEP_MS = 50;
const MID_FLIGHT_MS = 2_650;
const LAST_FRAME_BEFORE_THE_HEADER_SHOWS_MS = 3_049;
const AFTER_THE_INTRO_MS = 3_100;
const SUB_PIXEL = 0.5;
const INSTANTLY_MS = 100;

async function freezeAnimationsAt(page: Page, time: number) {
  await page.evaluate((frozenAt) => {
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = frozenAt;
    }
  }, time);
}

test("the login page starts with the intro, which then fades out", async ({ page }) => {
  await page.goto("/login");
  const intro = page.getByTestId("intro");

  await expect(intro).toBeVisible();
  await expect(intro).toBeHidden({ timeout: INTRO_PLAYS_AT_MOST_MS });
});

test("the name is never visible over or left of the logo while it slides out", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/login");

  for (let time = 0; time <= NAME_HAS_SLID_OUT_MS; time += FRAME_STEP_MS) {
    await freezeAnimationsAt(page, time);
    const frame = await page.evaluate(() => {
      const [name, logo] = document.querySelectorAll('[data-testid="intro"] svg');
      const strip = name?.parentElement;
      if (!name || !logo || !strip) throw new Error("the intro misses its name or its logo");
      const stripBox = strip.getBoundingClientRect();
      const leftClipInPixels = () => {
        const leftClip = /inset\(\S+ \S+ \S+ ([\d.]+)(%|px)\)/.exec(
          getComputedStyle(strip).clipPath,
        );
        if (!leftClip) return 0;
        const amount = Number(leftClip[1]);
        return leftClip[2] === "%" ? (amount / 100) * stripBox.width : amount;
      };
      return {
        visibleLeft: stripBox.left + leftClipInPixels(),
        nameRight: name.getBoundingClientRect().right,
        logoRight: logo.getBoundingClientRect().right,
      };
    });

    const nameIsShowing = frame.nameRight > frame.visibleLeft;
    if (nameIsShowing) {
      expect(
        frame.visibleLeft,
        `at ${time}ms the name shows left of the logo's right edge`,
      ).toBeGreaterThanOrEqual(frame.logoRight - SUB_PIXEL);
    }
  }
});

for (const viewport of [DESKTOP, TALL_PHONE]) {
  test(`at ${viewport.width}px the logo lands exactly on the header logo`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/login");
    const flightIsReady = page.locator('[data-intro][data-flight="ready"]');
    await expect(flightIsReady).toBeAttached();

    const frameAt = async (time: number) => {
      await freezeAnimationsAt(page, time);
      return page.evaluate(() => {
        const box = (el: Element) => {
          const { x, y, width, height } = el.getBoundingClientRect();
          return { x, y, width, height, centerY: y + height / 2 };
        };
        const intro = document.querySelector("[data-intro]");
        const [introName, introLogo] = document.querySelectorAll("[data-intro] svg");
        const header = document.querySelector("[data-intro-target]");
        const headerLogo = header?.querySelector('[data-brand="logo"]');
        const headerName = header?.querySelector('[data-brand="name"]');
        if (!intro || !introName || !introLogo || !header || !headerLogo || !headerName) {
          throw new Error("the intro or the header misses its logo or its name");
        }
        return {
          introLogo: box(introLogo),
          introName: box(introName),
          nameColor: getComputedStyle(introName).color,
          headerLogo: box(headerLogo),
          headerName: box(headerName),
          headerVisible: getComputedStyle(header).visibility === "visible",
          introVisible: getComputedStyle(intro).visibility === "visible",
        };
      });
    };

    const flying = await frameAt(MID_FLIGHT_MS);
    expect(flying.headerVisible, "header logo is hidden during the flight").toBe(false);
    expect(flying.introLogo.width).toBeGreaterThan(flying.headerLogo.width);

    const landed = await frameAt(LAST_FRAME_BEFORE_THE_HEADER_SHOWS_MS);
    for (const part of ["Logo", "Name"] as const) {
      const intro = landed[`intro${part}`];
      const header = landed[`header${part}`];
      expect(intro.x, `${part} x`).toBeCloseTo(header.x, 0);
      expect(intro.width, `${part} width`).toBeCloseTo(header.width, 0);
      expect(intro.centerY, `${part} centre`).toBeCloseTo(header.centerY, 0);
    }
    expect(landed.nameColor).toBe("rgb(0, 0, 0)");

    const after = await frameAt(AFTER_THE_INTRO_MS);
    expect(after.introVisible).toBe(false);
    expect(after.headerVisible).toBe(true);
  });
}

test.describe("plays once per tab", () => {
  const finishIntro = async (page: Page) => {
    await expect(page.getByTestId("intro")).toBeHidden({ timeout: INTRO_PLAYS_AT_MOST_MS });
    await expect(page.locator("html")).toHaveAttribute("data-intro-played", "");
  };

  test("not again after a reload", async ({ page }) => {
    await page.goto("/login");
    await finishIntro(page);

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-intro-played", "");
    await expect(page.getByTestId("intro")).toBeHidden({ timeout: INSTANTLY_MS });
    await expect(page.getByRole("img", { name: "DABubble" })).toBeVisible({
      timeout: INSTANTLY_MS,
    });
  });

  test("not again when coming back to the login page", async ({ page }) => {
    await page.goto("/login");
    await finishIntro(page);

    await page.getByRole("link", { name: "Konto erstellen" }).click();
    await expect(page).toHaveURL(/\/sign-up$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByTestId("intro")).toBeHidden({ timeout: INSTANTLY_MS });
  });

  test("not when the tab starts on another page and then goes to the login page", async ({
    page,
  }) => {
    await page.goto("/forgot-password");

    await page.getByRole("link", { name: "Zurück" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByTestId("intro")).toBeHidden({ timeout: INSTANTLY_MS });
    await expect(page.getByRole("img", { name: "DABubble" })).toBeVisible({
      timeout: INSTANTLY_MS,
    });
  });

  test("not when the tab started on another page and the login page is opened later", async ({
    page,
  }) => {
    await page.goto("/imprint");

    await page.goto("/login");
    await expect(page.getByTestId("intro")).toBeHidden({ timeout: INSTANTLY_MS });
  });

  test("again in a new tab", async ({ page, context }) => {
    await page.goto("/login");
    await finishIntro(page);

    const newTab = await context.newPage();
    await newTab.goto("/login");
    await expect(newTab.getByTestId("intro")).toBeVisible();
  });
});
