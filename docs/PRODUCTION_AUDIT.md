# ADHQ V2 Production Audit

Audit snapshot: 2026-12-21
Scope: GitHub repository, the four active Supabase Edge Functions, public-schema RLS policies, and Supabase security/performance advisors.

## Change safety

- All candidate fixes are on `feat/free-ai-company-upgrade`.
- `main`, GitHub Pages, and deployed Supabase Edge Functions were not modified.
- No database DDL, policy, secret, billing, or Auth setting was changed.
- Live Edge Function source snapshots are versioned in this branch for review. The project-study file is a candidate revision, not a deployed copy.

## Verified findings and candidate fixes

1. **Project-study external links:** model-generated competitor URLs were escaped for HTML but not restricted to HTTPS. The study page now validates URLs with the URL parser and allows HTTPS only before rendering links.
2. **Browser dependency pinning:** Supabase JS CDN references now pin version `2.57.0` instead of floating at major version `@2`.
3. **Malformed markup:** removed a literal backslash-n text sequence between dialogs in `index.html`.
4. **Agent matching:** corrected double-escaped whitespace and word-boundary expressions in the versioned `hq-core-v2` source. These expressions could fail to match roles such as Data & BI, Business Development, CHRO, Legal & Compliance, Product Manager, and Ventures Manager.
5. **Trend dates:** corrected the double-escaped date expression in the versioned workforce function; valid ISO dates can now pass its date check.
6. **Study endpoint resource bounds:** candidate study function now rejects oversized request bodies and caps upstream search/model response bodies before parsing. Existing per-provider timeouts remain.
7. **Voice token request:** candidate voice-token function now has a 10-second upstream timeout and handles the Supabase relationship result as either an object or an array.
8. **Automated checks:** CI now checks standalone JavaScript, inline HTML scripts, local HTML asset references, browser-facing private-key patterns, and Deno types for every versioned Edge Function.

## Supabase security review

- All public business tables returned by the schema inventory have RLS enabled.
- `ai_trend_signals` and `project_studies` have no direct RLS policies. This is deny-by-default, not public access. The current workforce and study flows use server-side Edge Functions with organization checks and service-role access scoped by the authenticated membership.
- Supabase reports 10 exposed `SECURITY DEFINER` wrappers. Their definitions were reviewed: the workflow wrappers check organization-admin status directly or delegate to an append-event function that checks it; the first-organization bootstrap is restricted to an authenticated user when no organization exists. These warnings are not proof of an exploitable bypass. Two workflow functions perform their admin assertion after a guarded update; PostgreSQL rolls the statement back if the assertion raises, but moving the check before the update would be clearer defense-in-depth.
- Supabase reports leaked-password protection disabled. This remains an Auth Dashboard setting and was not changed by this audit.
- Workforce Edge Function has platform JWT verification disabled, but its code requires either a Vault-verified cron secret or a valid Bearer session plus owner/admin membership. This custom authorization path must remain intact.
- Performance advisors report 35 unindexed foreign keys and 7 unused indexes. These are performance observations, not confirmed data-integrity or security failures. Do not drop unused indexes or add all suggested indexes blindly; inspect workload and query plans first.

## Cost boundary

The active AI functions call Google Gemini. The workforce function also invokes Google Search grounding. The voice function requests Gemini Live ephemeral tokens. These cloud calls may consume free quotas or incur charges depending on the Google project, model, region, and billing configuration. Source-code changes cannot prove the Google billing account is on a free-only configuration.

**Do not describe the cloud AI features as guaranteed zero-cost until the Google AI Studio / Cloud billing status and quotas are verified.** A strict zero-charge guarantee requires disabling billable cloud routes or using a genuinely local model. No cloud AI route was disabled in production during this audit.

## Not yet proven by static checks

- Live sign-in and sign-out from a real browser session.
- Cross-organization row isolation with multiple real test accounts.
- End-to-end task delegation, approval state transitions, and rollback behavior.
- Voice WebSocket session establishment and transcript persistence.
- Full study generation against live external providers.
- Real Google billing/quota behavior.

These require a controlled staging test account and explicit cost-safe test configuration. Do not test by issuing production Gemini requests until the billing boundary is confirmed.
