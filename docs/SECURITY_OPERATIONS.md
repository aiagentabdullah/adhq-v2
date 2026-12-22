# Abdullah HQ Security Operations

## Repository visibility

The repository is currently public so the GitHub Pages site can remain available under the current hosting arrangement. Public visibility means anyone can read and fork the source; it does not grant write access to the original repository. Keep secrets and private business data out of the repository.

## Required GitHub account controls

1. Enable two-factor authentication on the GitHub account that owns the repository.
2. Save GitHub recovery codes offline in a secure location.
3. Review account sessions, authorized OAuth Apps, GitHub Apps, fine-grained tokens, and SSH keys. Revoke anything not recognized or no longer used.
4. Review repository collaborators and outside collaborators. Remove anyone who does not need write or admin access.
5. Keep repository administration limited to the owner.

## Protect the main branch

The current connected GitHub integration can create branches and pull requests but cannot manage repository administration settings. Configure this once in GitHub:

1. Open Settings -> Rules -> Rulesets -> New branch ruleset.
2. Name it Protect production main, target the default branch main, and set enforcement to Active.
3. Require a pull request before merging. For a single-maintainer repository, keep required approvals at zero unless a second trusted reviewer is available; do not create a rule that prevents the owner from merging their own changes.
4. Require these status checks: Static JavaScript checks, Gitleaks secret scan, and Supabase Edge Function type check.
5. Require conversation resolution and linear history.
6. Block force pushes and branch deletion. Do not allow bypassing the ruleset, except for a documented emergency recovery process.
7. Save the ruleset and verify that a direct push to main is rejected.

## Repository deletion and recovery

Branch protection prevents accidental branch deletion and force-pushes; it does not prevent a repository owner from deleting the entire repository or a compromised owner account from changing settings. Protect the GitHub account with 2FA, recovery codes, and a minimal collaborator list. Keep a periodic offline copy of the repository and a separate export/backup of Supabase data. Test restoration rather than assuming a backup is usable.

## Supabase state checked during the current audit

- All 20 public tables have RLS enabled.
- No public table without RLS was found.
- No anon grants were found on public tables.
- Security-definer public functions inspected have execution revoked from anon and authenticated and use an empty search path, except the internal RLS helper which uses pg_catalog; its execute grants are also restricted.
- The hq-v2-source storage bucket is private and currently has no object policies, so browser roles do not have direct object access.
- A restrictive MFA policy is installed on all 20 RLS-enabled public tables. It requires AAL2 only for accounts with a verified TOTP factor; users without an enrolled factor keep the current AAL1 path.

## Outstanding item

Supabase Security Advisor still reports leaked-password protection disabled. The connected project tools do not expose the Auth password-security setting. Do not upgrade the project plan or enable a paid service to clear this warning. Enable it manually only if the setting is available on the current plan and does not introduce cost.
