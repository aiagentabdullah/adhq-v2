# ADHQ UI/UX Design System

This project uses a design-system-first workflow informed by [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (MIT licensed upstream project).

## Product direction

- Product: executive AI company command center for desktop and mobile.
- Visual direction: premium enterprise, calm, precise, data-forward, and restrained.
- Brand character: midnight navy foundations, executive slate surfaces, warm-gold accents, and platinum typography.
- Arabic is the primary interface language; English must remain equally usable.
- Arabic typography: IBM Plex Sans Arabic. Latin typography: Inter.
- Preserve the existing information architecture, Supabase integration, authentication, role access, approvals, voice meetings, project research, and 3D company world.

## Semantic tokens

| Role | Token | Default |
|---|---|---|
| App canvas | `--bg` | `#0B1220` |
| Raised canvas | `--bg-soft` | `#101A2B` |
| Navigation | `--sidebar` | `#081321` |
| Surface | `--surface` | `#131F31` |
| Primary text | `--text` | `#EDF2F8` |
| Secondary text | `--muted` | `#A2AFC1` |
| Primary action | `--accent` | `#D8B56D` |
| Accent hover | `--accent-dark` | `#B9954E` |
| Accent tint | `--accent-soft` | `rgba(216,181,109,.13)` |
| Platinum highlight | `--brand-platinum` | `#C7B27F` |
| Borders | `--line` | `#26364B` |
| Focus | `--focus-ring` | visible warm-gold focus ring |

## Component rules

1. One clear primary action per panel; secondary actions use the ghost or text-button treatment.
2. Cards use consistent radii, borders, spacing, and restrained shadows. Avoid decorative gradients that reduce contrast.
3. Status must be communicated with text as well as color.
4. Tables prioritize scanability, aligned numeric values, clear headers, and mobile overflow behavior.
5. Use the existing IBM Plex Sans Arabic + Inter pairing. Do not add a new font dependency without a reason.
6. Icons must be consistent in weight and meaning. Avoid emoji as the only status indicator.
7. Keep RTL and LTR layouts intentional. Use logical CSS properties such as `margin-inline`, `padding-inline`, and `inset-inline`.
8. Touch controls should be comfortably tappable on phones; visible focus states must remain.
9. Respect `prefers-reduced-motion`; motion is decorative, never the only feedback.
10. Do not add fake metrics, sample activity, or decorative charts that look like live company data.

## Required review before delivery

- Inspect the existing HTML structure, CSS tokens, JS behavior, routes, and responsive breakpoints before changing UI.
- Reuse the current semantic tokens and component classes. Do not create a parallel design system.
- Verify Arabic RTL and English LTR on overview, agents, tasks, approvals, meetings, projects, and workforce screens.
- Check desktop, tablet, and narrow mobile widths.
- Check contrast, hover, active, disabled, keyboard focus, empty, loading, and error states.
- Confirm visual changes do not alter auth, RLS assumptions, role checks, data queries, approval semantics, or external-action safeguards.
- Keep the existing no-build, static HTML/CSS/JS architecture unless the user explicitly approves a migration.
- Report what was actually tested. Never claim browser QA or live deployment without performing it.

## Implementation

The additive override layer is `assets/design-system.css`, loaded after `assets/style.css`. Keep page-specific layout and interaction rules in the existing stylesheet unless a focused refactor is justified.
