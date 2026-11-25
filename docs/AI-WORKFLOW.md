# AI workflow guide

How AI-assisted work is set up in this repo. Reference page: nothing loads this automatically.

## 1. Files

| Path | Category | Purpose | When it runs / loads |
|---|---|---|---|
| `AGENTS.md` | instruction | Shared rules: commands, code rules, process | Every session (Claude Code and Codex) |
| `CLAUDE.md` | instruction | Imports `AGENTS.md` (`@AGENTS.md`) + Claude-only notes | Every session |
| `docs/ARCHITECTURE.md` | doc | What belongs where; the reviewer's standard | When read (plans, reviews) |
| `docs/plans/`, `docs/specs/` | doc | Plans (how we'll build) and specs (what it must do) | Written by `/plan-feature` |
| `docs/AI-WORKFLOW.md` | doc | This guide | When you open it |
| `.claude/settings.json` | enforced | Registers the hooks; denies reading `.env` files | Every session |
| `.claude/hooks/config.json` | enforced (data) | Check commands, protected paths | Read by the hooks |
| `.claude/hooks/lib.mjs` | enforced (helper) | Shared helpers: read stdin, run commands | Imported by the hooks |
| `.claude/hooks/protect-files.mjs` | enforced | Blocks edits to `.env*`, `.git/`, lockfile, keys | Before every Edit/Write |
| `.claude/hooks/format.mjs` | enforced | Formats the edited file (does nothing: no formatter) | After every Edit/Write |
| `.claude/hooks/verify.mjs` | enforced | Runs typecheck, lint, tests; blocks "done" if they fail | When Claude stops |
| `.claude/agents/reviewer.md` | subagent | Independent read-only diff review (opus) | When Claude delegates, or you ask |
| `.claude/agents/test-runner.md` | subagent | Runs tests, short report (haiku) | When Claude delegates, or you ask |
| `.claude/skills/{plan-feature,pr-self-review,explain-diff}/` | skill | Project copies of the 3 workflows | When your request matches |
| `scripts/diff-context.mjs` | helper | Prints branch, commits, changed + untracked files | Run by `pr-self-review` |
| `~/.claude/skills/{same 3}/` | skill (global) | Generic versions for every repo; `pr-self-review` carries its own `diff-context.mjs` | When your request matches |

## 2. Daily loop
1. **Plan:** `/plan-feature <what you want>`. Claude explores and writes `docs/plans/<name>.md`. No code yet.
2. **Approve:** read the plan, edit it if needed, then say "approved, do task 1".
3. **Implement:** one task at a time. Hooks run on their own (protect, format, verify).
4. **Verify:** `npm run typecheck`, `npm run lint`, `npm test`, or "run the test-runner". The Stop hook also checks.
5. **Review:** `/pr-self-review`. Fix blockers first.
6. **Explain, then commit:** `/explain-diff` to understand the change, then commit yourself (Claude never commits unasked).

## 3. How to change things
- **Check commands / protected paths:** `.claude/hooks/config.json` (`typecheck`, `lint`, `test`, `format`, `protected.patterns`, `protected.allow`). Set a command to `null` to skip it.
- **Add a formatter:** set `"format": "npx prettier --write {file}"` (after installing prettier).
- **Reviewer checks:** edit the numbered list in `.claude/agents/reviewer.md`.
- **Project rules:** `AGENTS.md`. Keep it short; it costs tokens every session.
- **New skill:** create `.claude/skills/<name>/SKILL.md` (project) or `~/.claude/skills/<name>/SKILL.md` (global) with `name` and a pushy `description` that lists phrases you would say.
- **New hook:** write a `.mjs` that reads JSON from stdin and exits 0 or 2, then add it under the right event in `.claude/settings.json`. Test it by piping JSON (section 4) before relying on it.

## 4. If something breaks
- **Are hooks registered?** Run `/hooks` in Claude Code. You should see PreToolUse, PostToolUse and Stop.
- **Debug a hook by hand (PowerShell):**
  `'{"tool_input":{"file_path":"d:\\paraa-website\\.env"}}' | node .claude/hooks/protect-files.mjs; $LASTEXITCODE`
  Expect `2` for `.env`, `0` for `src/app/page.tsx`. For verify: `'{"stop_hook_active":true}' | node .claude/hooks/verify.mjs` must give `0`.
- **Verify keeps blocking:** read the error. It checks the WHOLE project, so unfinished work by you or another session can fail it. Fix the error, or set the failing command to `null` in `config.json` while you work.
- **Force a fresh verify:** delete `node_modules/.cache/claude-verify-stamp`.
- **A skill did not trigger:** type `/` and look for it in the list. If it is listed, call it by name. If it is missing, check the path and that `SKILL.md` starts with `---`, `name:` and `description:`. Weak triggering usually means the description needs your real phrases.
- **Rules ignored:** `AGENTS.md` is only a suggestion. Ask "what rules from AGENTS.md are loaded?" and check `CLAUDE.md` still starts with `@AGENTS.md`.

## 5. Enforced vs suggested
- **Enforced by code (cannot be ignored):** hooks (`protect-files`, `format`, `verify`) and `permissions.deny` in `.claude/settings.json`. A subagent's `tools:` list is also a hard limit on what it can use.
- **Only suggestions to the model (can be ignored):** `AGENTS.md`, `CLAUDE.md`, skill bodies, subagent prompts, and the "read-only" wording of the reviewer (it has no Edit/Write tool, but Bash can write).
- **Limits of enforcement:** `protect-files` sees Edit/Write only, not shell commands. `permissions.deny` is best effort.

## 6. Known issues (as of 2026-11-19)
- Deny-rule changes may take a while to apply: `.env.example` was refused right after the first deny list, then readable later. Cause UNVERIFIED (likely a stale settings snapshot). `Read(./.env.*)` with a `!` exception did NOT work, so the deny list names specific files.
- `verify` can block on errors caused by someone else's in-progress edits. It has no "only new errors" baseline.
- The 3 skills exist at project and global level. Which copy wins here is UNVERIFIED.
- The global `pr-self-review` locates its script from "this skill's base directory": UNVERIFIED in other repos.
- `README.md` still lists folders that no longer exist (`paraa/`, `watermelon/`).

## 7. Glossary
- **Context window:** the model's working memory for one conversation; everything in it costs tokens.
- **Token:** the unit of text the model reads and you are billed for.
- **Hook:** a program Claude Code runs on an event. **Event:** PreToolUse (before a tool), PostToolUse (after), Stop (when Claude finishes).
- **stdin:** the input channel; hooks receive the event as JSON there.
- **Exit code:** the number a program returns. `0` = fine, `2` = block, anything else = non-blocking error.
- **Matcher:** a filter on tool names, e.g. `Edit|Write`.
- **Loop guard:** `stop_hook_active`, which stops verify from blocking forever.
- **BOM:** an invisible character PowerShell 5.1 prepends when piping text; `lib.mjs` strips it.
- **Subagent:** a helper with its own context window, tools and model.
- **Skill:** a recipe loaded only when your request matches its description.
- **Progressive disclosure:** description always loaded, body loaded when relevant, scripts run without entering context.
- **Frontmatter:** the `---` block at the top of a file holding `name`, `description`, etc.
- **Import (`@file`):** pulls another file's text into this one.
- **Plan mode:** a state where Claude can read and propose but not edit until you approve.
- **Explore:** a built-in read-only subagent for broad code searches.
- **Plan vs spec:** a plan is how one change will be built; a spec is what a feature must do, long-lived.
- **UNVERIFIED:** inferred, not seen or tested.
