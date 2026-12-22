# Security Policy

## Reporting a vulnerability

Do not open a public issue containing credentials, access tokens, private user data, or exploit details.

Report suspected vulnerabilities privately to the repository owner through GitHub's private vulnerability reporting feature when available, or contact the owner through a trusted private channel.

## Supported deployment

The production site is served from GitHub Pages. Database authentication, row-level security, and Edge Functions are provided by Supabase.

## Security boundaries

- Never commit Supabase service-role keys, Gemini keys, cron secrets, access tokens, or private user data.
- Browser publishable keys are not secrets; access must be controlled with RLS and server-side authorization.
- All production changes should be reviewed through pull requests and automated checks.
- Do not disable RLS or broaden grants as a quick fix.

Security review: changes to production must pass the repository quality workflow before merge. Do not share unredacted logs or authentication artifacts in public discussions.
