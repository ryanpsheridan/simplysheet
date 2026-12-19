# AI workflow kit

How Claude Code, Codex and ChatGPT share work across Ryan's website projects, from the cloud (the default) or locally. This folder is the canonical copy; nothing here is specific to SimplySheet except this repo's own `AGENTS.md` and `PROJECT_STATUS.md` at the root.

| File | Goes where | Scope |
|---|---|---|
| `AGENTS.md`, `PROJECT_STATUS.md` | each repo's root, committed | shared by all three agents, cloud and local |
| `skills/ai-collab-setup/` | your account's custom skills (cloud), and `~/.claude/skills/` (local) | run once per repo to create those two files |
| `global-CLAUDE.md` | `~/.claude/CLAUDE.md` | local Claude Code only |
| `agents-workflow-block.md` | pasted into every site's `AGENTS.md`, between the `ai-workflow` markers | the shared "Working with Codex and ChatGPT" section |

Sites set up so far: `simplysheet`, `ryansheridan`, `unexpected-detail`, `adoggie4you`, `west-oaks-design`, `client-site-starter` (so every new client site starts with it). To change the shared section, edit `agents-workflow-block.md`, then ask a session with those repos to paste the new version into each one between the markers.

The workflow rules travel inside each repo's `AGENTS.md`, which `CLAUDE.md` imports. That is what makes the cloud route work: a cloud session starts from a fresh container with no home-folder settings, but it always has the repo.

## Cloud route (default): Codex reviews on GitHub

Codex's cloud version (in ChatGPT, under Codex) connects to GitHub and reviews pull requests on your ChatGPT plan. Nothing is installed in the Claude Code session.

**One-time setup, in ChatGPT:**

1. Open Codex and connect your GitHub account, if it isn't already.
2. In Codex's settings, add each repo and turn on code review for it. Optionally turn on automatic reviews so every pull request gets one without asking.

**Each change:**

1. In a cloud Claude Code session, Claude builds on a branch and opens a pull request when you ask. Vercel posts a preview link on it.
2. Comment `@codex review` on the pull request (skip this if automatic reviews are on). Add a focus to steer it: `@codex review question whether the consent gating covers the new embed`.
3. Ask Claude to watch the pull request. It reads Codex's comments as they arrive, pushes fixes for the points that hold up, and replies to the ones it declines with the reason.
4. For design, UX, copy or SEO, give ChatGPT the pull request and the preview URL and ask it to read `AGENTS.md` first. Paste its recommendations back to Claude; they are input, not orders.
5. You merge to `main` when you're happy. That is the only path to production.

Shortcut: in a cloud session you can just say "get a Codex review of this." Claude opens the pull request and posts `@codex review` for you.

**Whole-site review:** a pull request review only looks at that pull request's changes. For a review of the whole codebase, start a task in Codex in ChatGPT on the repo (for example "Review this codebase against AGENTS.md and CLAUDE.md; list issues by severity with file paths; don't change code"), then paste the findings into a Claude session to triage and fix.

**Docs must be on `main`.** New cloud sessions start from the default branch, so `AGENTS.md` and the `CLAUDE.md` import only take effect once they're merged.

**New repo:** in a cloud session on that repo, ask "set up this repo for Codex and ChatGPT" and the `ai-collab-setup` skill drafts `AGENTS.md` and `PROJECT_STATUS.md` on a branch. For the skill to be there in cloud sessions, add `skills/ai-collab-setup/` to your account's custom skills, where your other custom skills live (zip the folder if the upload asks for one). Then turn on Codex review for the new repo as in step 2 of the setup.

## Local route (optional): the Codex plugin in Claude Code

For when you are working on your Mac and want Codex inside the session itself. It runs your local Codex CLI with your ChatGPT sign-in. Requires Node 18.18+.

In a terminal:

```bash
npm install -g @openai/codex
codex login            # choose "Sign in with ChatGPT"; opens the browser
mkdir -p ~/.claude/skills
cat docs/ai-workflow/global-CLAUDE.md >> ~/.claude/CLAUDE.md
cp -R docs/ai-workflow/skills/ai-collab-setup ~/.claude/skills/
```

Then inside Claude Code:

```text
/plugin marketplace add openai/codex-plugin-cc
/plugin install codex@openai-codex
/reload-plugins
/codex:setup
```

`/codex:setup` should report Codex installed and signed in. Usage counts against your ChatGPT plan's Codex limits. Leave the review gate off (the default); it can loop and drain limits.

| Command | Use |
|---|---|
| `/codex:review --base main --background` | read-only review of the branch |
| `/codex:adversarial-review <focus>` | challenge a design decision |
| `/codex:rescue <task>` | hand Codex a bug or task |
| `/codex:status`, `/codex:result` | check on background jobs |

Optional per-repo defaults go in `.codex/config.toml`, loaded once you trust the project in Codex:

```toml
model_reasoning_effort = "high"
```

## Why not the plugin in the cloud

It can be done, but it costs more than it gives. The cloud container can't reach OpenAI by default, Codex would need installing at the start of every session, and a ChatGPT sign-in doesn't survive between sessions, so it would mean an OpenAI API key, billed separately from your ChatGPT plan. Pull request reviews give the same second opinion on your existing plan.
