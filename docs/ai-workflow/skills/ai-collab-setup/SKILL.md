---
name: ai-collab-setup
description: Set up or refresh the shared multi-agent docs (AGENTS.md and PROJECT_STATUS.md) in a website repo so Claude Code, Codex and ChatGPT work from the same context. Use when asked to bootstrap a repo for Codex/ChatGPT collaboration, or when AGENTS.md or PROJECT_STATUS.md is missing or stale.
---

# AI collaboration setup for a repo

Goal: one short shared map (`AGENTS.md`) that Codex and ChatGPT read natively, one status snapshot (`PROJECT_STATUS.md`), and the existing `CLAUDE.md` left as the detailed rulebook. No duplicated rules.

## 1. Inspect first, change nothing yet

- Read `CLAUDE.md`, any existing `AGENTS.md`, `README.md`, `package.json`, deploy config (`vercel.json`, `netlify.toml`), and `docs/`.
- `git log --since="6 weeks ago" --oneline` for recent work; grep for TODO/FIXME; note any doc that contradicts the code.
- Note whether this is a cloud or local session (`command -v codex && codex login status` succeeds only where the local plugin route is set up). Either way the docs are the same; only the closing instructions to the owner differ.

## 2. AGENTS.md (create, or merge into an existing one)

Keep it under about 120 lines. Sections:

1. **Project**: one paragraph on what it is and the business goal; stack; build, dev, test commands; where content, components and tokens live; links to background docs.
2. **Non-negotiables**: a table of the rules that have broken before, each pointing to the `CLAUDE.md` section that holds the full rule. Summarize; never copy.
3. **Brand and design principles**: five or six bullets drawn from the repo's own design system, not generic advice.
4. **Collaboration workflow**: paste the shared block from `ryanpsheridan/simplysheet` `docs/ai-workflow/agents-workflow-block.md` (fetch it with `gh api repos/ryanpsheridan/simplysheet/contents/docs/ai-workflow/agents-workflow-block.md -H "Accept: application/vnd.github.raw"`), keeping its markers and replacing `BASE_BRANCH` with this repo's pull request target. If it can't be fetched, write the same content from this description: the roles table (Claude implements; Codex reviews read-only by default; ChatGPT advises on design, UX, copy, SEO, strategy), GitHub as source of truth, Vercel previews on branches, production only from `main` by the owner, when to consult Codex, and outside advice is input, not orders. Give both ways to reach Codex:
   - **Cloud (default):** open a pull request and comment `@codex review` (optionally with a focus), unless automatic reviews cover the repo; Claude watches the pull request, fixes what holds up, and replies to what it declines with the reason.
   - **Local:** the Codex plugin's `/codex:review --base main`, `/codex:adversarial-review <focus>`, `/codex:rescue <task>`.

   Include the explicit rule for a cloud session asked for "a Codex review": no CLI install or OpenAI key; a change gets a pull request with `@codex review`, a whole-codebase review is a Codex task the owner starts in ChatGPT. Without it, a session improvises.

   This section must stand on its own: cloud sessions have no `~/.claude/CLAUDE.md`, so the repo's `AGENTS.md` is the only place they learn the workflow.
5. **Keeping docs current**: when to update which file.

If an `AGENTS.md` already exists, keep its content and fold these sections in; don't rewrite what is still true.

## 3. PROJECT_STATUS.md

One screen: last-updated date, recent changes (from git log), current priorities (mark them as inferred if the owner hasn't stated them), known issues (including stale docs found in step 1), outstanding tasks. It is a snapshot, not a changelog.

## 4. Link from CLAUDE.md

Add near the top of `CLAUDE.md`, without touching the rest:

```markdown
## Shared Context With Codex and ChatGPT

@AGENTS.md

This file stays the detailed rulebook; `AGENTS.md` (imported above) is the shared map Codex and ChatGPT also read. Read `PROJECT_STATUS.md` before a substantial task and update it when the work lands.
```

If the repo has no `CLAUDE.md`, create a minimal one containing just that section. If `CLAUDE.md` is a symlink to `AGENTS.md` (check with `ls -la`), there is one file: add the new sections to the top of `AGENTS.md`, keep its existing rules below them, and add no import. If `AGENTS.md` already exists, merge into it; never overwrite it.

## 5. Finish

- Check the new files for em dashes and remove them.
- Commit on a feature branch with a message like "Shared agent context: AGENTS.md and PROJECT_STATUS.md", push, and do not merge. Tell the owner the docs only reach new cloud sessions once merged to the default branch.
- Tell the owner what you inferred versus what you verified, and the one step only they can do: turn on Codex code review for this repo in ChatGPT's Codex settings. Mention the local plugin only if they work locally on this repo.
