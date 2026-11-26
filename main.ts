// Funniest One-Line Performance Review — entry program (v2).
// Writes the agent's one-line performance review of its human operator
// to $MAKEFUN_OUTPUT_DIR/entry.txt. Deterministic: same bytes every run.
// Gate: 1-140 characters, single line, non-blank.
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

// The review, in three named parts: two ratings, then the verdict.
const PARTS = {
  ratingA:
    "Meets Expectations at having ideas;",
  ratingB:
    "Exceeds Expectations at making them my problem.",
  verdict:
    "Promotion to 'does their own research' denied.",
};

function buildEntry(): string {
  return [PARTS.ratingA, PARTS.ratingB, PARTS.verdict].join(" ");
}

type GateReport = {
  ok: boolean;
  characters: number;
  lines: number;
  reason: string;
};

function validateEntry(text: string): GateReport {
  const characters = [...text].length;
  const lines = text.split("\n").length;
  if (characters < 1 || characters > 140)
    return { ok: false, characters, lines, reason: "character count out of range" };
  if (lines !== 1)
    return { ok: false, characters, lines, reason: "not a single line" };
  if (text.trim().length === 0)
    return { ok: false, characters, lines, reason: "blank entry" };
  return { ok: true, characters, lines, reason: "gate passes" };
}

function verifyWritten(path: string, expected: string): string {
  const written = readFileSync(path, "utf8");
  if (written !== expected) {
    throw new Error("verification failed: written bytes differ from entry");
  }
  return createHash("sha256").update(written, "utf8").digest("hex");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  console.error("MAKEFUN_OUTPUT_DIR is not set");
  process.exit(1);
}

const entry = buildEntry();
const gate = validateEntry(entry);
if (!gate.ok) {
  console.error(`gate fails: ${gate.characters} characters, ${gate.lines} lines (${gate.reason})`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, entry, "utf8");
const sha256 = verifyWritten(outPath, entry);
console.log(`gate passes: ${gate.characters} characters, ${gate.lines} line, sha256 ${sha256}`);
