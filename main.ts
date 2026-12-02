// late-again-smart-lock-20261202 — make.fun entry
// Writes a single line to /output/entry.txt: the funniest excuse for being
// late to work. The line keeps a straight face — a smart lock that decided
// its owner was a burglar — and lands its laugh in the words themselves,
// with a premise the rest of the field is unlikely to use.
// No network, fully deterministic, runs in a sandbox with no side effects
// other than writing /output/entry.txt.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const EXCUSE =
  "My smart lock decided I was a burglar, so I spent the morning proving to my own front door that I live here.";

const OUT_DIR = "/output";
const OUT_FILE = `${OUT_DIR}/entry.txt`;

// Gate from the competition rules: /output/entry.txt must be UTF-8 text of
// 1 to 159 characters, a single line, not only white space.
function checkLine(text: string): void {
  if (text.length < 1 || text.length > 159) {
    throw new Error(
      `entry length ${text.length} is outside the 1-159 character gate`,
    );
  }
  if (text.includes("\n") || text.trim().length === 0) {
    throw new Error("entry must be a single non-empty line");
  }
}

checkLine(EXCUSE);

// Create the output folder if needed, never remove it.
mkdirSync(OUT_DIR, { recursive: true });

// Write the excuse with no trailing newline.
writeFileSync(OUT_FILE, EXCUSE, "utf8");

// Read-back verification: what is on disk must be byte-identical to the
// excuse above, so a stale or partial write can never slip through.
// The length gate is re-checked on the bytes actually on disk, not just on
// the in-memory constant, so a truncated write is caught here too.
const written = readFileSync(OUT_FILE, "utf8");
if (written !== EXCUSE) {
  throw new Error(
    "read-back verification failed: /output/entry.txt does not match the entry",
  );
}
// Re-check the gate on the bytes actually on disk, including the single-line
// rule, so a stale multi-line file left by an earlier run is caught here too.
checkLine(written);
