// The acoustic test: shows keys, takes what the instrument heard and judges it. Pure, its state is plain JSON.
import type { Input, Json } from "@lernapps/app-templates/interactive";
import { sounds as soundsIn } from "../hearing/index.ts";
import data from "../../data/acoustic-test.json" with { type: "json" };

export interface Moment {
  part: string;
  keys: readonly number[];
  held: readonly number[];
}

export interface Result {
  /** Index of the moment. */
  moment: number;
  /** An attack was noticed. Without one, nothing is confirmed. */
  attack: boolean;
  /** Every shown key was confirmed. */
  confirmed: boolean;
  /** Notes that were not shown: how many were asked about, how many were wrongly confirmed. */
  asked: number;
  wrong: number;
  /** The same for notes one or more octaves from a sounding key, which share its overtones. */
  octavesAsked: number;
  octavesWrong: number;
  /** Milliseconds from the attack to the answer; null without an attack. */
  ms: number | null;
}

export interface State {
  phase: "intro" | "playing" | "done";
  index: number;
  results: readonly Result[];
}

export const PARTS: readonly string[] = data.parts.map((part) => part.id);
export const MOMENTS: readonly Moment[] = data.parts.flatMap((part) =>
  part.moments.map((moment) => ({
    part: part.id,
    keys: moment.keys,
    held: "held" in moment ? (moment.held as number[]) : [],
  })),
);

const WHITE = new Set([0, 2, 4, 5, 7, 9, 11]);
const played = MOMENTS.flatMap((moment) => moment.keys);
/** The white keys from the lowest to the highest shown one: the notes the test asks about. */
export const RANGE: readonly number[] = Array.from(
  { length: Math.max(...played) - Math.min(...played) + 1 },
  (_, i) => Math.min(...played) + i,
).filter((note) => WHITE.has(note % 12));

export function start(): State {
  return { phase: "intro", index: 0, results: [] };
}

export function step(state: State, input: Input): State {
  if (input.kind !== "action") return state;
  if (input.name === "start" && state.phase !== "playing") return { phase: "playing", index: 0, results: [] };
  if (input.name === "stop" && state.phase === "playing") return start();
  if (input.name === "again") return again(state);
  const moment = MOMENTS[state.index];
  if (state.phase !== "playing" || moment === undefined) return state;
  if (input.name === "silent" && moment.keys.length === 0) return next(state);
  if (moment.keys.length === 0) return state;
  if (input.name === "skip") return next(state, judge(state.index, moment, new Map(), null));
  if (input.name === "heard") {
    const heard = heardOf(input.value);
    if (heard) return next(state, judge(state.index, moment, heard.strengths, heard.ms));
  }
  return state;
}

/** Back to the moment before, whose result does not count. */
function again(state: State): State {
  const last = state.results.at(-1);
  if (last === undefined) return state;
  return { phase: "playing", index: last.moment, results: state.results.slice(0, -1) };
}

function next(state: State, result?: Result): State {
  const index = state.index + 1;
  return {
    phase: index < MOMENTS.length ? "playing" : "done",
    index,
    results: result ? [...state.results, result] : state.results,
  };
}

function judge(index: number, moment: Moment, strengths: ReadonlyMap<number, number>, ms: number | null): Result {
  const sounds = (note: number) => soundsIn(strengths, note);
  const sounding = [...moment.keys, ...moment.held];
  const others = RANGE.filter((note) => !sounding.includes(note));
  const isOctave = (note: number) => sounding.some((key) => (key - note) % 12 === 0);
  const octaves = others.filter(isOctave);
  const rest = others.filter((note) => !isOctave(note));
  const attack = ms !== null;
  return {
    moment: index,
    attack,
    confirmed: moment.keys.every(sounds),
    asked: attack ? rest.length : 0,
    wrong: rest.filter(sounds).length,
    octavesAsked: attack ? octaves.length : 0,
    octavesWrong: octaves.filter(sounds).length,
    ms,
  };
}

function heardOf(value: Json | undefined): { strengths: Map<number, number>; ms: number } | undefined {
  if (typeof value !== "object" || value === null || !("ms" in value) || !("strengths" in value)) return undefined;
  const { ms, strengths } = value;
  if (typeof ms !== "number" || !Array.isArray(strengths)) return undefined;
  return { ms, strengths: new Map(strengths as [number, number][]) };
}

export interface Summary {
  part: string;
  moments: number;
  confirmed: number;
  asked: number;
  wrong: number;
  octavesAsked: number;
  octavesWrong: number;
}

const sum = (results: readonly Result[], key: "asked" | "wrong" | "octavesAsked" | "octavesWrong") =>
  results.reduce((total, result) => total + result[key], 0);

function summary(part: string, results: readonly Result[]): Summary {
  return {
    part,
    moments: results.length,
    confirmed: results.filter((result) => result.confirmed).length,
    asked: sum(results, "asked"),
    wrong: sum(results, "wrong"),
    octavesAsked: sum(results, "octavesAsked"),
    octavesWrong: sum(results, "octavesWrong"),
  };
}

export type Verdict = "good" | "partly" | "poor";

/** The share of confirmed moments the trial asks for (docs/microphone-trial.md), and half of them. */
const GOOD = 0.95;
const PARTLY = 0.5;

function verdictOf({ confirmed, moments }: Summary): Verdict {
  if (confirmed >= GOOD * moments) return "good";
  return confirmed >= PARTLY * moments ? "partly" : "poor";
}

/** One line per part with keys, then the whole run and its median answer time. */
export function evaluate(results: readonly Result[]) {
  const times = results.flatMap((result) => (result.ms === null ? [] : [result.ms])).sort((a, b) => a - b);
  const all = summary("all", results);
  return {
    verdict: verdictOf(all),
    parts: PARTS.map((part) =>
      summary(
        part,
        results.filter((result) => MOMENTS[result.moment]?.part === part),
      ),
    ).filter((part) => part.moments > 0),
    all,
    medianMs: times[Math.floor(times.length / 2)] ?? null,
  };
}
