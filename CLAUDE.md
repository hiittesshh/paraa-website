@AGENTS.md

# Large files

Never read `docs/redesign/design/spec.md` whole (about 2,400 lines, 200 KB).
Search it with Grep first, then read only the line ranges you need, using Read with offset and limit.

# Claude Code specifics
- Use plan mode for non-trivial work. Use the Explore subagent for noisy searches.
- Run the `reviewer` subagent on the diff before I commit.
- Skills available: /plan-feature, /pr-self-review, /explain-diff.
