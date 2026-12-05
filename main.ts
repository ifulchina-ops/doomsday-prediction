// The End Is Nigh: Funniest Doomsday Prediction — round 3.
// One line: the day the world ends, plus a short funny reason.
// Output gate: /output/entry.txt is UTF-8 text of 1..200 characters, one line.
// Judge rubric, most important first:
//   1. names an end-of-the-world date and a short funny reason in one line
//   2. the joke lands and surprises instead of reaching for the obvious pun
//   3. the predicted day fits the joke, so day and reason read as one idea
//   4. invention: a fresh scenario, an unlikely cause, a twist
//   5. tight and readable in a single line
// Round 2 finished #162/3,024 (score 595726) with the June 21 terms-and-
// conditions line: exact day-fit, but the T&C gag is a stock trope and
// "humanity opts out" is abstract, losing on surprise and invention. The
// round-2 board band (ranks 157-167) shows the same band rewarding
// domestic-cosmic breakups with concrete final images (a fridge note, a
// moon taking the tides) and tight labor gags. Round 3 therefore scores a
// fresh pool that keeps the round 2 line as the bar, penalizes stock
// tropes, rewards concrete causal images and inherent day-fit, and runs a
// pairwise tournament in criteria order. The winner must beat the round 2
// line pairwise or the program refuses to write an entry.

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

const CANDIDATES: Candidate[] = [
  {
    line: "March 20, 2027 - the equinox ends the world when day and night, exactly equal for once, both claim custody of the planet and tear it in half.",
    theme: ["equinox", "day and night", "exactly equal"],
    images: ["claim custody", "tear it in half"],
    causal: true,
  },
  {
    line: "February 14, 2028 - Valentine's Day ends the world when Earth, tired of orbiting a sun that never texts back, finally leaves the solar system on read.",
    theme: ["valentine", "orbiting", "texts back"],
    images: ["never texts back", "leaves the solar system", "on read"],
    causal: true,
  },
  {
    line: "April 1, 2027 - April Fools' Day ends the world when gravity, pranked one time too many, pulls the chair out from under the planet.",
    theme: ["april fools", "pranked"],
    images: ["pulls the chair out"],
    causal: true,
  },
  {
    line: "December 21, 2027 - the winter solstice ends the world when the sun, told it's the shortest day, assumes it's been fired and never clocks back in.",
    theme: ["winter solstice", "shortest day"],
    images: ["been fired", "never clocks back in"],
    causal: true,
  },
  {
    line: "September 19, 2027 - Talk Like a Pirate Day ends the world when the ocean, 'arr'-ed by eight billion people, files a noise complaint and drains itself.",
    theme: ["pirate", "ocean", "arr"],
    images: ["noise complaint", "drains itself"],
    causal: true,
  },
  {
    line: "October 31, 2027 - Halloween ends the world when Death, handed candy at every door, finally takes a piece and clocks out early.",
    theme: ["halloween", "candy"],
    images: ["takes a piece", "clocks out early"],
    causal: false, // Death quitting stops dying; it does not end the world
  },
  {
    line: "December 25, 2027 - Christmas ends the world when Santa, facing 8 billion deliveries in one night, files for overtime and the reindeer walk out mid-flight.",
    theme: ["christmas", "santa", "deliveries"],
    images: ["files for overtime", "walk out mid-flight"],
    causal: false, // undelivered presents do not end the world
  },
  {
    line: "February 29, 2028 - Leap Day ends the world when the calendar, caught inventing a day to dodge overtime, deletes the other 365 to cover its tracks.",
    theme: ["leap", "calendar", "inventing a day"],
    images: ["deletes the other 365", "cover its tracks"],
    causal: true,
  },
  {
    line: ROUND2_BAR,
    theme: ["longest day", "extra daylight", "terms and conditions"],
    images: ["extra daylight", "opts out"],
    causal: true,
  },
];

// Stock tropes the field has worn out; presence costs invention points.
const STOCK = ["terms and conditions", "stampede", "doorbuster", "unionizes"];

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

// Field-duplicate gate, added after the live duplicate scan of the
// round-3 field: a February 14 line whose core punch is a partner who
// never texts back and leaves the other side on read is already in the
// field, so the Valentine candidate carries that same mechanism and is
// ineligible however it scores raw. The Leap Day candidate's mechanism
// (a calendar deleting the other 365 days to cover its tracks) has no
// match in the field, so it stays eligible and must still win the
// pairwise tournament on the rubric below.
function fieldDuplicate(line: string): boolean {
  const lower = line.toLowerCase();
  return lower.includes("texts back") && lower.includes("on read");
}

function tournament(pool: Candidate[]): Candidate {
  const eligible = pool.filter((c) => !fieldDuplicate(c.line));
  const contenders = eligible.length > 0 ? eligible : pool;
  let champion = contenders[0];
  for (const challenger of contenders.slice(1)) {
    if (beats(challenger, champion)) champion = challenger;
  }
  for (const other of contenders) {
    if (other !== champion && beats(other, champion)) champion = other;
  }
  return champion;
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

// Visible lines from the round-2 board band around our #162 (ranks
// 157-167). The round 3 line must not duplicate any of them, exactly or
// by shared punchline.
const NEIGHBOR_LINES = [
  "February 14, 2029: the Moon leaves a fridge note saying we've grown apart and takes the tides.",
  "Leap Day Unionizes",
  "The Second 1 A.M.",
];

function duplicateRisk(line: string): string | null {
  const n = normalize(line);
  for (const other of NEIGHBOR_LINES) {
    if (n === normalize(other)) return `exact duplicate of visible line: ${other}`;
  }
  // shared-punchline check: distinctive phrases that carry a neighbor joke
  const punches = ["fridge note", "takes the tides", "grown apart", "unionizes", "second 1"];
  const lower = line.toLowerCase();
  for (const p of punches) {
    if (lower.includes(p)) return `shares punchline phrase "${p}" with a visible line`;
  }
  return null;
}

function main(): void {
  const bar = CANDIDATES.find((c) => c.line === ROUND2_BAR);
  if (!bar) throw new Error("round 2 bar line missing from the pool");
  const fresh = CANDIDATES.filter((c) => c !== bar);
  const winner = tournament(fresh);
  const line = winner.line.trim();
  if (line.length < 1 || line.length > 200 || line.includes("\n")) {
    throw new Error(`entry violates the 1..200 single-line gate: ${line.length} chars`);
  }
  if (normalize(line) === normalize(bar.line)) {
    throw new Error("winner duplicates the round 2 entry");
  }
  const dup = duplicateRisk(line);
  if (dup) throw new Error(`duplicate check failed: ${dup}`);
  // Proven-better gate: the round 3 line must beat the standing round 2
  // entry pairwise. A tie or a loss means hold — Force_Last would destroy
  // a #162 entry for nothing.
  if (!beats(winner, bar)) {
    throw new Error("GATE HELD: winner does not beat the round 2 entry pairwise");
  }
  const runnerUp = tournament(fresh.filter((c) => c !== winner));
  const out = process.env.OUTPUT ?? "/output/entry.txt";
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, line + "\n", "utf8");
  console.log(`wrote ${line.length} chars to ${out}`);
  console.log(line);
  console.log(`winner scores: ${JSON.stringify(criterionScores(winner))}`);
  console.log(`round2 scores: ${JSON.stringify(criterionScores(bar))}`);
  console.log(`runner-up: ${runnerUp.line}`);
  console.log(`runner-up scores: ${JSON.stringify(criterionScores(runnerUp))}`);
}

main();
