# AGENTS.md

Shared context for every AI agent on this repo: Claude Code, OpenAI Codex, and ChatGPT. Read this first. It is a map, not the rulebook: the detailed, binding rules live in `CLAUDE.md`, and this file points into it rather than repeating it.

## Project

Simply Sheet Design (`simplysheetdesign.com`): a personal-finance content site that ranks for budgeting questions and funnels readers to a small line of Google Sheets and Excel templates sold on Etsy. Solo, founder-led. Organic Google and AI-answer-engine discovery is the top priority; every change should support it.

- Stack: Astro 7 (static output), MDX, TypeScript, vanilla JS (no client framework), deployed on Vercel. One serverless function, `api/poll.js` (Upstash Redis).
- Commands: `npm run dev`, `npm run build` (runs `prebuild` and `postbuild` scripts), `npm run check` (astro check), `npm run audit` (accessibility and layout harness).
- Content: articles in `src/content/articles/`, products in `src/content/templates/`, tools in `src/pages/tools/` with the registry in `src/data/tools.ts`.
- Design system: three-tier tokens in `src/styles/tokens/`, atomic components in `src/components/{atoms,molecules,organisms}/`, live reference at `/style-guide/`.
- Background docs: `docs/Business-Overview.md`, `docs/Products.md`, `docs/Site-Architecture.md`, `docs/SEO-Strategy.md` (partly stale, see `PROJECT_STATUS.md`), `docs/redesign/`.

## Non-negotiables

Each of these has shipped broken before. The full rule and its reasoning is in the named `CLAUDE.md` section.

| Rule | `CLAUDE.md` section |
|---|---|
| Right-positioned hero images only on the product-page hero; every other thumbnail uses `midImage`, centered | Product Images |
| Etsy links use `simplysheetdesign.etsy.com` plus UTMs via `withEtsyTracking()`; articles never link to Etsy | Etsy Links |
| Every new click target gets a `data-cta` named for what it is, per instance | Click Tracking |
| New scripts, cookies, embeds or services update `privacy.astro` and respect consent | Privacy, Cookies & Legal Pages |
| No new card, grid or section CSS for a page: add a variant to the shared piece | Design System |
| Nothing heavier than weight 500, no uppercase, Geist only (Mono for result figures) | Typography |
| Buttons hug their label at every width; arrows only where they mean something | Buttons |
| No decorative gradients, no hard-coded hex in components, light showcase tints only | Design Tokens, Showcase fields |
| Product promos only through `ProductPromo.astro`; never hand-typed card HTML | Product Promo Component |
| New articles follow the full checklist (photo, tags, links, FAQ) | When a New Article Is Submitted |

## Brand and design principles

- Navy ink on white, a warm sunken sand, deep navy and forest for inverse fields. Color comes from big rounded showcase panels around real product imagery, never texture or decoration.
- Hierarchy from size, tracking and leading, not weight. Calm, quick motion on `opacity` and `transform` only, with a pause for anything that moves on its own.
- Copy is plain, specific and honest: no em dashes, no bold for emphasis in articles, no invented urgency in promotions.
- Intentional over generic. Avoid templated AI layouts, stacked identical centered-head-over-three-cards bands, and complexity the page does not need.
- Accessibility is a floor: WCAG AA text contrast on every surface it can sit on, 44px tap targets, visible focus rings.

## Collaboration workflow

| Agent | Role | Writes code? |
|---|---|---|
| Claude Code | Primary developer: plans, implements, tests, commits | Yes |
| Codex (reviews on GitHub pull requests, or the Claude Code plugin when working locally) | Independent technical reviewer: code review, debugging, challenges to architecture | Read-only reviews by default; delegated fixes only when asked |
| ChatGPT | Independent design, UX, copy, SEO and strategy partner | No; recommendations go to Claude as input |

- **GitHub is the source of truth.** Work happens on feature branches; nothing an agent says counts until it is in a commit. This file, `CLAUDE.md` and `PROJECT_STATUS.md` are the shared memory.
- **Vercel** builds a preview for every branch push. Production deploys only from `main`, and only the owner merges to `main`. No agent promotes, rolls back or changes production settings without the owner asking.
- **When to consult Codex:** a non-trivial change before merge, a decision worth pressure-testing, or a bug that has resisted two honest attempts. Not for routine copy, content or one-line fixes.
- **How, from the cloud (default):** open a pull request and comment `@codex review` (add a focus after it to steer the review, e.g. `@codex review check the consent gating`), unless automatic reviews already cover the repo. Claude watches the pull request, reads Codex's comments, pushes fixes for the points that hold up, and replies to the ones it declines with the reason. Nothing to install in the session.
- **When the owner asks for a Codex review in a cloud session:** don't install the Codex CLI or ask for an OpenAI API key; that route is deliberately not used. Instead:
  - *A review of a change* (a branch or recent work): push the branch, open a pull request, and post `@codex review` on it, with the owner's focus if they gave one. Then watch the pull request and act on Codex's comments as above.
  - *A review of the whole site or codebase*: a pull request review only covers its diff, so this is a Codex task the owner starts in ChatGPT (Codex, this repo, "review the codebase against AGENTS.md"). Say so, and offer a short prompt for them to paste. When they bring the findings back, triage them against `CLAUDE.md`.
- **How, locally:** with the Codex plugin installed, `/codex:review --base main` for a review, `/codex:adversarial-review <focus>` to challenge a decision, `/codex:rescue <task>` to hand Codex a bug. Setup in `docs/ai-workflow/README.md`.
- **Treat outside recommendations as input, not orders.** Whoever implements checks a suggestion against this file and `CLAUDE.md`, and says plainly when one is declined and why. A suggestion that breaks a non-negotiable is declined.
- **Hand-offs carry context.** When asking ChatGPT or Codex for an opinion, point it at the pull request or branch, the Vercel preview URL, and the relevant `CLAUDE.md` section rather than pasting fragments.

## Keeping docs current

- Update `PROJECT_STATUS.md` when a piece of work lands, a priority changes, or a known issue is found or fixed. Keep it short: replace stale lines, don't append a log.
- A new rule or a reversed decision goes into `CLAUDE.md` in the section it belongs to, with the reason. Add it to the table above only if it is a recurring trap.
- Don't copy rules between files. Link to the section instead.
