# Executive HQ prototype

This directory contains the bilingual React dashboard from Figma Make. Make's preview opens this prototype. It uses sample data, and changes to tasks and approvals are held only in the current page session. It does not sign in to or write to Supabase.

From the repository root, use Node.js 22 and pnpm 10:

```sh
pnpm --dir make-dashboard install --frozen-lockfile
pnpm --dir make-dashboard dev
```

To type-check and build the prototype:

```sh
pnpm --dir make-dashboard exec tsc --noEmit
pnpm --dir make-dashboard build
```

The live ADHQ app remains at the repository root (`index.html`, `study.html`, and `world.html`). Follow the root README to run it separately. The prototype does not change its deployment workflow, data, or authentication.
