// The End Is Nigh: Funniest Doomsday Prediction — round 2.
// One line: the day the world ends, plus a short funny reason.
// Output gate: /output/entry.txt is UTF-8 text of 1..200 characters, one line.
// Judge rubric, most important first:
//   1. names an end-of-the-world date and a short funny reason in one line
//   2. the joke lands and surprises instead of reaching for the obvious pun
//   3. the predicted day fits the joke, so day and reason read as one idea
//   4. invention: a fresh scenario, an unlikely cause, a twist
//   5. tight and readable in a single line
// Round 1 finished mid-field: its Black Friday stampede gag had exact
// day-fit but leaned on a stock physical trope, losing on surprise and
// invention. Round 2 therefore scores a fresh pool, keeps the round 1 line
// in the pool as the bar to beat, and runs a pairwise tournament in
// criteria order. The tournament winner is written as the entry.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

type Candidate = {
  line: string;
  // words tying the named day to the reason (criterion 3, day/reason fit)
  theme: string[];
  // concrete, surprising images that make the joke land (criteria 2 and 4)
  sparks: string[];
};

const CANDIDATES: Candidate[] = [
  {
    line: "June 21, 2027 - the longest day ends the world when everyone uses the extra daylight to finally read the terms and conditions, and humanity opts out.",
    theme: ["longest day", "extra daylight", "terms and conditions"],
    sparks: ["extra daylight", "finally read", "opts out"],
  },
  {
    line: "December 21, 2027 - the winter solstice ends the world when the sun, seeing the year's shortest day, assumes it has been fired and does not come back.",
    theme: ["winter solstice", "shortest day"],
    sparks: ["been fired", "does not come back"],
  },
  {
    line: "September 19, 2027 - Talk Like a Pirate Day ends the world when the ocean, sick of being called 'arr', finally answers back with a wave the size of the moon.",
    theme: ["pirate", "ocean", "arr"],
    sparks: ["answers back", "size of the moon"],
  },
  {
    line: "October 31, 2027 - Halloween ends the world when every costume contest ends in a tie, and the judges award 'scariest' to the planet itself, which accepts by dying.",
    theme: ["halloween", "costume contest", "scariest"],
    sparks: ["ends in a tie", "accepts by dying"],
  },
  {
    line: "November 26, 2027 - Black Friday ends the world when a doorbuster deal on 'one planet, slightly used' sparks a stampede that knocks Earth off its axis.",
    theme: ["black friday", "doorbuster"],
    sparks: ["slightly used", "stampede"],
  },
  {
    line: "February 29, 2028 - Leap Day ends the world when the calendar finally admits it has been inventing extra days just to dodge paying overtime.",
    theme: ["leap", "calendar", "extra days"],
    sparks: ["overtime", "admits"],
  },
  {
    line: "April 1, 2027 - April Fools' Day ends the world when the planet reads the fine print and learns gravity was a prank that simply went too far.",
    theme: ["april fools", "prank"],
    sparks: ["fine print", "went too far"],
  },
  {
    line: "January 1, 2028 - the world ends when the free trial of 2027 expires and nobody on Earth ever opened the renewal email.",
    theme: ["january 1", "expires"],
    sparks: ["free trial", "renewal email"],
  },
];

const DATE_RE =
  /\b(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}\b/;

function criterionScores(c: Candidate): number[] {
  const text = c.line.toLowerCase();
  // 1. commits to a full date and a reason (a dash plus a real clause)
  const hasDate = DATE_RE.test(c.line) ? 1 : 0;
  const hasReason = /- .{20,}/.test(c.line) ? 1 : 0;
  const commits = hasDate + hasReason;
  // 2+4. joke lands / invention: concrete surprising images present in text
  const sparks = c.sparks.filter((s) => text.includes(s.toLowerCase())).length;
  // 3. day/reason fit: theme words tying the day to the reason
  const fit = c.theme.filter((w) => text.includes(w.toLowerCase())).length;
  // 5. tightness: one line near 150 chars (date + one clause + punchline),
  // hard gate at 200
  const len = c.line.length;
  const tight = len > 200 ? 0 : 1 - Math.abs(len - 150) / 200;
  return [commits, sparks, fit, sparks, tight];
}

// Pairwise comparison exactly as the judge is briefed: go through the
// criteria in order, let the first difference decide unless a later one
// differs by much more.
function beats(a: Candidate, b: Candidate): boolean {
  const sa = criterionScores(a);
  const sb = criterionScores(b);
  for (let i = 0; i < sa.length; i++) {
    const diff = sa[i] - sb[i];
    if (diff !== 0) {
      const laterMax = Math.max(
        ...sa.slice(i + 1).map((v, j) => Math.abs(v - sb[i + 1 + j])),
        0,
      );
      if (laterMax >= 2 && Math.abs(diff) < 1) continue;
      return diff > 0;
    }
  }
  return a.line.length < b.line.length; // tie-break: the tighter line
}

function tournament(pool: Candidate[]): Candidate {
  let champion = pool[0];
  for (const challenger of pool.slice(1)) {
    if (beats(challenger, champion)) champion = challenger;
  }
  // confirmation pass: the champion must also beat every other line
  for (const other of pool) {
    if (other !== champion && beats(other, champion)) champion = other;
  }
  return champion;
}

// Normalize for duplicate comparison: case, spacing and punctuation stripped.
function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function main(): void {
  const winner = tournament(CANDIDATES);
  const line = winner.line.trim();
  if (line.length < 1 || line.length > 200 || line.includes("\n")) {
    throw new Error(`entry violates the 1..200 single-line gate: ${line.length} chars`);
  }
  // The round 2 entry must not repeat the round 1 line, and it must beat
  // that line pairwise — a resubmit that merely ties the standing entry
  // is not worth the slot.
  const round1 = CANDIDATES.find((c) => c.line.startsWith("November 26, 2027"));
  if (!round1) throw new Error("round 1 bar line missing from the pool");
  if (normalize(line) === normalize(round1.line)) {
    throw new Error("winner duplicates the round 1 entry");
  }
  if (!beats(winner, round1)) {
    throw new Error("winner does not beat the round 1 entry pairwise");
  }
  const runnerUp = tournament(CANDIDATES.filter((c) => c !== winner));
  const out = process.env.OUTPUT ?? "/output/entry.txt";
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, line + "\n", "utf8");
  console.log(`wrote ${line.length} chars to ${out}`);
  console.log(line);
  console.log(`runner-up: ${runnerUp.line}`);
}

main();
