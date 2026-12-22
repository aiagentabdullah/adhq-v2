# Security Phase 2: TOTP MFA

- Preserve the existing email/password sign-in method.
- Add TOTP enrollment from the authenticated Security page using Supabase Auth MFA.
- Add a login challenge for accounts that have a verified TOTP factor.
- Do not force MFA enrollment for existing users. Once enrolled, the user must pass TOTP at login.
- Add restrictive RLS policies that require AAL2 only for users with a verified MFA factor.
- Recovery: Supabase Auth does not issue TOTP recovery codes. Users should enroll a backup factor/device before relying on MFA. Never remove the only verified factor without a recent AAL2 session.
- No email, password, existing account, or existing database row is changed.
- No paid SMS or email provider is introduced. TOTP codes are generated locally by an authenticator app.
