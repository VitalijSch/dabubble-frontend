import { describe, expect, it } from "vitest";

import { builtInPictureOf } from "@/features/avatars";
import { EMAIL_INVALID, EMAIL_MISSING } from "@/lib/fieldChecks";

import type { LoggedInUser } from "./loggedInUserRequests";
import {
  asksForPassword,
  changesOf,
  checkTypedProfile,
  CURRENT_PASSWORD_MISSING,
  NAME_MISSING,
  pictureChangeOf,
  type TypedProfile,
} from "./profileChecks";

const FREDERIK: LoggedInUser = {
  fullName: "Frederik Beck",
  email: "frederik@beispiel.de",
  picture: builtInPictureOf("avatar_2"),
  isGuest: false,
  hasPassword: true,
  pendingEmail: "",
};

const UNCHANGED: TypedProfile = { name: FREDERIK.fullName, email: FREDERIK.email, password: "" };
const NEW_EMAIL = "frederik.neu@beispiel.de";
const PASSWORD = "Geheim123!";

describe("asksForPassword", () => {
  it("does not ask while the email is the saved one", () => {
    expect(asksForPassword(FREDERIK, FREDERIK.email)).toBe(false);
  });

  it("does not ask when only spaces were added around the saved email", () => {
    expect(asksForPassword(FREDERIK, ` ${FREDERIK.email} `)).toBe(false);
  });

  it("asks once the email differs from the saved one", () => {
    expect(asksForPassword(FREDERIK, NEW_EMAIL)).toBe(true);
  });
});

describe("checkTypedProfile", () => {
  it("finds nothing wrong with the saved name and email", () => {
    expect(checkTypedProfile(FREDERIK, UNCHANGED)).toEqual({});
  });

  it("finds nothing wrong with a new email and the password", () => {
    expect(
      checkTypedProfile(FREDERIK, { ...UNCHANGED, email: NEW_EMAIL, password: PASSWORD }),
    ).toEqual({});
  });

  it.each(["", "   "])("asks for a name when the name is %j", (name) => {
    expect(checkTypedProfile(FREDERIK, { ...UNCHANGED, name })).toEqual({ name: NAME_MISSING });
  });

  it("asks for a missing email", () => {
    expect(checkTypedProfile(FREDERIK, { ...UNCHANGED, email: "" })).toMatchObject({
      email: EMAIL_MISSING,
    });
  });

  it("rejects an invalid email", () => {
    expect(checkTypedProfile(FREDERIK, { ...UNCHANGED, email: "frederik@" })).toMatchObject({
      email: EMAIL_INVALID,
    });
  });

  it("asks for the current password when the email changed", () => {
    expect(checkTypedProfile(FREDERIK, { ...UNCHANGED, email: NEW_EMAIL })).toEqual({
      password: CURRENT_PASSWORD_MISSING,
    });
  });

  it("finds every problem at once", () => {
    expect(checkTypedProfile(FREDERIK, { name: "", email: NEW_EMAIL, password: "" })).toEqual({
      name: NAME_MISSING,
      password: CURRENT_PASSWORD_MISSING,
    });
  });
});

describe("changesOf", () => {
  it("has nothing to change when name and email are the saved ones", () => {
    expect(changesOf(FREDERIK, UNCHANGED)).toEqual({});
  });

  it("changes the name without the spaces around it", () => {
    expect(changesOf(FREDERIK, { ...UNCHANGED, name: "  Noah Braun " })).toEqual({
      name: "Noah Braun",
    });
  });

  it("does not change a name that only got spaces around it", () => {
    expect(changesOf(FREDERIK, { ...UNCHANGED, name: ` ${FREDERIK.fullName} ` })).toEqual({});
  });

  it("changes the email with the current password", () => {
    expect(
      changesOf(FREDERIK, { ...UNCHANGED, email: ` ${NEW_EMAIL} `, password: PASSWORD }),
    ).toEqual({ email: { address: NEW_EMAIL, password: PASSWORD } });
  });

  it("changes name and email together", () => {
    expect(
      changesOf(FREDERIK, { name: "Noah Braun", email: NEW_EMAIL, password: PASSWORD }),
    ).toEqual({ name: "Noah Braun", email: { address: NEW_EMAIL, password: PASSWORD } });
  });
});

describe("pictureChangeOf", () => {
  it("has no picture to change when nothing was picked", () => {
    expect(pictureChangeOf(FREDERIK, undefined)).toEqual({});
  });

  it("changes the picture to the picked file", () => {
    const photo = new File([new Uint8Array(8)], "ich.png", { type: "image/png" });
    const upload = { kind: "upload", file: photo, previewUrl: "blob:ich" } as const;

    expect(pictureChangeOf(FREDERIK, upload)).toEqual({ picture: upload });
  });

  it("changes the picture to another avatar of the pack", () => {
    const otherAvatar = { kind: "built-in", id: "avatar_5" } as const;

    expect(pictureChangeOf(FREDERIK, otherAvatar)).toEqual({ picture: otherAvatar });
  });

  it("has no picture to change when the avatar the user already has was picked again", () => {
    expect(pictureChangeOf(FREDERIK, { kind: "built-in", id: "avatar_2" })).toEqual({});
  });
});
