# ADHQ V2 Production Audit

Audit snapshot: 2026-12-21
Scope: GitHub repository, the four active Supabase Edge Functions, public-schema RLS policies, and Supabase security/performance advisors.

## Change safety

- All candidate fixes are on `feat/free-ai-company-upgrade`.
- `main`, GitHub Pages, and deployed Supabase Edge Functions were not modified.
- No database DDL, policy, secret, billing, or Auth setting was changed.
- Live Edge Function source snapshots are versioned in this branch for review. The project-study file is a candidate revision, not a deployed copy.

## Verified findings and candidate fixes

1. **Untrusted external links:** model-generated competitor URLs and workforce trend/report source URLs were escaped for HTML but not restricted to HTTPS. The study page and main app now validate URLs with the URL parser and allow HTTPS only before rendering links.
2. **Browser dependency pinning:** Supabase JS CDN references now pin version `2.57.0` instead of floating at major version `@2`.
3. **Malformed markup:** removed a literal backslash-n text sequence between dialogs in `index.html`.
4. **Agent matching:** corrected double-escaped whitespace and word-boundary expressions in the versioned `hq-core-v2` source. These expressions could fail to match roles such as Data & BI, Business Development, CHRO, Legal & Compliance, Product Manager, and Ventures Manager.
5. **Trend dates:** corrected the double-escaped date expression in the versioned workforce function; valid ISO dates can now pass its date check.
6. **Study endpoint resource bounds:** candidate study function now rejects oversized request bodies and caps upstream search/model response bodies before parsing. Existing per-provider timeouts remain.
7. **Voice token request:** candidate voice-token function now has a 10-second upstream timeout, handles the Supabase relationship result as either an object or an array, and locks the one-use ephemeral token to the server-selected model and approved session configuration. The browser cannot select a different model with that token.
8. **Automated checks:** CI now checks standalone JavaScript, inline HTML scripts, local HTML asset references, browser-facing private-key patterns, and Deno types for every versioned Edge Function.
9. **Workforce trend cost:** candidate workforce code removes Google Search grounding and uses public Google News RSS results as research leads, then calls the text model without a grounding tool. Upstream RSS and model responses are size-limited. Completed daily reports are cached for six hours to avoid repeated model calls.
10. **Voice model cost:** candidate voice code selects `models/gemini-4-live` and the browser now uses the model returned by the server. This is the free-tier-compatible legacy Bidi model documented by Google's official example repository; the live deployment still uses `models/gemini-live-1` until a separately approved deployment.
11. **Workforce scheduled-run failure:** live logs showed the cron path failing to enumerate `organizations` with a permission-denied error. The candidate now calls a new Vault-key-verified `SECURITY DEFINER` RPC to enumerate organization IDs. The migration is versioned in `supabase/migrations` but has not been applied to production.
12. **Research parser resilience:** live logs confirmed DuckDuckGo parsing and Bing RSS often returned no usable results. The candidate DuckDuckGo parser now retains valid HTTPS results even when snippets are absent, and invalid numeric HTML entities no longer throw.
13. **Regression tests:** added four focused RSS parser tests (CDATA/entities, invalid schemes, duplicates/limits, invalid numeric entities). The latest workflow run passes all four tests, Deno type-checking, JavaScript checks, and Gitleaks.

## Supabase security review

- All public business tables returned by the schema inventory have RLS enabled.
- `ai_trend_signals` and `project_studies` have no direct RLS policies. This is deny-by-default, not public access. The current workforce and study flows use server-side Edge Functions with organization checks and service-role access scoped by the authenticated membership.
- Supabase reports 10 exposed `SECURITY DEFINER` wrappers. Their definitions were reviewed: the workflow wrappers check organization-admin status directly or delegate to an append-event function that checks it; the first-organization bootstrap is restricted to an authenticated user when no organization exists. These warnings are not proof of an exploitable bypass. Two workflow functions perform their admin assertion after a guarded update; PostgreSQL rolls the statement back if the assertion raises, but moving the check before the update would be clearer defense-in-depth.
- Supabase reports leaked-password protection disabled. This remains an Auth Dashboard setting and was not changed by this audit.
- Workforce Edge Function has platform JWT verification disabled, but its code requires either a Vault-verified cron secret or a valid Bearer session plus owner/admin membership. This custom authorization path must remain intact.
- Performance advisors report 35 unindexed foreign keys and 7 unused indexes. These are performance observations, not confirmed data-integrity or security failures. Do not drop unused indexes or add all suggested indexes blindly; inspect workload and query plans first.

## Cost boundary

**The deployed production code still has two cost blockers that the branch fixes but has not deployed:**

- The deployed workforce function uses Google Search grounding with a Gemini 3.5 model. Google's developer team states that Google Search grounding is unavailable on the Gemini 3 Free Tier; free-tier requests are rejected, while paid-tier search grounding can be billable. The candidate branch replaces it with public RSS search and ungrounded text generation. See Google's [Gemini API developer forum clarification](https://discuss.ai.google.dev/t/google-search-grounding/191945).
- The deployed voice function requests `models/gemini-live-1`. Google's official Live API examples say this model requires a paid-tier API key for the legacy Bidi API. The candidate branch switches to `models/gemini-4-live`, which the same official repository lists for Free-tier projects on legacy Bidi. See the [official Google Gemini Live API examples](https://github.com/google-gemini/gemini-live-api-examples).

The ungrounded `gemini-3.5-flash-lite` text calls are listed for Free Tier, but eligibility and quotas are project-specific. Google's developer team states that a project with no linked Cloud Billing account stays on Free Tier and quota excess returns 429 rather than automatically charging. We cannot see the user's Google billing configuration from Supabase or GitHub. See [Google's Free Tier clarification](https://discuss.ai.google.dev/t/gemini-free-tier-interactions-v1-quota-applicability/211328).

**Do not describe the cloud AI features as guaranteed zero-cost until the Google AI Studio / Cloud project confirms that no Cloud Billing account is linked and the project is eligible for Free Tier.** If billing is linked, even text model calls may be billed. No production AI route was changed during this audit.

## Live log observations (last 24 hours at audit time)

- Recent UI reads, membership checks, and project-study POST requests returned HTTP 200 in the sampled logs.
- Earlier project-study attempts failed because public search providers returned empty/unparseable results; one Gemini request also returned HTTP 503 due to temporary upstream demand. A later study request completed with HTTP 200.
- Earlier workforce scheduled runs hit the organization enumeration permission error noted above.
- Earlier voice-token attempts recorded invalid token payload fields; the candidate now uses the documented `bidiGenerateContentSetup` field. The deployed version has not been replaced.

## Not yet proven by static checks

- Live sign-in and sign-out from a real browser session.
- Cross-organization row isolation with multiple real test accounts.
- End-to-end task delegation, approval state transitions, and rollback behavior.
- Voice WebSocket session establishment and transcript persistence.
- Full study generation against live external providers.
- Real Google billing/quota behavior.

These require a controlled staging test account and explicit cost-safe test configuration. Do not test by issuing production Gemini requests until the billing boundary is confirmed.
