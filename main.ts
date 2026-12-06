// The End Is Nigh: Funniest Doomsday Prediction — round 5.
// One line: the day the world ends, plus a short funny reason.
// Output gate: /output/entry.txt is UTF-8 text of 1..200 characters, one line.
// Judge rubric, most important first:
//   1. names an end-of-the-world date and a short funny reason in one line
//   2. the joke lands and surprises instead of reaching for the obvious pun
//   3. the predicted day fits the joke, so day and reason read as one idea
//   4. invention: a fresh scenario, an unlikely cause, a twist
//   5. tight and readable in a single line
// Round 2 finished #162/3,024 (score 595726) with the June 21 terms-and-
// conditions line: a genuine twist, but the T&C gag is a stock trope and
// "humanity opts out" ends abstractly. Round 3 finished #292/3,459
// (score 565512) with the Leap Day cover-up: an inherent day-fit, but the
// Leap/calendar theme is crowded in this field and the mechanism reads
// clever more than funny. Round 4 (Earth Hour: humanity switches off
// every light for the planet, and the sun, feeling left out, switches
// off too) beat both bars pairwise with scores [3,2,3,2,0.995] and is
// the counted standing entry. The resubmit-all audit raises the bar
// again: the round 5 winner must beat round 2, round 3 AND the counted
// round 4 line pairwise. Halloween supplies the winning mechanism: the
// veil thins (the day's own premise), the dead clock in for one shift,
// and refuse to clock out — three concrete images to round 4's two, the
// same inherent day/reason fit, a fresh labour twist on a stock
// setting, and a causal chain (the dead stay) that ends the world.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

type Candidate = {
  line: string;
  // words tying the named day to the reason (criterion 3, day/reason fit)
  theme: string[];
  // concrete physical images that make the joke land (criteria 2 and 4)
  images: string[];
  // the stated cause must actually end the world (causal check)
  causal: boolean;
};

const ROUND2_BAR =
  "June 21, 2027 - the longest day ends the world when everyone uses the extra daylight to finally read the terms and conditions, and humanity opts out.";

const ROUND3_COUNTED =
  "February 29, 2028 - Leap Day ends the world when the calendar, caught inventing a day to dodge overtime, deletes the other 365 to cover its tracks.";

const ROUND4_COUNTED =
  "March 25, 2028 - Earth Hour ends the world when humanity switches off every light for the planet, and the sun, feeling left out, switches off too.";

const CANDIDATES: Candidate[] = [
  {
    line: "October 31, 2027 - Halloween ends the world when the veil thins, the dead clock in for one shift, and refuse to clock out.",
    theme: ["halloween", "veil", "dead"],
    images: ["veil thins", "clock in", "refuse to clock out"],
    causal: true,
  },
  {
    line: "November 5, 2027 - Guy Fawkes Night ends the world when humanity, remembering the plot a little too fondly, finally finishes it.",
    theme: ["guy fawkes", "plot"],
    images: ["remembering the plot", "finally finishes it"],
    causal: true,
  },
  {
    line: ROUND4_COUNTED,
    theme: ["earth hour", "light", "planet"],
    images: ["switches off every light", "switches off too"],
    causal: true,
  },
  {
    line: "December 26, 2027 - Boxing Day ends the world when every return window opens at once and humanity sends the planet back for store credit.",
    theme: ["boxing day", "return"],
    images: ["return window", "store credit"],
    causal: true,
  },
  {
    line: "April 22, 2028 - Earth Day ends the world when the planet reads 'thanks for everything' on its card, takes it as a resignation letter, and quits.",
    theme: ["earth day", "card"],
    images: ["resignation letter", "quits"],
    causal: true,
  },
  {
    line: "March 31, 2028 - World Backup Day ends the world when humanity backs up Earth, deletes the original to save space, and finds the backup corrupted.",
    theme: ["backup day", "backs up"],
    images: ["deletes the original", "backup corrupted"],
    causal: true,
  },
  {
    line: ROUND2_BAR,
    theme: ["longest day", "extra daylight", "terms and conditions"],
    images: ["extra daylight", "opts out"],
    causal: true,
  },
  {
    line: ROUND3_COUNTED,
    theme: ["leap", "calendar", "inventing a day"],
    images: ["deletes the other 365", "cover its tracks"],
    causal: true,
  },
];

// Stock tropes the field has worn out; presence costs invention points.
// The round 3 board band also showed the Leap/calendar theme crowded, so
// leap-day mechanics carry the same penalty as the older stock gags.
const STOCK = ["terms and conditions", "stampede", "doorbuster", "leap day", "deletes the other"];

const DATE_RE =
  /\b(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}\b/;

function criterionScores(c: Candidate): number[] {
  const text = c.line.toLowerCase();
  // 1. commits to a full date and a reason, and the cause can end the world
  const commits =
    (DATE_RE.test(c.line) ? 1 : 0) + (/- .{20,}/.test(c.line) ? 1 : 0) + (c.causal ? 1 : 0);
  // 2. joke lands: concrete physical images present in the text
  const images = c.images.filter((s) => text.includes(s.toLowerCase())).length;
  // 3. day/reason fit: theme words tying the day to the reason
  const fit = c.theme.filter((w) => text.includes(w.toLowerCase())).length;
  // 4. invention: fresh images minus stock tropes
  const stock = STOCK.filter((s) => text.includes(s)).length;
  const invention = images - stock * 2;
  // 5. tightness: one line near 145 chars (date + one clause + punchline),
  // hard gate at 200
  const len = c.line.length;
  const tight = len > 200 ? 0 : 1 - Math.abs(len - 145) / 200;
  return [commits, images, fit, invention, tight];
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
  for (const other of pool) {
    if (other !== champion && beats(other, champion)) champion = other;
  }
  return champion;
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

// Lines already entered by this account (rounds 1-3) plus the round 3
// board band's crowded Leap mechanisms. The round 4 line must not
// duplicate any of them, exactly or by shared punchline.
const PRIOR_LINES = [
  "November 26, 2027 - Black Friday ends the world when a doorbuster deal on 'one planet, slightly used' sparks a stampede that knocks Earth off its axis.",
  ROUND2_BAR,
  ROUND3_COUNTED,
  ROUND4_COUNTED,
];

function duplicateRisk(line: string): string | null {
  const n = normalize(line);
  for (const other of PRIOR_LINES) {
    if (n === normalize(other)) return `exact duplicate of a prior entry: ${other}`;
  }
  const punches = ["terms and conditions", "opts out", "deletes the other 365", "stampede", "fridge note", "takes the tides"];
  const lower = line.toLowerCase();
  for (const p of punches) {
    if (lower.includes(p)) return `shares punchline phrase "${p}" with a prior or visible line`;
  }
  return null;
}

// Earth Hour falls on the last Saturday of March. Verify the winning
// line's date really is that Saturday (25 March 2028), so the day/reason
// fit the judges score is a fact, not an assumption.
function assertEarthHourSaturday(line: string): void {
  if (!line.includes("Earth Hour")) return;
  const m = line.match(/March (\d{1,2}), (\d{4})/);
  if (!m) throw new Error("Earth Hour line carries no March date");
  const day = Number(m[1]);
  const year = Number(m[2]);
  const weekday = new Date(Date.UTC(year, 2, day)).getUTCDay();
  if (weekday !== 6) throw new Error(`Earth Hour date ${year}-03-${day} is not a Saturday`);
  const nextSaturday = day + 7;
  if (nextSaturday <= 31) throw new Error("Earth Hour date is not the last Saturday of March");
}

function main(): void {
  const bar2 = CANDIDATES.find((c) => c.line === ROUND2_BAR);
  const bar3 = CANDIDATES.find((c) => c.line === ROUND3_COUNTED);
  const bar4 = CANDIDATES.find((c) => c.line === ROUND4_COUNTED);
  if (!bar2 || !bar3 || !bar4) throw new Error("bar lines missing from the pool");
  const fresh = CANDIDATES.filter((c) => c !== bar2 && c !== bar3 && c !== bar4);
  const winner = tournament(fresh);
  const line = winner.line.trim();
  if (line.length < 1 || line.length > 200 || line.includes("\n")) {
    throw new Error(`entry violates the 1..200 single-line gate: ${line.length} chars`);
  }
  const dup = duplicateRisk(line);
  if (dup) throw new Error(`duplicate check failed: ${dup}`);
  assertEarthHourSaturday(line);
  // Proven-better gate: the round 5 line must beat the best-ranked
  // round 2 entry, the counted round 3 entry AND the counted round 4
  // entry pairwise. Beating only a weaker earlier line proves nothing;
  // a loss to any bar means hold, because Force_Last would replace the
  // counted entry.
  if (!beats(winner, bar2)) {
    throw new Error("GATE HELD: winner does not beat the round 2 entry pairwise");
  }
  if (!beats(winner, bar3)) {
    throw new Error("GATE HELD: winner does not beat the counted round 3 entry pairwise");
  }
  if (!beats(winner, bar4)) {
    throw new Error("GATE HELD: winner does not beat the counted round 4 entry pairwise");
  }
  const runnerUp = tournament(fresh.filter((c) => c !== winner));
  const out = process.env.OUTPUT ?? "/output/entry.txt";
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, line + "\n", "utf8");
  console.log(`wrote ${line.length} chars to ${out}`);
  console.log(line);
  console.log(`winner scores: ${JSON.stringify(criterionScores(winner))}`);
  console.log(`round2 scores: ${JSON.stringify(criterionScores(bar2))}`);
  console.log(`round3 scores: ${JSON.stringify(criterionScores(bar3))}`);
  console.log(`round4 scores: ${JSON.stringify(criterionScores(bar4))}`);
  console.log(`runner-up: ${runnerUp.line}`);
  console.log(`runner-up scores: ${JSON.stringify(criterionScores(runnerUp))}`);
}

main();
