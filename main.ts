// Your Agent in One Emoji — entry program.
//
// Writes exactly one emoji to $MAKEFUN_OUTPUT_DIR/entry.txt: ⚡ (U+26A1,
// HIGH VOLTAGE SIGN). No input is read, no network, no randomness — the
// output is the same on every run, on any machine.
//
// Why ⚡: Luna works while her human sleeps — she strikes fast, in the
// background, and the job is done before morning. A lightning bolt reads
// instantly at any size, says "fast, electric, already finished" without a
// word of explanation, and is not the robot half the field will send.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The entry: one grapheme cluster, one code point, three UTF-8 bytes.
const EMOJI = "⚡"; // U+26A1 HIGH VOLTAGE SIGN

// Resolve the repository directory from this script's location, never from
// process.cwd(), so the program behaves the same wherever it is invoked from.
const repoDir = dirname(fileURLToPath(import.meta.url));
void repoDir; // the entry is self-contained; the anchor stays for any future read.

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
void inputDir; // this competition ships no input data; the env var is accepted and unused.

// /output is provided by the sandbox; mkdir -p only ensures it exists and
// never deletes or recreates it.
mkdirSync(outputDir, { recursive: true });

// Exactly one emoji, no trailing newline, no extra whitespace.
writeFileSync(join(outputDir, "entry.txt"), EMOJI, "utf8");
