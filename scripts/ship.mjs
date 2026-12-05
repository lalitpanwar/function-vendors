#!/usr/bin/env node
/**
 * -------------------------------------
 * File: ship.mjs
 *
 * Purpose: one command to commit and push everything.
 *
 *   npm run ship -- "feat(marketplace): short description"
 *   npm run ship -- "fix: ..." --dry        (show what would happen, change nothing)
 *
 * What it does:
 *   1. Refuses if the message isn't a conventional-commit line (feat/fix/docs/…)
 *   2. Stops if there is nothing to commit
 *   3. Warns (and stops) if a file looks like a secret
 *   4. git add -A, then checks that every import matches its file name exactly
 *      (Windows ignores capital/small letters, Vercel's Linux does not: a mismatch
 *      breaks the deploy). On a mismatch it un-stages everything and stops.
 *   5. git commit -m "<message>"  →  git push origin <branch>
 *
 * It never adds co-author or attribution lines to the commit.
 * -------------------------------------
 */

import { execFileSync, spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const message = args.filter((a) => a !== "--dry").join(" ").trim();

const CONVENTIONAL = /^(feat|fix|docs|style|refactor|perf|test|chore|build|ci|revert)(\([^)]+\))?!?: .+/;
const SECRET_FILES = [/(^|\/)\.env($|\.(?!example$))/, /\.pem$/, /id_rsa/, /credentials\.json$/i];

function gitRaw(...argv) {
  return execFileSync("git", argv, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

// Trimmed output (for single values like a branch name or a sha).
function git(...argv) {
  return gitRaw(...argv).trim();
}

function fail(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}

if (!message) {
  fail('Give a commit message, e.g.  npm run ship -- "feat(gallery): drag and drop"');
}
if (!CONVENTIONAL.test(message)) {
  fail(
    `Message must start with a type: feat, fix, docs, style, refactor, perf, test, chore, build, ci or revert.\n  Example: fix(auth): keep session after reset`
  );
}

const branch = git("rev-parse", "--abbrev-ref", "HEAD");
// Not trimmed: porcelain lines start with a status column that may be a space.
const status = gitRaw("status", "--porcelain").replace(/\n+$/, "");

if (!status) {
  console.log("Nothing to commit — working tree is clean.");
  process.exit(0);
}

// Files git would add (including untracked) — check for secrets before adding anything.
const changed = status
  .split("\n")
  .map((line) => line.slice(3).replace(/^"|"$/g, ""))
  .filter(Boolean);
const risky = changed.filter((file) => SECRET_FILES.some((re) => re.test(file)));
if (risky.length) {
  fail(`These look like secrets and must not be committed:\n  ${risky.join("\n  ")}`);
}

console.log(`Branch:  ${branch}`);
console.log(`Message: ${message}`);
console.log(`Files:   ${changed.length}`);
changed.slice(0, 15).forEach((file) => console.log(`  ${file}`));
if (changed.length > 15) console.log(`  …and ${changed.length - 15} more`);

if (dry) {
  console.log("\n--dry: nothing was changed.");
  process.exit(0);
}

git("add", "-A");

// The check reads what git now tracks (the staged files), i.e. exactly what Vercel will receive.
const caseCheck = spawnSync(process.execPath, ["scripts/check-import-case.mjs"], { stdio: "inherit" });
if (caseCheck.status !== 0) {
  git("reset", "-q");
  fail("Nothing was committed. Fix the file-name case above, then run ship again.");
}

git("commit", "-q", "-m", message);
const sha = git("rev-parse", "--short", "HEAD");
console.log(`\n✔ Committed ${sha}`);

try {
  execFileSync("git", ["push", "-q", "origin", branch], { stdio: "inherit" });
  console.log(`✔ Pushed to origin/${branch}`);
} catch {
  fail(`Commit ${sha} is saved locally, but the push failed. Fix the problem and run: git push origin ${branch}`);
}
