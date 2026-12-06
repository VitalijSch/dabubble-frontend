// GENERATED from dabubble-backend/openapi.yaml by `pnpm api:generate`. Do not edit by hand.
export interface paths {
  "/api/v1/auth/csrf/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /** @description Set the `csrftoken` cookie. Call it once before the first `POST` (for example before logging in) and send the cookie's value as `X-CSRFToken`. */
    get: operations["auth_csrf_retrieve"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/auth/google/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * @description Start logging in with Google. The frontend's Google button is a plain link here: the browser is sent to Google, and Google sends it back to `auth/google/callback/`.
     *
     *     Rate limited together with the callback; when the limit is reached, the browser goes back to the frontend with `error=tooManyRequests`.
     */
    get: operations["auth_google_retrieve"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/auth/google/callback/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * @description Where Google sends the browser back to. Checks Google's answer, logs in (`sessionid` cookie) and sends the browser back to the frontend. Not called by the frontend itself.
     *
     *     A Google account is found by its Google ID; otherwise a new one is created when Google verified the email. Google accounts are separate from email accounts, even with the same email: a Google login never links or changes an email account. Every Google login takes the current email, name and profile picture from Google: `avatar` is the address of Google's picture, or `default_avatar` is `avatar_0` when Google has none or it can't be used. Logging in changes the CSRF token, so read the cookie again.
     */
    get: operations["auth_google_callback_retrieve"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/auth/guest-login/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * @description Log in as a guest, without an account, and start a session (`sessionid` cookie).
     *
     *     Every guest gets a temporary account named "Gast" (`is_guest: true`). Calling it again while logged in as a guest keeps the same guest. The session and the guest account end 24 hours after the guest login; logging out ends the session right away.
     *
     *     Needs the `X-CSRFToken` header (see `auth/csrf/`). Logging in changes the CSRF token, so read the cookie again for every request.
     */
    post: operations["auth_guest_login_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/auth/login/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * @description Log in with email and password and start a session (`sessionid` cookie).
     *
     *     Needs the `X-CSRFToken` header (see `auth/csrf/`). Logging in changes the CSRF token, so read the cookie again for every request.
     */
    post: operations["auth_login_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/auth/logout/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /** @description End the session. Succeeds even when nobody is logged in. */
    post: operations["auth_logout_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/auth/password-reset/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * @description Ask for an email with a link to set a new password.
     *
     *     The answer is the same whether or not an account exists, so nobody can find out who has one. Show a neutral message like "If an account exists for this email, we sent a link."
     *
     *     What arrives depends on the account: a reset link to `{FRONTEND_URL}/reset-password?uid=…&token=…` (valid for 60 minutes, works once); the verification email again if the email is not verified yet; a "sign in with Google" hint for Google accounts without a password; nothing for unknown, guest or deactivated accounts.
     *
     *     Needs the `X-CSRFToken` header (see `auth/csrf/`).
     */
    post: operations["auth_password_reset_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/auth/password-reset/check/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * @description Check the `uid` and `token` from the reset link without using it up.
     *
     *     Call it when the reset page opens, so the user sees "link expired" before typing a new password.
     */
    post: operations["auth_password_reset_check_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/auth/password-reset/confirm/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * @description Set a new password with the `uid` and `token` from the reset link.
     *
     *     The link works once. Every session of the user ends, this browser is not logged in, and the user gets an email that the password changed. Send the user to the login page afterwards.
     *
     *     Needs the `X-CSRFToken` header (see `auth/csrf/`).
     */
    post: operations["auth_password_reset_confirm_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/auth/sign-up/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /** @description Create an account. The user must verify their email before they can log in. */
    post: operations["auth_sign_up_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/auth/sign-up/check/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * @description Check the first sign-up step (name, email, password, privacy policy) without saving.
     *
     *     The frontend calls this on "Weiter", before the avatar step, so the user sees problems like
     *     "email already in use" right away. `sign-up` checks everything again: this is only a preview.
     */
    post: operations["auth_sign_up_check_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/auth/verify-email/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /** @description Verify the email address with the `uid` and `token` from the email link. */
    post: operations["auth_verify_email_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/friends/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /** @description The logged-in user themselves, marked with `is_you`, followed by their friends: everyone who accepted an invitation from them or whose invitation they accepted. Only these users are visible to them. Online friends come first, then offline ones, each group sorted by name. */
    get: operations["friends_list"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/friends/{user_id}/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    /**
     * @description End the friendship with this user. Both stop seeing each other at once, and either can invite the other again later.
     *
     *     Needs the `X-CSRFToken` header (see `auth/csrf/`).
     */
    delete: operations["friends_destroy"];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/friends/invitations/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * @description Invite someone to be friends by the exact email of their account: the login email, or the Google email of a Google account. Both see each other once the invited person accepts.
     *
     *     When that person already invited the logged-in user, their invitation is accepted instead and the answer is `200`. Guests and accounts that are not active can't be invited. Every request counts towards the rate limit, refused ones too.
     *
     *     Needs the `X-CSRFToken` header (see `auth/csrf/`).
     */
    post: operations["friends_invitations_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/friends/invitations/{invitation_id}/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    /**
     * @description Decline an invitation the logged-in user received, or withdraw one they sent. The invitation is deleted, so either person can invite again later.
     *
     *     Needs the `X-CSRFToken` header (see `auth/csrf/`).
     */
    delete: operations["friends_invitations_destroy"];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/friends/invitations/{invitation_id}/accept/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * @description Accept an invitation the logged-in user received. Both see each other from now on.
     *
     *     Needs the `X-CSRFToken` header (see `auth/csrf/`).
     */
    post: operations["friends_invitations_accept_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/friends/invitations/received/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /** @description Invitations other people sent to the logged-in user that wait for an answer, newest first. `person` is the one who sent it. */
    get: operations["friends_invitations_received_list"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/friends/invitations/sent/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /** @description Invitations the logged-in user sent that wait for an answer, newest first. `person` is the invited person. */
    get: operations["friends_invitations_sent_list"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/me/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /** @description The currently logged-in user. */
    get: operations["me_retrieve"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    /**
     * @description Change the logged-in user's name and avatar. Send only the fields that change.
     *
     *     Upload an avatar as `multipart/form-data`; everything else may also be JSON. A replaced uploaded avatar is deleted. The email changes through `me/email/`.
     *
     *     Needs the `X-CSRFToken` header (see `auth/csrf/`).
     */
    patch: operations["me_partial_update"];
    trace?: never;
  };
  "/api/v1/me/email/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * @description Ask to change the login email. The current password proves who asks.
     *
     *     Nothing changes yet: the new address gets a link to `{FRONTEND_URL}/confirm-email-change?uid=…&token=…` (valid for 24 hours, works once), and `pending_email` in `me/` shows the address until the link is used. Asking again replaces the waiting address and makes the older link unusable. Until then the user logs in with the current email.
     *
     *     Needs the `X-CSRFToken` header (see `auth/csrf/`).
     */
    post: operations["me_email_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/me/email/confirm/": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * @description Change the login email with the `uid` and `token` from the link sent to the new address. Works without a login, so the link can be opened on any device.
     *
     *     From now on the user logs in with the new email; open sessions stay logged in. The old address gets an email that the email changed.
     */
    post: operations["me_email_confirm_create"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
}
export type webhooks = Record<string, never>;
export interface components {
  schemas: {
    /** @enum {unknown} */
    BlankEnum: "";
    /**
     * @description * `avatar_0` - Avatar 0
     *     * `avatar_1` - Avatar 1
     *     * `avatar_2` - Avatar 2
     *     * `avatar_3` - Avatar 3
     *     * `avatar_4` - Avatar 4
     *     * `avatar_5` - Avatar 5
     *     * `avatar_6` - Avatar 6
     * @enum {string}
     */
    DefaultAvatarEnum:
      "avatar_0" | "avatar_1" | "avatar_2" | "avatar_3" | "avatar_4" | "avatar_5" | "avatar_6";
    EmailChangeConfirmError:
      | components["schemas"]["EmailChangeConfirmValidationError"]
      | components["schemas"]["ErrorDetail"];
    EmailChangeConfirmRequest: {
      uid: string;
      token: string;
    };
    /** @description Field errors: one or more German messages per invalid field (EmailChangeConfirm). */
    EmailChangeConfirmValidationError: {
      uid?: string[];
      token?: string[];
      non_field_errors?: string[];
    };
    /** @description The new login email and the current password, which proves who asks. */
    EmailChangeRequest: {
      /** Format: email */
      email: string;
      password: string;
    };
    /** @description Field errors: one or more German messages per invalid field (EmailChange). */
    EmailChangeValidationError: {
      email?: string[];
      password?: string[];
      non_field_errors?: string[];
    };
    /** @description A single error message, e.g. "not logged in" or "too many requests". */
    ErrorDetail: {
      detail: string;
    };
    /** @description A person in the logged-in user's friends list: the user themselves or a friend. */
    Friend: {
      readonly id: number;
      readonly full_name: string;
      /**
       * Format: uri
       * @description Address of the profile picture: the uploaded avatar, or the Google profile picture for accounts linked to Google. `null` when a `default_avatar` is shown instead.
       */
      readonly avatar: string | null;
      readonly default_avatar:
        components["schemas"]["DefaultAvatarEnum"] | components["schemas"]["BlankEnum"];
      /** @description Whether the person has DABubble open right now, in at least one browser tab. */
      readonly is_online: boolean;
      /** @description Whether this entry is the logged-in user themselves. */
      readonly is_you: boolean;
    };
    /** @description The email of the person to invite: their login email or their Google email. */
    InvitationRequestRequest: {
      /** Format: email */
      email: string;
    };
    /** @description Field errors: one or more German messages per invalid field (InvitationRequest). */
    InvitationRequestValidationError: {
      email?: string[];
      non_field_errors?: string[];
    };
    LoginError:
      components["schemas"]["LoginValidationError"] | components["schemas"]["ErrorDetail"];
    LoginRequest: {
      /** Format: email */
      email: string;
      password: string;
    };
    /** @description Field errors: one or more German messages per invalid field (Login). */
    LoginValidationError: {
      email?: string[];
      password?: string[];
      non_field_errors?: string[];
    };
    PaginatedFriendList: {
      /** @example 123 */
      count: number;
      /**
       * Format: uri
       * @example http://api.example.org/accounts/?page=4
       */
      next?: string | null;
      /**
       * Format: uri
       * @example http://api.example.org/accounts/?page=2
       */
      previous?: string | null;
      results: components["schemas"]["Friend"][];
    };
    PaginatedReceivedInvitationList: {
      /** @example 123 */
      count: number;
      /**
       * Format: uri
       * @example http://api.example.org/accounts/?page=4
       */
      next?: string | null;
      /**
       * Format: uri
       * @example http://api.example.org/accounts/?page=2
       */
      previous?: string | null;
      results: components["schemas"]["ReceivedInvitation"][];
    };
    PaginatedSentInvitationList: {
      /** @example 123 */
      count: number;
      /**
       * Format: uri
       * @example http://api.example.org/accounts/?page=4
       */
      next?: string | null;
      /**
       * Format: uri
       * @example http://api.example.org/accounts/?page=2
       */
      previous?: string | null;
      results: components["schemas"]["SentInvitation"][];
    };
    PasswordResetError:
      components["schemas"]["PasswordResetValidationError"] | components["schemas"]["ErrorDetail"];
    PasswordResetLinkError:
      | components["schemas"]["PasswordResetLinkValidationError"]
      | components["schemas"]["ErrorDetail"];
    PasswordResetLinkRequest: {
      uid: string;
      token: string;
    };
    /** @description Field errors: one or more German messages per invalid field (PasswordResetLink). */
    PasswordResetLinkValidationError: {
      uid?: string[];
      token?: string[];
      non_field_errors?: string[];
    };
    PasswordResetRequest: {
      uid: string;
      token: string;
      new_password: string;
    };
    PasswordResetRequestRequest: {
      /** Format: email */
      email: string;
    };
    /** @description Field errors: one or more German messages per invalid field (PasswordResetRequest). */
    PasswordResetRequestValidationError: {
      email?: string[];
      non_field_errors?: string[];
    };
    /** @description Field errors: one or more German messages per invalid field (PasswordReset). */
    PasswordResetValidationError: {
      uid?: string[];
      token?: string[];
      new_password?: string[];
      non_field_errors?: string[];
    };
    /** @description Profile changes. Send only what changes. Send `avatar` (an image file, as multipart) or `default_avatar`, not both. The email changes through `me/email/`. */
    PatchedProfileChangeRequest: {
      full_name?: string;
      /** Format: binary */
      avatar?: Blob;
      default_avatar?: components["schemas"]["DefaultAvatarEnum"];
    };
    /** @description Field errors: one or more German messages per invalid field (ProfileChange). */
    ProfileChangeValidationError: {
      full_name?: string[];
      avatar?: string[];
      default_avatar?: string[];
      non_field_errors?: string[];
    };
    /** @description What other users see of a user: name and avatar. */
    PublicProfile: {
      readonly id: number;
      readonly full_name: string;
      /**
       * Format: uri
       * @description Address of the profile picture: the uploaded avatar, or the Google profile picture for accounts linked to Google. `null` when a `default_avatar` is shown instead.
       */
      readonly avatar: string | null;
      readonly default_avatar:
        components["schemas"]["DefaultAvatarEnum"] | components["schemas"]["BlankEnum"];
    };
    /** @description An invitation the logged-in user received. `person` is the one who sent it. */
    ReceivedInvitation: {
      readonly id: number;
      readonly person: components["schemas"]["PublicProfile"];
      /**
       * Format: date-time
       * @description When the invitee accepted, empty while the invitation is pending.
       */
      readonly accepted_at: string | null;
    };
    /** @description An invitation the logged-in user sent. `person` is the invited person. */
    SentInvitation: {
      readonly id: number;
      readonly person: components["schemas"]["PublicProfile"];
      /**
       * Format: date-time
       * @description When the invitee accepted, empty while the invitation is pending.
       */
      readonly accepted_at: string | null;
    };
    /**
     * @description The first sign-up step: name, email, password and privacy policy. No avatar yet.
     *
     *     Used on its own to check the first step before the user picks an avatar, and as the base of
     *     `SignUpSerializer`, so both steps follow exactly the same rules.
     */
    SignUpDetailsRequest: {
      full_name: string;
      /** Format: email */
      email: string;
      password: string;
      /** @description Must be `true`: the user has read the privacy policy. */
      accept_privacy_policy: boolean;
    };
    /** @description Field errors: one or more German messages per invalid field (SignUpDetails). */
    SignUpDetailsValidationError: {
      full_name?: string[];
      email?: string[];
      password?: string[];
      accept_privacy_policy?: string[];
      non_field_errors?: string[];
    };
    /** @description Sign-up data. Send `avatar` (an image file) or `default_avatar`, not both. */
    SignUpRequest: {
      full_name: string;
      /** Format: email */
      email: string;
      password: string;
      /** @description Must be `true`: the user has read the privacy policy. */
      accept_privacy_policy: boolean;
      /** Format: binary */
      avatar?: Blob;
      default_avatar?: components["schemas"]["DefaultAvatarEnum"];
    };
    /** @description Field errors: one or more German messages per invalid field (SignUp). */
    SignUpValidationError: {
      full_name?: string[];
      email?: string[];
      password?: string[];
      accept_privacy_policy?: string[];
      avatar?: string[];
      default_avatar?: string[];
      non_field_errors?: string[];
    };
    /** @description The logged-in user's own account. */
    User: {
      readonly id: number;
      /**
       * Format: email
       * @description The login email of an account with a password, or the Google email of a Google account. An email account and a Google account can have the same email.
       */
      readonly email: string;
      full_name: string;
      /**
       * Format: uri
       * @description Address of the profile picture: the uploaded avatar, or the Google profile picture for accounts linked to Google. `null` when a `default_avatar` is shown instead.
       */
      readonly avatar: string | null;
      readonly default_avatar:
        components["schemas"]["DefaultAvatarEnum"] | components["schemas"]["BlankEnum"];
      /**
       * Mitglied seit
       * Format: date-time
       */
      readonly date_joined: string;
      /**
       * Guest
       * @description Temporary account from the guest login, deleted after GUEST_ACCOUNT_LIFETIME.
       */
      readonly is_guest: boolean;
      /** @description `false` for guests and for Google accounts. Without a password they cannot confirm a change of their email or password. */
      readonly has_password: boolean;
      /**
       * Format: email
       * @description New login email that waits for the user to open the link we sent to it. Empty when no change is waiting.
       */
      readonly pending_email: string;
    };
    VerifyEmailError:
      components["schemas"]["VerifyEmailValidationError"] | components["schemas"]["ErrorDetail"];
    VerifyEmailRequest: {
      uid: string;
      token: string;
    };
    /** @description Field errors: one or more German messages per invalid field (VerifyEmail). */
    VerifyEmailValidationError: {
      uid?: string[];
      token?: string[];
      non_field_errors?: string[];
    };
  };
  responses: never;
  parameters: never;
  requestBodies: never;
  headers: never;
  pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
  auth_csrf_retrieve: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The `csrftoken` cookie is set. */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  auth_google_retrieve: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description To Google's sign-in page, or back to the frontend when rate limited. */
      302: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  auth_google_callback_retrieve: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Back to the frontend: `{FRONTEND_URL}/login/google?result=success` when logged in, otherwise `{FRONTEND_URL}/login/google?error=<reason>` with one of `cancelled`, `emailNotVerified`, `tooManyRequests`, `failed`. */
      302: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  auth_guest_login_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Logged in as a guest. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["User"];
        };
      };
      /** @description The CSRF check failed: the `csrftoken` cookie or the `X-CSRFToken` header is missing or wrong. Fetch a new cookie from `auth/csrf/` and try again. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
      /** @description Too many requests. Try again later. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  auth_login_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["LoginRequest"];
        "application/x-www-form-urlencoded": components["schemas"]["LoginRequest"];
        "multipart/form-data": components["schemas"]["LoginRequest"];
      };
    };
    responses: {
      /** @description Logged in. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["User"];
        };
      };
      /** @description `email`/`password` missing or malformed (field errors), or the login failed (`detail`): wrong email or password, or the email address is not verified yet. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["LoginError"];
        };
      };
      /** @description The CSRF check failed: the `csrftoken` cookie or the `X-CSRFToken` header is missing or wrong. Fetch a new cookie from `auth/csrf/` and try again. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
      /** @description Too many requests. Try again later. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  auth_logout_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Logged out. */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description The CSRF check failed: the `csrftoken` cookie or the `X-CSRFToken` header is missing or wrong. Fetch a new cookie from `auth/csrf/` and try again. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  auth_password_reset_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["PasswordResetRequestRequest"];
        "application/x-www-form-urlencoded": components["schemas"]["PasswordResetRequestRequest"];
        "multipart/form-data": components["schemas"]["PasswordResetRequestRequest"];
      };
    };
    responses: {
      /** @description Accepted; an email is on its way if it applies. */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description The data is invalid. Messages per field, ready to show under the inputs. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PasswordResetRequestValidationError"];
        };
      };
      /** @description The CSRF check failed: the `csrftoken` cookie or the `X-CSRFToken` header is missing or wrong. Fetch a new cookie from `auth/csrf/` and try again. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
      /** @description Too many requests. Try again later. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  auth_password_reset_check_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["PasswordResetLinkRequest"];
        "application/x-www-form-urlencoded": components["schemas"]["PasswordResetLinkRequest"];
        "multipart/form-data": components["schemas"]["PasswordResetLinkRequest"];
      };
    };
    responses: {
      /** @description The link can be used to set a new password. */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description `uid`/`token` missing (field errors) or the link is invalid, expired or already used (`detail`). */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PasswordResetLinkError"];
        };
      };
      /** @description Too many requests. Try again later. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  auth_password_reset_confirm_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["PasswordResetRequest"];
        "application/x-www-form-urlencoded": components["schemas"]["PasswordResetRequest"];
        "multipart/form-data": components["schemas"]["PasswordResetRequest"];
      };
    };
    responses: {
      /** @description The new password is set. */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Fields missing or the new password is too weak (field errors), or the link is invalid, expired or already used (`detail`). */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PasswordResetError"];
        };
      };
      /** @description The CSRF check failed: the `csrftoken` cookie or the `X-CSRFToken` header is missing or wrong. Fetch a new cookie from `auth/csrf/` and try again. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
      /** @description Too many requests. Try again later. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  auth_sign_up_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["SignUpRequest"];
        "application/x-www-form-urlencoded": components["schemas"]["SignUpRequest"];
        "multipart/form-data": components["schemas"]["SignUpRequest"];
      };
    };
    responses: {
      /** @description Account created; a verification email is on its way. */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["User"];
        };
      };
      /** @description The data is invalid. Messages per field, ready to show under the inputs. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["SignUpValidationError"];
        };
      };
      /** @description Too many requests. Try again later. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  auth_sign_up_check_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["SignUpDetailsRequest"];
        "application/x-www-form-urlencoded": components["schemas"]["SignUpDetailsRequest"];
        "multipart/form-data": components["schemas"]["SignUpDetailsRequest"];
      };
    };
    responses: {
      /** @description The details are valid; continue to the avatar step. */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description The data is invalid. Messages per field, ready to show under the inputs. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["SignUpDetailsValidationError"];
        };
      };
      /** @description Too many requests. Try again later. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  auth_verify_email_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["VerifyEmailRequest"];
        "application/x-www-form-urlencoded": components["schemas"]["VerifyEmailRequest"];
        "multipart/form-data": components["schemas"]["VerifyEmailRequest"];
      };
    };
    responses: {
      /** @description Email verified; the account is active. */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description `uid`/`token` missing (field errors) or the link is invalid, expired or already used (`detail`). */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["VerifyEmailError"];
        };
      };
      /** @description Too many requests. Try again later. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  friends_list: {
    parameters: {
      query?: {
        /** @description Eine Seitenzahl in der paginierten Ergebnismenge. */
        page?: number;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PaginatedFriendList"];
        };
      };
      /** @description Not logged in. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  friends_destroy: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        user_id: number;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Unfriended. */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Not logged in, or the CSRF check failed. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
      /** @description No friend with this user ID: a stranger, a waiting invitation, or no such user. The answer is the same so it tells nothing about other users. */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  friends_invitations_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["InvitationRequestRequest"];
        "application/x-www-form-urlencoded": components["schemas"]["InvitationRequestRequest"];
        "multipart/form-data": components["schemas"]["InvitationRequestRequest"];
      };
    };
    responses: {
      /** @description The other person's invitation was accepted. You are friends now. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ReceivedInvitation"];
        };
      };
      /** @description Invitation sent. It waits for the other person to accept. */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["SentInvitation"];
        };
      };
      /** @description The data is invalid. Messages per field, ready to show under the inputs. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["InvitationRequestValidationError"];
        };
      };
      /** @description Not logged in, the CSRF check failed, or the user is a guest. Guests are temporary and can't send invitations. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
      /** @description Too many requests. Try again later. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  friends_invitations_destroy: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        invitation_id: number;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Declined or withdrawn. */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Not logged in, or the CSRF check failed. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
      /** @description No waiting invitation with this ID between the logged-in user and someone else: it never existed, was already answered, or is someone else's. */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  friends_invitations_accept_create: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        invitation_id: number;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Accepted. You are friends now. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ReceivedInvitation"];
        };
      };
      /** @description Not logged in, or the CSRF check failed. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
      /** @description No waiting invitation with this ID was sent to the logged-in user: it never existed, was withdrawn, was already accepted, or is someone else's. */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  friends_invitations_received_list: {
    parameters: {
      query?: {
        /** @description Eine Seitenzahl in der paginierten Ergebnismenge. */
        page?: number;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PaginatedReceivedInvitationList"];
        };
      };
      /** @description Not logged in. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  friends_invitations_sent_list: {
    parameters: {
      query?: {
        /** @description Eine Seitenzahl in der paginierten Ergebnismenge. */
        page?: number;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["PaginatedSentInvitationList"];
        };
      };
      /** @description Not logged in. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  me_retrieve: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["User"];
        };
      };
      /** @description Not logged in. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  me_partial_update: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: {
      content: {
        "application/json": components["schemas"]["PatchedProfileChangeRequest"];
        "application/x-www-form-urlencoded": components["schemas"]["PatchedProfileChangeRequest"];
        "multipart/form-data": components["schemas"]["PatchedProfileChangeRequest"];
      };
    };
    responses: {
      /** @description The changed profile. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["User"];
        };
      };
      /** @description The data is invalid. Messages per field, ready to show under the inputs. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ProfileChangeValidationError"];
        };
      };
      /** @description Not logged in, the CSRF check failed, or the account is a guest or a Google account. Guests and Google accounts can't edit their profile: Google accounts take name and picture from Google on every login. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  me_email_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["EmailChangeRequest"];
        "application/x-www-form-urlencoded": components["schemas"]["EmailChangeRequest"];
        "multipart/form-data": components["schemas"]["EmailChangeRequest"];
      };
    };
    responses: {
      /** @description Accepted; the link is on its way to the new email. */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description The data is invalid. Messages per field, ready to show under the inputs. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["EmailChangeValidationError"];
        };
      };
      /** @description Not logged in, the CSRF check failed, or the account is a guest or a Google account. Guests and Google accounts can't edit their profile: Google accounts take name and picture from Google on every login. */
      403: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
      /** @description Too many requests. Try again later. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
  me_email_confirm_create: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["EmailChangeConfirmRequest"];
        "application/x-www-form-urlencoded": components["schemas"]["EmailChangeConfirmRequest"];
        "multipart/form-data": components["schemas"]["EmailChangeConfirmRequest"];
      };
    };
    responses: {
      /** @description The new email is the login email now. */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description `uid`/`token` missing (field errors), or (`detail`) the link is invalid, expired or already used, or another account took the email meanwhile. */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["EmailChangeConfirmError"];
        };
      };
      /** @description Too many requests. Try again later. */
      429: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorDetail"];
        };
      };
    };
  };
}
