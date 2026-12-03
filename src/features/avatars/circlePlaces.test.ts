import { describe, expect, it } from "vitest";

import { neighbourIndex, placeOnCircle } from "./circlePlaces";

describe("placeOnCircle", () => {
  it("puts the first avatar at the top of the circle", () => {
    const { x, y } = placeOnCircle(0, 6);

    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(-1);
  });

  it("goes on clockwise in even steps", () => {
    expect(placeOnCircle(1, 6)).toEqual({ x: 0.866, y: -0.5 });
  });

  it("puts the middle avatar of an even count at the bottom", () => {
    const { x, y } = placeOnCircle(3, 6);

    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(1);
  });

  it("rounds the place so the server and the browser draw the same", () => {
    expect(placeOnCircle(1, 7)).toEqual({ x: 0.7818, y: -0.6235 });
  });
});

describe("neighbourIndex", () => {
  it("moves to the next avatar", () => {
    expect(neighbourIndex(2, 1, 6)).toBe(3);
  });

  it("moves from the last avatar back to the first", () => {
    expect(neighbourIndex(5, 1, 6)).toBe(0);
  });

  it("moves from the first avatar back to the last", () => {
    expect(neighbourIndex(0, -1, 6)).toBe(5);
  });
});
