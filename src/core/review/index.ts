// Concludes from dated observations what works, what is due again and where it is hardest. The only place with these
// rules; their numbers are in src/data/learning-rules.json.
import rules from "../../data/learning-rules.json" with { type: "json" };
import { passageOf, type BarResult, type Part } from "../practice/index.ts";
import { daysOf, type Day, type Progress } from "../progress/index.ts";
import { pieceOf } from "../repertoire/index.ts";
import { momentsOf } from "../score/index.ts";

/** How far a bar or passage is, from not played to played well on different days. */
export const LEVELS = ["new", "started", "works", "settled"] as const;
export type Level = (typeof LEVELS)[number];

export interface Assessment {
  level: Level;
  /** Practised so long ago that a repetition helps. Never lowers the level. */
  due: boolean;
}

const isGood = (day: Day) => day[2] >= rules.cleanRounds;

function assessDays(days: readonly Day[], today: number): Assessment {
  const last = days.at(-1);
  if (!last) return { level: "new", due: false };
  const good = days.filter(isGood).map((day) => day[0]);
  if (good.length === 0) return { level: "started", due: false };
  const gap = good.length > 1 ? good.at(-1)! - good.at(-2)! : 0;
  const wait = Math.min(rules.dueMostDays, Math.max(rules.dueLeastDays, rules.dueFactor * gap));
  return { level: good.length >= rules.settledDays ? "settled" : "works", due: today - last[0] >= wait };
}

/** A passage is as far as its weakest bar, and due if one of its bars is. */
export function assess(
  progress: Progress,
  piece: string,
  part: Part,
  [from, to]: readonly [from: number, to: number],
  today: number,
): Assessment {
  // where the hand rests there is nothing to learn
  const score = pieceOf(piece)?.score;
  const played = score && new Set(momentsOf(score, passageOf({ part, from, to })).map((moment) => moment.bar));
  const bars = [...(played ?? [])].map((bar) => assessDays(daysOf(progress, piece, part, bar), today));
  const weakest = Math.min(...bars.map((bar) => LEVELS.indexOf(bar.level)));
  return { level: LEVELS[weakest]!, due: bars.some((bar) => bar.due) };
}

/** The bar with the most stumbles and wrong keys in a round, the first one if equal; none after a clean round. */
export function hardest(result: readonly BarResult[]): number | undefined {
  const trouble = ({ stumbles, misses }: BarResult) => stumbles + misses;
  const worst = result.reduce<BarResult | undefined>(
    (most, bar) => (trouble(bar) > (most ? trouble(most) : 0) ? bar : most),
    undefined,
  );
  return worst?.bar;
}
