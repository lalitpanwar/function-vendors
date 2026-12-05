/**
 * Finds imports whose capital/small letters do not match the file git stores.
 *
 *   npm run check:case
 *
 * Windows and macOS treat "apiResponse" and "apiresponse" as the same file, so
 * such an import works on your computer. Vercel runs Linux, which does not:
 * the build fails with "Module not found". This script looks at the files git
 * tracks (exactly what Vercel receives) and reports every import that only
 * resolves when case is ignored. Exit code 1 when it finds any.
 */
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const tracked = execSync("git ls-files", { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
  .split("\n")
  .filter(Boolean);
const exact = new Set(tracked);
const lower = new Map(tracked.map((file) => [file.toLowerCase(), file]));

const SOURCE = /\.(js|jsx|mjs|cjs|ts|tsx)$/;
const EXTENSIONS = ["", ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".json", ".css", "/index.js", "/index.jsx", "/index.mjs"];
const IMPORT = /(?:from\s*|import\s*\(\s*|require\s*\(\s*|import\s+)["']([^"']+)["']/g;

function candidates(spec, fromFile) {
  if (spec.startsWith("@/")) return "src/" + spec.slice(2);
  if (spec.startsWith("./") || spec.startsWith("../")) return path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), spec));
  return null; // a package, not a project file
}

const problems = [];
for (const file of tracked.filter((f) => SOURCE.test(f) && !f.startsWith("studio/") && !f.startsWith("node_modules/"))) {
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(IMPORT)) {
    const base = candidates(match[1], file);
    if (!base) continue;
    if (EXTENSIONS.some((ext) => exact.has(base + ext))) continue; // resolves exactly: fine
    const near = EXTENSIONS.map((ext) => lower.get((base + ext).toLowerCase())).find(Boolean);
    if (near) problems.push({ file, import: match[1], gitHas: near });
  }
}

if (problems.length === 0) {
  console.log("✔ Every import matches the exact file name git stores. Safe for Linux (Vercel).");
  process.exit(0);
}

const byTarget = new Map();
for (const p of problems) byTarget.set(p.gitHas, [...(byTarget.get(p.gitHas) ?? []), p]);
console.log(`✖ ${problems.length} import(s) in ${new Set(problems.map((p) => p.file)).size} file(s) only work on Windows/macOS:\n`);
for (const [target, list] of byTarget) {
  console.log(`  git stores:  ${target}`);
  console.log(`  imported as: ${[...new Set(list.map((p) => p.import))].join(", ")}   (${list.length} place(s))`);
  console.log(`  e.g. in:     ${list[0].file}\n`);
}
console.log("Fix: rename the file in git to the spelling the code uses (git mv -f), or change the imports.");
process.exit(1);
