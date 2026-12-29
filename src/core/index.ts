// The app's logic. The route decides which part of it runs.
import type { Input } from "@lernapps/app-templates/interactive";
import * as acousticTest from "./acoustic-test/index.ts";
import { startFreePlay, stepFreePlay, type FreePlay } from "./free-play/index.ts";
import { toScore, type Song } from "./library/index.ts";
import { startPractice, stepPractice, type Practice } from "./practice/index.ts";
import { pieceOf } from "./repertoire/index.ts";

export type State =
  | { view: "path" }
  | { view: "library" }
  | ({ view: "practice"; piece: string } & Practice)
  | ({ view: "free-play" } & FreePlay)
  | ({ view: "acoustic-test" } & acousticTest.State);

export function start(_seed: number, route: string): State {
  if (route === "akustik-test") return { view: "acoustic-test", ...acousticTest.start() };
  if (route === "frei") return { view: "library" };
  const piece = pieceOf(route);
  return piece ? { view: "practice", piece: piece.id, ...startPractice(piece.lesson.sections[0]!) } : { view: "path" };
}

/** Returns the same state for an input it ignores, as the runtime asks. */
export function step(state: State, input: Input): State {
  if (state.view === "acoustic-test") {
    const next = acousticTest.step(state, input);
    return next === state ? state : { view: "acoustic-test", ...next };
  }
  if (state.view === "practice") {
    const next = stepPractice(pieceOf(state.piece)!.score, state, input);
    return next === state ? state : { view: "practice", piece: state.piece, ...next };
  }
  if (state.view === "library") {
    if (input.kind !== "action" || input.name !== "open") return state;
    const song = songIn(input.value);
    const score = song && toScore(song);
    return score ? { view: "free-play", ...startFreePlay(score) } : state;
  }
  if (state.view === "free-play") {
    if (input.kind === "action" && input.name === "close") return { view: "library" };
    const next = stepFreePlay(state, input);
    return next === state ? state : { view: "free-play", ...next };
  }
  return state;
}

function songIn(value: unknown): Song | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { title, composer, music } = value as Record<string, unknown>;
  return typeof title === "string" && typeof composer === "string" && typeof music === "string"
    ? { title, composer, music }
    : undefined;
}
