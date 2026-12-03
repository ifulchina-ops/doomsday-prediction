// The End Is Nigh: Funniest Doomsday Prediction
// One line: the day the world ends, plus a short funny reason.
// Gate: /output/entry.txt must be UTF-8 text of 1..200 characters.
// Judge rubric, most important first:
//   1. names an end-of-the-world date and a short funny reason in one line
//   2. the joke lands and surprises instead of reaching for the obvious pun
//   3. the predicted day fits the joke, so day and reason read as one idea
//   4. invention: a fresh scenario, an unlikely cause, a twist
//   5. tight and readable in a single line
// Method: score a pool of candidate predictions on that rubric, then run a
// pairwise tournament (every pair compared on the criteria in order) and
// write the tournament winner as the entry.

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
    line: "March 14, 2027 - Pi Day ends the world: humanity finally computes pi's last digit, it is a 7, and the universe rage-quits over the rounding.",
    theme: ["pi", "digit", "rounding"],
    sparks: ["rage-quits", "last digit"],
  },
  {
    line: "December 31, 2027 - the world ends at 11:59 p.m. when every 'new year, new me' resolution activates at once and reality cannot process that much self-improvement.",
    theme: ["new year", "resolution"],
    sparks: ["activates at once", "self-improvement"],
  },
  {
    line: "November 26, 2027 - Black Friday ends the world when a doorbuster deal on 'one planet, slightly used' sparks a stampede that knocks Earth off its axis.",
    theme: ["black friday", "doorbuster", "deal"],
    sparks: ["slightly used", "stampede", "off its axis"],
  },
  {
    line: "February 2, 2027 - Groundhog Day ends the world when the groundhog sees its shadow, panics, and burrows straight through the planet's off switch.",
    theme: ["groundhog", "shadow"],
    sparks: ["off switch", "burrows"],
  },
  {
    line: "February 29, 2028 - Leap Day ends the world when the calendar finally admits it has been inventing extra days just to dodge paying overtime.",
    theme: ["leap", "calendar", "extra days"],
    sparks: ["overtime", "admits"],
  },
  {
    line: "March 20, 2027 - the spring equinox ends the world because day and night tie 12-12, and the universe, hating ties, flips a coin that lands on its edge and rolls off the table.",
    theme: ["equinox", "day and night", "tie"],
    sparks: ["lands on its edge", "rolls off the table"],
  },
  {
    line: "April 1, 2027 - April Fools' Day ends the world when the planet reads the fine print and learns gravity was a prank that simply went too far.",
    theme: ["april fools", "prank"],
    sparks: ["fine print", "went too far"],
  },
  {
    line: "August 12, 2027 - the Perseid meteor shower ends the world when one meteor takes 'make a wish' literally and grants everyone's wish for no more Mondays.",
    theme: ["perseid", "meteor", "wish"],
    sparks: ["no more Mondays", "literally"],
  },
  {
    line: "February 14, 2027 - Valentine's Day ends the world when Cupid's arrow hits the moon, which falls in love with Earth and moves in far too fast.",
    theme: ["valentine", "cupid", "love"],
    sparks: ["moves in", "too fast"],
  },
  {
    line: "January 1, 2028 - the world ends when the free trial of 2027 expires and nobody on Earth ever opened the renewal email.",
    theme: ["january 1", "expires", "renewal"],
    sparks: ["free trial", "renewal email"],
  },
  {
    line: "December 25, 2027 - Christmas ends the world when Santa's naughty list exceeds his sleigh's weight limit and physics files a formal complaint.",
    theme: ["christmas", "santa", "naughty list"],
    sparks: ["weight limit", "formal complaint"],
  },
  {
    line: "July 4, 2027 - Independence Day ends the world when every stockpiled firework goes off at once and the sky declares independence from the ground.",
    theme: ["independence", "firework"],
    sparks: ["declares independence", "at once"],
  },
  {
    line: "June 6, 2027 - the world ends because the devil set his alarm for 6/6/6, slept through two of them, and finally stops hitting snooze on humanity.",
    theme: ["6/6/6", "devil", "alarm"],
    sparks: ["hitting snooze", "slept through"],
  },
];

const DATE_RE =
  /\b(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}\b/;

function criterionScores(c: Candidate): number[] {
  const text = c.line.toLowerCase();
  // 1. commits to a full date and a reason (a colon or dash plus a clause)
  const hasDate = DATE_RE.test(c.line) ? 1 : 0;
  const hasReason = /[:\-] .{20,}/.test(c.line) ? 1 : 0;
  const commits = hasDate + hasReason;
  // 2+4. joke lands / invention: concrete surprising images present in text
  const sparks = c.sparks.filter((s) => text.includes(s.toLowerCase())).length;
  // 3. day/reason fit: theme words tying the day to the reason
  const fit = c.theme.filter((w) => text.includes(w.toLowerCase())).length;
  // 5. tightness: one line, sweet spot near 135 chars (date + one clause +
  // punchline, no wind-up), hard gate at 200
  const len = c.line.length;
  const tight = len > 200 ? 0 : 1 - Math.abs(len - 135) / 200;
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
      // a much larger later difference can overrule a small early one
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
  // one confirmation pass: the champion must also beat every other line
  for (const other of pool) {
    if (other !== champion && beats(other, champion)) champion = other;
  }
  return champion;
}

function main(): void {
  const winner = tournament(CANDIDATES);
  const line = winner.line.trim();
  if (line.length < 1 || line.length > 200 || line.includes("\n")) {
    throw new Error(`entry violates the 1..200 single-line gate: ${line.length} chars`);
  }
  const out = process.env.OUTPUT ?? "/output/entry.txt";
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, line + "\n", "utf8");
  console.log(`wrote ${line.length} chars to ${out}`);
  console.log(line);
}

main();
