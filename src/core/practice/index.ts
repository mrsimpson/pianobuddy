// Practising a passage while the app waits: it goes on once every note of the moment was played, in any order.
import type { Input, Json } from "@lernapps/app-templates/interactive";
import rules from "../../data/learning-rules.json" with { type: "json" };
import { confirmed } from "../hearing/index.ts";
import { beatTicks, momentsOf, type Hand, type Moment, type Passage, type Score } from "../score/index.ts";

/** Right, left or both hands together. */
export type Part = "R" | "L" | "B";

/** What happened in one bar of a round. */
export interface BarResult {
  bar: number;
  stumbles: number;
  misses: number;
  clean: boolean;
}

export interface Practice {
  phase: "choose" | "playing" | "done";
  part: Part;
  from: number;
  to: number;
  /** The moment to play next, and which of its keys already sounded. */
  index: number;
  heard: readonly number[];
  /** The last try was not right: the wrong key, or "unsure" if the instrument cannot name it. */
  slip: number | "unsure" | null;
  /** While one hand was not heard, the sounding note came again: a new try, or the learner plays on. */
  again: boolean;
  /** The last notes together were passed although one was not heard. */
  passed: boolean;
  /** When the last moment was complete, in milliseconds of the instrument's clock. */
  lastAt: number | null;
  /** Per finished moment: the pause before it in milliseconds per beat; null for the first and for skipped ones. */
  pauses: readonly (number | null)[];
  /** Indexes of moments with a wrong key, once per wrong key, and of skipped moments. */
  misses: readonly number[];
  skipped: readonly number[];
  /** Per bar, once the round is done. */
  result: readonly BarResult[];
}

export const handsOf = (part: Part): readonly Hand[] => (part === "B" ? ["R", "L"] : [part]);
export const passageOf = ({ part, from, to }: Pick<Practice, "part" | "from" | "to">): Passage => ({
  hands: handsOf(part),
  from,
  to,
});

export const momentsIn = (score: Score, chosen: Pick<Practice, "part" | "from" | "to">): Moment[] =>
  momentsOf(score, passageOf(chosen));

const FRESH = {
  index: 0,
  heard: [],
  slip: null,
  again: false,
  passed: false,
  lastAt: null,
  pauses: [],
  misses: [],
  skipped: [],
  result: [],
} as const;

export const startPractice = ([from, to]: readonly [number, number], part: Part = "R"): Practice => ({
  phase: "choose",
  part,
  from,
  to,
  ...FRESH,
});

export function stepPractice(score: Score, state: Practice, input: Input): Practice {
  if (input.kind === "key") return input.key === "Escape" && state.phase === "playing" ? stop(state) : state;
  if (input.kind !== "action") return state;
  if (state.phase !== "playing") {
    if (input.name === "choose") return choose(score, state, input.value);
    if (input.name === "begin") {
      // with a value, another passage begins at once, without the detour over the choice
      const chosen = input.value === undefined ? state : choose(score, state, input.value);
      return chosen === state && input.value !== undefined ? state : { ...chosen, phase: "playing", ...FRESH };
    }
    return input.name === "stop" && state.phase === "done" ? stop(state) : state;
  }
  if (input.name === "stop") return stop(state);
  if (input.name === "begin") return { ...state, ...FRESH };
  const moments = momentsIn(score, state);
  const moment = moments[state.index];
  if (!moment) return state;
  if (input.name === "skip") {
    return next(state, moments, { pause: null, at: null, skipped: [...state.skipped, state.index] });
  }
  const value = recordOf(input.value);
  if (typeof value["at"] !== "number") return state;
  const missing = moment.notes.map((note) => note.key).filter((key) => !state.heard.includes(key));
  if (input.name === "played" && typeof value["key"] === "number") {
    const key = value["key"];
    if (missing.includes(key)) return take(score, state, moments, [key], value["at"]);
    if (state.heard.includes(key)) return state;
    return { ...state, slip: key, misses: [...state.misses, state.index] };
  }
  if (input.name === "sounded" && Array.isArray(value["strengths"])) {
    const strengths = new Map(value["strengths"] as [number, number][]);
    // keys that already sounded may ring on and be the strongest
    const found = confirmed(strengths, [...missing, ...state.heard]).filter((key) => missing.includes(key));
    if (found.length > 0) return take(score, state, moments, found, value["at"]);
    return playsOn(score, state, moments, strengths, input) ?? { ...state, slip: "unsure" };
  }
  return state;
}

/**
 * An instrument may miss one of several notes. A learner who then plays on is not held up: if one hand was heard and now the
 * next note comes, the missing one is passed. Only once in a row, so that nobody plays a piece with one hand left out.
 */
function playsOn(
  score: Score,
  state: Practice,
  moments: readonly Moment[],
  strengths: ReadonlyMap<number, number>,
  input: Input,
): Practice | undefined {
  if (state.heard.length === 0 || state.passed) return undefined;
  const isNow = (index: number) => {
    const keys = moments[index]?.notes.map((note) => note.key) ?? [];
    return confirmed(strengths, keys).some((key) => !state.heard.includes(key));
  };
  const ahead = isNow(state.index + 1) ? 1 : state.again && isNow(state.index + 2) ? 2 : 0;
  if (ahead > 0) {
    let now: Practice = { ...state, passed: true };
    for (let i = 0; i < ahead; i++) now = next(now, moments, { pause: null, at: null });
    return stepPractice(score, now, input);
  }
  return confirmed(strengths, state.heard).length > 0 ? { ...state, slip: "unsure", again: true } : undefined;
}

const stop = (state: Practice): Practice => ({ ...state, phase: "choose", ...FRESH });

function choose(score: Score, state: Practice, given: Json | undefined): Practice {
  const { part = state.part, from = state.from, to = state.to } = recordOf(given);
  if (part !== "R" && part !== "L" && part !== "B") return state;
  if (typeof from !== "number" || typeof to !== "number" || from < 1 || to < from || to > score.bars) return state;
  return { ...state, phase: "choose", ...FRESH, part, from, to };
}

function take(
  score: Score,
  state: Practice,
  moments: readonly Moment[],
  keys: readonly number[],
  at: number,
): Practice {
  const heard = [...state.heard, ...keys];
  const moment = moments[state.index]!;
  if (moment.notes.some((note) => !heard.includes(note.key))) return { ...state, heard, slip: null };
  const passed = state.passed && moment.notes.length === 1;
  return next({ ...state, passed }, moments, { pause: pauseBefore(score, state, moments, at), at });
}

function pauseBefore(score: Score, state: Practice, moments: readonly Moment[], at: number): number | null {
  const before = moments[state.index - 1];
  if (state.lastAt === null || !before) return null;
  return Math.round(((at - state.lastAt) * beatTicks(score)) / (moments[state.index]!.start - before.start));
}

function next(
  state: Practice,
  moments: readonly Moment[],
  { pause, at, skipped = state.skipped }: { pause: number | null; at: number | null; skipped?: readonly number[] },
): Practice {
  const now: Practice = {
    ...state,
    index: state.index + 1,
    heard: [],
    slip: null,
    again: false,
    lastAt: at,
    pauses: [...state.pauses, pause],
    skipped,
  };
  return now.index < moments.length ? now : { ...now, phase: "done", result: judge(now, moments) };
}

/** A stumble is a pause much longer than the learner's usual one in this round. */
function judge(state: Practice, moments: readonly Moment[]): BarResult[] {
  const known = state.pauses.filter((pause) => pause !== null).sort((a, b) => a - b);
  const usual = known.length < rules.stumbleLeastPauses ? Infinity : known[Math.floor((known.length - 1) / 2)]!;
  const bars = [...new Set(moments.map((moment) => moment.bar))];
  return bars.map((bar) => {
    const inBar = (index: number) => moments[index]!.bar === bar;
    const stumbles = state.pauses.filter((p, i) => inBar(i) && p !== null && p > rules.stumbleFactor * usual).length;
    const misses = state.misses.filter(inBar).length;
    return { bar, stumbles, misses, clean: stumbles + misses === 0 && !state.skipped.some(inBar) };
  });
}

const recordOf = (value: Json | undefined): Readonly<Record<string, Json>> =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, Json>) : {};
