import { mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const tailwindTurbopackLoader = require("@tailwindcss/turbopack");

const OLD_COLOR = "#ff0000";
const NEW_COLOR = "#0000ff";
const SECONDS_LATER = 10;

const themeWith = (color) => `@theme { --color-brand: ${color}; }\n@tailwind utilities;\n`;

let folder = "";

afterEach(() => {
  rmSync(folder, { recursive: true, force: true });
});

function projectUsingBrandColor() {
  folder = mkdtempSync(path.join(tmpdir(), "tailwind-loader-"));
  writeFileSync(path.join(folder, "page.html"), '<p class="text-brand">Hallo</p>');
  return path.join(folder, "globals.css");
}

function saveLater(cssFile, color) {
  writeFileSync(cssFile, themeWith(color));
  const later = new Date(Date.now() + SECONDS_LATER * 1000);
  utimesSync(cssFile, later, later);
}

function buildCss(cssFile, source) {
  return new Promise((resolve, reject) => {
    const loaderContext = {
      resourcePath: cssFile,
      resource: cssFile,
      getOptions: () => ({ base: folder, optimize: false }),
      addDependency: () => {},
      addContextDependency: () => {},
      async: () => (error, css) => (error ? reject(error) : resolve(css)),
    };
    tailwindTurbopackLoader.call(loaderContext, source);
  });
}

describe("Tailwind's Turbopack loader", () => {
  it("builds a theme color that is used in the project", async () => {
    const cssFile = projectUsingBrandColor();
    writeFileSync(cssFile, themeWith(OLD_COLOR));

    expect(await buildCss(cssFile, themeWith(OLD_COLOR))).toContain(`--color-brand: ${OLD_COLOR}`);
  });

  it("builds the new theme even when Turbopack first hands it the previous CSS after a save", async () => {
    const cssFile = projectUsingBrandColor();
    writeFileSync(cssFile, themeWith(OLD_COLOR));
    await buildCss(cssFile, themeWith(OLD_COLOR));

    saveLater(cssFile, NEW_COLOR);
    await buildCss(cssFile, themeWith(OLD_COLOR));
    const css = await buildCss(cssFile, themeWith(NEW_COLOR));

    expect(css).toContain(`--color-brand: ${NEW_COLOR}`);
  });
});
