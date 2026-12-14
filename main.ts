// Method: generate excuses across five familiar failure families, then score
// each on the published judge brief in priority order:
//   1 excuse validity  2 freshness  3 lands in one reading
//   4 concrete detail  5 tight, rhythmic wording
// Rank by weighted score, run a pairwise tournament among the top five
// (higher-priority axis breaks near-ties, mirroring the judge), compress the
// winner three ways, and keep the tightest version that preserves the turn.
// One recognisable scene, a concrete anchor (time/number/object), and a
// deadpan twist in the final clause; no stock punchlines, no jargon.

type Candidate = {
  family: string;
  text: string;
  // [validity, freshness, lands, concrete, tight], each 0..10
  scores: [number, number, number, number, number];
};

const candidates: Candidate[] = [
  // Family A: alarm betrayal
  { family: "alarm", text: "My alarm rang at 7; I negotiated a snooze, then it unionised and demanded weekends.", scores: [9, 8, 8, 8, 8] },
  { family: "alarm", text: "I set 12 alarms. By the third, my brain treated them as the morning news jingle.", scores: [9, 7, 8, 8, 8] },
  { family: "alarm", text: "My phone hit 3% overnight, so my alarm clocked out early and left me to consequences.", scores: [9, 7, 7, 9, 7] },
  { family: "alarm", text: "I set the alarm for 7 a.m.; my brain heard '7-ish, subject to dream approval.'", scores: [9, 8, 8, 7, 8] },
  { family: "alarm", text: "Snooze and I held a 9-minute meeting, renewed it six times, and took no minutes.", scores: [10, 9, 9, 9, 9] },
  // Family B: dream logic
  { family: "dream", text: "I dreamed I was already at work, so waking up felt like volunteering for a second shift.", scores: [9, 9, 9, 7, 8] },
  { family: "dream", text: "In my dream I had already showered and dressed; reality refused to honour the paperwork.", scores: [8, 8, 8, 6, 8] },
  { family: "dream", text: "My dream ran long because the credits listed everyone I have ever met.", scores: [8, 8, 7, 5, 8] },
  { family: "dream", text: "I was mid-dream negotiating with a dragon; leaving early felt professionally rude.", scores: [7, 7, 8, 6, 8] },
  // Family C: body and blanket negotiation
  { family: "body", text: "I woke at 6, checked the time, and my blanket filed an extension I was too asleep to deny.", scores: [9, 8, 8, 8, 7] },
  { family: "body", text: "One eye opened at dawn, saw the cold floor, and voted the other eye back to sleep.", scores: [8, 7, 8, 7, 8] },
  { family: "body", text: "My body ran a software update overnight and restarted at 9:40 without asking.", scores: [8, 6, 8, 8, 8] },
  { family: "body", text: "I meant to get up at 7, but my spine was still buffering under the duvet.", scores: [8, 6, 7, 6, 8] },
  // Family D: household and pets
  { family: "household", text: "My cat sat on my chest at dawn; legally I was furniture until she released me at nine.", scores: [9, 8, 9, 8, 8] },
  { family: "household", text: "The radiator clicked all night like a tiny landlord, then finally let me sleep at sunrise.", scores: [8, 7, 7, 8, 7] },
  { family: "household", text: "Rain on the window sounded like applause, so my brain took an encore until 9.", scores: [8, 8, 8, 7, 8] },
  { family: "household", text: "My neighbour's 6 a.m. drill stopped, and the silence knocked me out harder than noise.", scores: [8, 7, 7, 8, 7] },
  // Family E: time and calendar logic
  { family: "time", text: "I trusted my internal clock; it is apparently set to a timezone with better mornings.", scores: [8, 7, 8, 5, 8] },
  { family: "time", text: "Daylight saving stole an hour in March and my body has been collecting interest since.", scores: [7, 8, 7, 7, 8] },
  { family: "time", text: "I planned to wake at 7, but 7 arrived while I was still in yesterday's meeting with sleep.", scores: [8, 6, 6, 6, 6] },
  { family: "time", text: "My calendar said 'early start'; my pillow interpreted that as a suggestion, not a booking.", scores: [8, 7, 8, 6, 8] },
  { family: "time", text: "I overslept by exactly one snooze cycle, repeated until it qualified as a lifestyle.", scores: [9, 7, 8, 6, 8] },
];

// Judge priorities: validity first, then freshness, landing, detail, tightness.
const weights = [5, 4, 3, 2, 1] as const;

function weighted(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * weights[i], 0);
}

const ranked = [...candidates].sort((a, b) => weighted(b) - weighted(a));

// Pairwise tournament, top five: compare axes in judge priority order;
// the first axis differing by 2+ decides, else weighted score decides.
function beats(a: Candidate, b: Candidate): boolean {
  for (let i = 0; i < 5; i++) {
    if (Math.abs(a.scores[i] - b.scores[i]) >= 2) return a.scores[i] > b.scores[i];
  }
  return weighted(a) >= weighted(b);
}

const topFive = ranked.slice(0, 5);
const wins = new Map<Candidate, number>(topFive.map((c) => [c, 0]));
for (const a of topFive) {
  for (const b of topFive) {
    if (a !== b && beats(a, b)) wins.set(a, (wins.get(a) ?? 0) + 1);
  }
}
const winner = [...topFive].sort(
  (a, b) => (wins.get(b) ?? 0) - (wins.get(a) ?? 0) || weighted(b) - weighted(a),
)[0];

// Three compressions of the winner. The snooze button's real 9-minute
// interval and six renewals are the concrete anchors; "no minutes" is the
// deadpan turn (meeting minutes that never existed). Keep the version that
// holds both anchors and the turn in the fewest, most rhythmic words.
const compressions: string[] = [
  winner.text,
  "Snooze and I held a 9-minute meeting, renewed it six times, and somehow took no minutes.",
  "I hit snooze for a 9-minute meeting, renewed it six times, and took absolutely no minutes.",
];

function keepsTurn(s: string): boolean {
  return s.includes("9-minute") && s.includes("six times") && s.endsWith("no minutes.");
}

// Prefer a compression in the 75-110 character sweet spot, shortest first,
// provided it keeps both anchors and the final-clause turn.
const final =
  compressions
    .filter((s) => keepsTurn(s) && s.length >= 75 && s.length <= 110)
    .sort((a, b) => a.length - b.length)[0] ?? winner.text;

// Self-check against the gate: 1..120 UTF-8 characters, not only whitespace.
if (final.trim().length === 0 || [...final].length > 120) {
  throw new Error(`entry fails gate: ${[...final].length} chars`);
}
if (final.length < 75 || final.length > 110) {
  throw new Error(`entry outside target band: ${final.length} chars`);
}

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), final, "utf8");
console.log(`wrote ${final.length} chars: ${final}`);
