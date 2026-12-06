import { describe, expect, it } from "vitest";

import { isNotLoggedInClose, isNotLoggedInStatus } from "./sessionStatus";

describe("isNotLoggedInStatus", () => {
  it.each([401, 403])("counts %i as a session that is not logged in", (status) => {
    expect(isNotLoggedInStatus(status)).toBe(true);
  });

  it.each([200, 400, 404, 429, 500, 503])("counts %i as another answer", (status) => {
    expect(isNotLoggedInStatus(status)).toBe(false);
  });
});

describe("isNotLoggedInClose", () => {
  it("counts the socket close 4401 as a session that is not logged in", () => {
    expect(isNotLoggedInClose(4401)).toBe(true);
  });

  it.each([1000, 1001, 1006, 1011, 4000, 4403])(
    "counts the socket close %i as another reason",
    (code) => {
      expect(isNotLoggedInClose(code)).toBe(false);
    },
  );
});
