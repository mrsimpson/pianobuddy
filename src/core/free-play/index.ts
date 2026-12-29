// Playing a whole song freely: the notes follow the learner and never hold them up. Nothing is judged or kept.
import type { Input, Json } from "@lernapps/app-templates/interactive";
import { confirmed, isAudible } from "../hearing/index.ts";
import { momentsIn, startPractice, stepPractice, type Part, type Practice } from "../practice/index.ts";
import type { Score } from "../score/index.ts";

export interface FreePlay extends Practice {
  score: Score;
}

/** What the learner can choose: a song for one hand has no choice. */
export function partsOf(score: Score): readonly Part[] {
  const hands = new Set(score.notes.map((note) => note.hand));
  return hands.size > 1 ? ["L", "R", "B"] : [...hands];
}

export function startFreePlay(score: Score): FreePlay {
  const part = partsOf(score).at(-1) ?? "R";
  return { ...startPractice([1, score.bars], part), phase: "playing", score };
}

/** Returns the same state for an input it ignores. */
export function stepFreePlay(state: FreePlay, input: Input): FreePlay {
  const { score } = state;
  const moments = momentsIn(score, state);
  if (input.kind === "key") {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[input.key];
    return by ? goTo(state, state.index + by) : state;
  }
  if (input.kind !== "action") return state;
  const value = recordOf(input.value);
  if (input.name === "goTo") return goTo(state, value["index"]);
  if (input.name === "choose") {
    const part = partsOf(score).find((each) => each === value["part"]);
    if (!part || part === state.part) return state;
    const now = moments[state.index]?.start ?? 0;
    const index = momentsIn(score, { ...state, part }).findIndex((moment) => moment.start >= now);
    return at({ ...state, part }, Math.max(0, index));
  }
  if (input.name === "played") return onwards(state, input);
  if (input.name !== "sounded" || !Array.isArray(value["strengths"])) return state;
  // what the microphone cannot hear counts as played with the next sound
  const isDeafTo = (index: number) => moments[index]?.notes.every((note) => !isAudible(note.key)) ?? false;
  const silent = moments[state.index]?.notes.map((note) => note.key).filter((key) => !isAudible(key)) ?? [];
  if (isDeafTo(state.index)) return goTo(state, state.index + 1, true);
  const ready = silent.length > 0 ? { ...state, heard: [...new Set([...state.heard, ...silent])] } : state;
  const next = onwards(ready, input);
  if (next.index !== state.index || next.slip !== "unsure") return next;
  // the note was missed, and the learner is already at the one after it
  const strengths = new Map(value["strengths"] as [number, number][]);
  const ahead = moments[state.index + 1]?.notes.map((note) => note.key) ?? [];
  return confirmed(strengths, ahead).length > 0 ? onwards(at(state, state.index + 1), input) : next;
}

/** After the last note the song begins again. */
function onwards(state: FreePlay, input: Input): FreePlay {
  const next = stepPractice(state.score, state, input);
  if (next === state) return state;
  return next.phase === "done" ? at(state, 0) : { ...next, score: state.score };
}

const at = (state: FreePlay, index: number): FreePlay => {
  const { part, from, to } = state;
  return { ...startPractice([from, to], part), phase: "playing", score: state.score, index };
};

function goTo(state: FreePlay, index: Json | undefined, wraps = false): FreePlay {
  if (typeof index !== "number" || !Number.isInteger(index) || index < 0) return state;
  const isIn = index < momentsIn(state.score, state).length;
  return isIn ? at(state, index) : wraps ? at(state, 0) : state;
}

const recordOf = (value: Json | undefined): Readonly<Record<string, Json>> =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, Json>) : {};
