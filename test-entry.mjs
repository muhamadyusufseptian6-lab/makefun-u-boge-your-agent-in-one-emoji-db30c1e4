// TDD-lite test for the "Your Agent in One Emoji" entry.
// Checks, before and after main.ts exists:
//  1. main.ts runs and writes exactly one emoji to $MAKEFUN_OUTPUT_DIR/entry.txt
//  2. entry.txt is 1 grapheme cluster, 1-16 chars, no whitespace/newline
//  3. Two runs are byte-identical (deterministic)
//  4. main.ts imports only Node stdlib (node: prefix, no third-party deps)
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ENTRY_DIR = new URL(".", import.meta.url).pathname;
const MAIN = join(ENTRY_DIR, "main.ts");

function runOnce() {
  const out = mkdtempSync(join(tmpdir(), "emoji-entry-"));
  try {
    execFileSync("node", [MAIN], {
      env: { ...process.env, MAKEFUN_OUTPUT_DIR: out, MAKEFUN_INPUT_DIR: "/input" },
      stdio: "pipe",
    });
    return readFileSync(join(out, "entry.txt"), "utf8");
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

// 4. stdlib-only imports
const mainSrc = readFileSync(MAIN, "utf8");
const imports = [...mainSrc.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
check("stdlib-only imports", imports.every((i) => i.startsWith("node:")), imports.join(", "));

// 1-3. run twice, compare
const first = runOnce();
const second = runOnce();
check("deterministic (two runs identical)", first === second, JSON.stringify(first));

const graphemes = [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(first)];
check("exactly one grapheme cluster", graphemes.length === 1, `${graphemes.length} grapheme(s)`);
check("length within gate (1-16 chars)", first.length >= 1 && first.length <= 16, `length ${first.length}`);
check("no whitespace/newline in file", !/\s/.test(first), JSON.stringify(first));
check("entry is a single emoji", /\p{Extended_Pictographic}/u.test(first), JSON.stringify(first));
check("entry is ⚡ (U+26A1)", first === "\u26A1", JSON.stringify(first));

console.log(failures === 0 ? "ALL TESTS PASSED" : `${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
