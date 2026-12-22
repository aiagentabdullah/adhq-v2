# ADHQ Security Hardening | Phase 1

## Scope
This phase hardens the static browser delivery without changing Supabase Auth credentials, accounts, database rows, RLS policies, Edge Functions, or billing.

## Changes
- Added a restrictive Content Security Policy using a meta policy because GitHub Pages does not provide repository-controlled response headers.
- Removed inline JavaScript and inline event-handler attributes from the main application page so the policy does not need `unsafe-inline` in `script-src`.
- Kept only the external Supabase JS SDK pinned to the existing exact version and first-party application scripts.
- Added a Permissions Policy that disables camera and geolocation while allowing microphone access for the existing voice-meeting feature.
- Added a strict-origin referrer policy.
- Added an external startup diagnostic script so the page can report script-load and startup failures without inline JavaScript.

## CSP allowances
- Supabase project API and WebSocket host for authenticated application traffic.
- Frankfurter reference-rate API for the currency converter.
- Google Generative Language HTTPS/WebSocket host for the existing voice session.
- Google Fonts styles and font files.
- Inline styles remain allowed because the current UI uses existing style attributes and dynamically rendered style values. Inline scripts are not allowed.

## Platform limitation
GitHub Pages is a static host. A meta CSP cannot set every HTTP response header. In particular, HSTS, frame-ancestors, X-Frame-Options, and other response-only headers must be configured at a host/CDN that supports response headers. The meta policy includes defense-in-depth directives where supported, but does not claim to replace response headers.

## Findings retained for later phases
- Supabase Security Advisor currently reports leaked-password protection disabled. The current connected tools do not expose the Auth dashboard setting to change it. This setting is left untouched rather than changing account configuration blindly.
- MFA is not enabled in the application yet. Existing email/password login remains unchanged. MFA enrollment, login challenge, and opt-in enforcement across RLS and Edge Functions must be delivered together to avoid a UI-only security control.
- `hq-workforce-learning` has platform JWT verification disabled by design because it supports a separate cron-key path. Its handler independently validates either the cron secret through a database RPC or a Bearer user token and owner/admin membership. Keep this design unless the scheduled caller is migrated and tested first.
- `project_studies` and `ai_trend_signals` have RLS enabled with no browser policies and are server-only by current design.

## Verification
The repository quality workflow checks JavaScript syntax, local HTML references, absence of inline scripts in `index.html`, required CSP directives, and the existing project regression checks. Supabase security advisor is re-run after any database/RLS phase.
