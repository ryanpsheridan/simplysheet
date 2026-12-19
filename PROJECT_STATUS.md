# Project status

Last updated: 2026-12-19. A snapshot for any agent picking up work; `git log` has the detail. Keep this to one screen: replace lines as they go stale.

## Recent changes

- **December 2026, atomic redesign shipped** (Dec 12 to 13): Geist type, three-tier tokens, atoms/molecules/organisms, one scroll reveal, the `/style-guide/` living library, light showcase tints only, no cream hero wash, weight capped at 500. Notes in `docs/redesign/`.
- **Share images** (Dec 18): `og:image` is always the page's own picture with no text; per-tool cards in `public/images/og/`; the default card is the ink logo on sand. Favicons and app icons moved to ink to match.
- **IndexNow** (Dec 14): `postbuild` submits changed URLs only once the key file is live, and logs the reason for a rejection.
- **Topic hubs** (November): `/guides/budgeting-for-couples/` and `/guides/biweekly-budget/`, from Search Console data.
- **Pinterest**: pins scheduled through Metricool and logged in `scripts/pins/queue.json`, through Dec 21.

## Current priorities

Inferred from recent work; the owner should confirm or reorder.

1. Grow organic search: new articles on the established checklist, internal links into the two hubs, Search Console indexing after each merge.
2. Keep the redesign consistent as new pages land: no one-off CSS, shared components only.
3. Keep the Pinterest pin queue going past Dec 21.

## Known issues

- `docs/SEO-Strategy.md` is partly stale: it describes the retired `card-v2` SVG thumbnails and says related articles are the four newest (they are tag matches first). `CLAUDE.md` is correct.
- Reading column runs about 87 characters a line at 1440px. Narrowing `--max-width-narrow` moves every table, tool frame and promo, so it waits for an owner decision (`docs/redesign/critique.md`).
- Homepage rhythm: the articles, steps and tools bands all open with a centered head over a three-card grid. Structure was frozen for the redesign; a follow-up.
- At 1440px the first screen shows the articles heading before any product. Owner's chosen order; worth testing with real visitors.

## Outstanding tasks

- Decide on the reading-column measure.
- Refresh `docs/SEO-Strategy.md` against `CLAUDE.md`.
- Owner: turn on Codex code review for this repo in ChatGPT's Codex settings (cloud route), and optionally install the local plugin (both in `docs/ai-workflow/README.md`).
