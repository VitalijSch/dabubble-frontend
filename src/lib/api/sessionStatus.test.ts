import { describe, expect, it } from "vitest";

import { isNotLoggedInStatus } from "./sessionStatus";

describe("isNotLoggedInStatus", () => {
  it.each([401, 403])("counts %i as a session that is not logged in", (status) => {
    expect(isNotLoggedInStatus(status)).toBe(true);
  });

  it.each([200, 400, 404, 429, 500, 503])("counts %i as another answer", (status) => {
    expect(isNotLoggedInStatus(status)).toBe(false);
  });
});
