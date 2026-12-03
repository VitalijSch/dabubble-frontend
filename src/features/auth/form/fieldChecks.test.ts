import { describe, expect, it } from "vitest";

import { checkEmail, EMAIL_INVALID, EMAIL_MISSING } from "./fieldChecks";

describe("checkEmail", () => {
  it("finds nothing wrong with a valid email", () => {
    expect(checkEmail("frederik@beispiel.de")).toBeUndefined();
  });

  it("asks for a missing email", () => {
    expect(checkEmail("")).toBe(EMAIL_MISSING);
  });

  it("returns the format message for an invalid email", () => {
    expect(checkEmail("frederik")).toBe(EMAIL_INVALID);
  });
});
