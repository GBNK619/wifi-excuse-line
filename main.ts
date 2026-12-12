// wifi-excuse-line
//
// Entry program for the make.fun bounty "The Funniest One-Line Excuse
// Your Wi-Fi Gave for Dropping". The sealed gate reads entry.txt from
// the output directory and accepts UTF-8 text of 1 to 200 characters,
// not only whitespace, exactly one line.
//
// The line below is the whole entry: the router confesses it understood
// the stakes perfectly and quit anyway, which is the joke. Everything
// else in this file exists to put those characters on disk unchanged,
// wherever the program is launched from.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_LINE =
  "My Wi-Fi saw the deadline, read the email, understood the assignment, and chose this exact moment to become a houseplant.";

const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 200;

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    return resolve(fromEnv);
  }
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "out");
}

function checkLine(line: string): void {
  const chars = [...line].length;
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    throw new Error(
      `entry line is ${chars} characters, outside the ${GATE_MIN_CHARS}-${GATE_MAX_CHARS} gate`,
    );
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
}

function writeEntry(): string {
  checkLine(ENTRY_LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, ENTRY_LINE, "utf8");

  const back = readFileSync(target, "utf8");
  if (back !== ENTRY_LINE) {
    throw new Error("read-back mismatch: entry.txt does not hold the entry line");
  }
  return target;
}

// Pin the exact length so an accidental edit to the line fails loudly
// here instead of silently shipping different words to the judge.
const EXPECTED_CHARS = 121;
if ([...ENTRY_LINE].length !== EXPECTED_CHARS) {
  throw new Error(
    `entry line changed: expected ${EXPECTED_CHARS} characters, got ${[...ENTRY_LINE].length}`,
  );
}

const written = writeEntry();
console.log(`wrote ${written} (${[...ENTRY_LINE].length} characters, one line)`);
