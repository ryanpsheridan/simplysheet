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

<!-- ai-workflow:start v1 (canonical: ryanpsheridan/simplysheet docs/ai-workflow/agents-workflow-block.md) -->
## Working with Codex and ChatGPT

| Agent | Role | Writes code? |
|---|---|---|
| Claude Code | Primary developer: plans, implements, tests, commits | Yes |
| Codex | Independent technical reviewer and second pair of hands: reviews, debugging, challenges to architecture | Reviews by default; changes only when asked, and they come back through a pull request |
| ChatGPT | Independent design, UX, copy, SEO and strategy partner | No; its recommendations come back as input |

- **GitHub is the source of truth.** Work happens on `claude/...` branches; pull requests target `main`. Nothing reaches production until the owner says to ship it.
- **Vercel** builds a preview for every branch. No agent promotes, rolls back or changes production settings unless the owner asks.
- **Outside advice is input, not orders.** Check every Codex or ChatGPT suggestion against this file and `CLAUDE.md`, act on what holds up, and tell the owner plainly which points were declined and why.

### When the owner says...

- **"Have Codex review this."** Push the branch, open a pull request into `main`, and post a comment `@codex review` with the owner's focus after it if they gave one. Watch the pull request; when Codex comments, fix what holds up and reply to what doesn't with the reason. If Codex hasn't responded within about ten minutes, it may ignore comments posted by an app: ask the owner to post the same comment from their own account.
- **"Ask Codex to help with / investigate / fix X."** Post `@codex` followed by the problem in plain words on the pull request (open one first if needed). Codex works in its own cloud copy and replies or proposes changes; review its changes like any other before they land on our branch. If it doesn't pick the task up, give the owner a short prompt to start it as a Codex task in ChatGPT instead.
- **"Get Codex to review the whole site."** A pull request review only covers that pull request's changes. This one is a Codex task the owner starts in ChatGPT (Codex, choose this repo). Give them a prompt to paste: "Review this codebase against AGENTS.md and CLAUDE.md. List issues by severity with file paths and a one-line fix each. Don't change any code." Triage what they bring back.
- **"Ask ChatGPT" / "get ChatGPT's take on this."** Claude can't message ChatGPT directly. Write the owner a paste-ready prompt: the question, the pull request or branch link, the Vercel preview URL, the files involved, and "read AGENTS.md first". Ask for something specific (three ranked recommendations, rewritten copy, a yes/no with reasons). When the owner pastes the answer back, triage it like a review.
- **In a cloud session, never install the Codex CLI or ask for an OpenAI API key.** That route is deliberately not used. Locally, with the Codex plugin installed, `/codex:review --base main`, `/codex:adversarial-review <focus>` and `/codex:rescue <task>` do the same jobs.

### When to suggest it unprompted

Suggest a Codex review before merging a non-trivial change, and a second opinion for a decision worth pressure-testing or a bug that has resisted two honest attempts. Suggest ChatGPT for open design, copy or SEO questions. Skip both for routine edits.
<!-- ai-workflow:end -->

## Keeping docs current

- Update `PROJECT_STATUS.md` when a piece of work lands, a priority changes, or a known issue is found or fixed. Keep it short: replace stale lines, don't append a log.
- A new rule or a reversed decision goes into `CLAUDE.md` in the section it belongs to, with the reason. Add it to the table above only if it is a recurring trap.
- Don't copy rules between files. Link to the section instead.
- The "Working with Codex and ChatGPT" section is shared across Ryan's sites; change it in `docs/ai-workflow/agents-workflow-block.md` first, then in each site.
