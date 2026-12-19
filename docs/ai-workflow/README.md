# AI workflow kit

How Claude Code, Codex and ChatGPT share work across Ryan's website projects. This folder is the canonical copy; nothing here is specific to SimplySheet except this repo's own `AGENTS.md` and `PROJECT_STATUS.md` at the root.

| File | Goes where | Scope |
|---|---|---|
| `global-CLAUDE.md` | append to `~/.claude/CLAUDE.md` | every repo, every Claude Code session on that machine |
| `skills/ai-collab-setup/` | copy to `~/.claude/skills/ai-collab-setup/` | run once per repo to create `AGENTS.md` and `PROJECT_STATUS.md` |
| `AGENTS.md`, `PROJECT_STATUS.md` | each repo's root, committed | shared by all three agents for that repo |

Why this split: always-on rules belong in the global `CLAUDE.md`; a skill is for an action you take occasionally (bootstrapping a repo); per-project facts belong in the repo, where Codex and ChatGPT can read them too.

## 1. Install the Codex plugin (on your Mac, once)

The plugin runs your local Codex CLI with your ChatGPT sign-in, so it belongs in Claude Code on your own machine, not in a cloud session. Requires Node 18.18+.

In a terminal:

```bash
npm install -g @openai/codex
codex login            # choose "Sign in with ChatGPT"; opens the browser
```

Then inside Claude Code (any repo):

```text
/plugin marketplace add openai/codex-plugin-cc
/plugin install codex@openai-codex
/reload-plugins
/codex:setup
```

`/codex:setup` should report Codex as installed and signed in. Usage counts against your ChatGPT plan's Codex limits. Leave the review gate off (it is off by default); it can loop and drain limits.

First run, on any branch with changes:

```text
/codex:review --base main --background
/codex:status
/codex:result
```

Optional per-repo defaults go in `.codex/config.toml` (only loaded once you trust the project in Codex):

```toml
model_reasoning_effort = "high"
```

## 2. Install the global rules and the skill (on your Mac, once)

From a checkout of this repo:

```bash
mkdir -p ~/.claude/skills
cat docs/ai-workflow/global-CLAUDE.md >> ~/.claude/CLAUDE.md
cp -R docs/ai-workflow/skills/ai-collab-setup ~/.claude/skills/
```

Restart Claude Code. In any other website repo, ask "set up this repo for Codex and ChatGPT" (or `/ai-collab-setup`), and it will inspect the repo and draft `AGENTS.md` and `PROJECT_STATUS.md` on a branch.

## 3. ChatGPT

ChatGPT is already connected to GitHub and Vercel. When asking it for design, UX, copy or SEO feedback, give it the repo, the branch, and the Vercel preview URL, and ask it to read `AGENTS.md` first. Bring its recommendations back to Claude Code as input; Claude checks them against `CLAUDE.md` and says what it declines.

## Cloud sessions

Claude Code on the web runs in a fresh container that can't reach OpenAI by default and has no Codex sign-in, so the `/codex:*` commands work only in local Claude Code. Cloud sessions still read `AGENTS.md` and `PROJECT_STATUS.md`, so the shared context holds either way.
