// Prints what a reviewer needs about the current work: base branch, commits, changed files,
// untracked files. Plain Node (works on Windows). Read-only: it only runs `git` queries.
// Usage: node scripts/diff-context.mjs
import { execFileSync } from "node:child_process";

/** Run git with an argument list (no shell, so no quoting problems). Returns "" on failure. */
function git(...args) {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

/** The default branch: origin's HEAD if known, otherwise main, otherwise master. */
function baseBranch() {
  const origin = git("symbolic-ref", "--short", "refs/remotes/origin/HEAD").replace(/^origin\//, "");
  if (origin) return origin;
  for (const name of ["main", "master"]) if (git("rev-parse", "--verify", "--quiet", name)) return name;
  return "";
}

const section = (title, body) => console.log(`\n## ${title}\n${body || "(none)"}`);

if (!git("rev-parse", "--is-inside-work-tree")) {
  console.log("Not inside a git repository.");
  process.exit(0);
}

const base = baseBranch();
const current = git("branch", "--show-current") || "(detached HEAD)";
section("Branches", `current: ${current}\nbase:    ${base || "(not found)"}`);

if (base) {
  section(`Commits on ${current} not on ${base}`, git("log", "--oneline", `${base}..HEAD`));
  section(`Committed changes vs ${base} (files)`, git("diff", "--stat", `${base}...HEAD`));
}
section("Uncommitted changes to tracked files", git("diff", "--stat", "HEAD"));
section("Untracked files (read these directly; they are not in any diff)",
  git("ls-files", "--others", "--exclude-standard"));
