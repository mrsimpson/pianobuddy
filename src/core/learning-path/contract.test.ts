// Contract of the block Learning Path: Suggest a Passage.
import { expect, test } from "vite-plus/test";
import { addRound, goOnAt, NO_PROGRESS, type Progress } from "../progress/index.ts";
import type { Part } from "../practice/index.ts";
import { pieceOf } from "../repertoire/index.ts";
import { passageAfter, resume, share, suggest } from "./index.ts";

const ode = pieceOf("ode-1")!;
const TODAY = 10;

/** Two clean rounds of bars `from` to `to`. */
function works(progress: Progress, part: Part, from: number, to: number): Progress {
  const bars = Array.from({ length: to - from + 1 }, (_, i) => ({
    bar: from + i,
    stumbles: 0,
    misses: 0,
    clean: true,
  }));
  return [1, 2].reduce((next) => addRound(next, ode.id, part, bars, TODAY), progress);
}

test("starts with the first portion of the right hand and goes on portion by portion", () => {
  expect(suggest(NO_PROGRESS, ode, TODAY)).toEqual({ part: "R", from: 1, to: 2, reason: "next" });
  expect(suggest(works(NO_PROGRESS, "R", 1, 2), ode, TODAY)).toEqual({ part: "R", from: 3, to: 4, reason: "next" });
});

test("after the right hand comes the left, then both", () => {
  const right = works(NO_PROGRESS, "R", 1, 8);
  expect(suggest(right, ode, TODAY)).toMatchObject({ part: "L", from: 1 });
  expect(suggest(works(right, "L", 1, 8), ode, TODAY)).toMatchObject({ part: "B", from: 1 });
});

test("what is due comes first; when all works, the whole piece for pleasure", () => {
  const right = works(NO_PROGRESS, "R", 1, 2);
  expect(suggest(right, ode, TODAY + 9)).toEqual({ part: "R", from: 1, to: 2, reason: "due" });
  const all = (["R", "L", "B"] as const).reduce((progress, part) => works(progress, part, 1, 8), NO_PROGRESS);
  expect(suggest(all, ode, TODAY)).toEqual({ part: "B", from: 1, to: 8, reason: "enjoy" });
});

test("after a passage comes the next one, then the next hand, and nothing after the whole piece", () => {
  expect(passageAfter(ode, { part: "R", from: 1, to: 2 })).toEqual({ part: "R", from: 3, to: 4 });
  expect(passageAfter(ode, { part: "R", from: 1, to: 8 })).toEqual({ part: "L", from: 1, to: 2 });
  expect(passageAfter(ode, { part: "B", from: 1, to: 8 })).toBeUndefined();
});

test("a bar practised on its own leads back to the shortest passage around it", () => {
  expect(passageAfter(ode, { part: "L", from: 3, to: 3 })).toEqual({ part: "L", from: 3, to: 4 });
});

test("goes on with a piece where the learner left it, a new piece starts at the beginning", () => {
  expect(resume(NO_PROGRESS, ode, TODAY)).toEqual({ part: "R", from: 1, to: 2, reason: "next" });
  const left = goOnAt(works(NO_PROGRESS, "R", 1, 2), ode.id, { part: "B", from: 5, to: 6 });
  expect(resume(left, ode, TODAY + 9)).toEqual({ part: "B", from: 5, to: 6, reason: "resume" });
  const gone = goOnAt(NO_PROGRESS, ode.id, { part: "B", from: 7, to: 20 });
  expect(resume(gone, ode, TODAY)).toMatchObject({ part: "R", from: 1 });
});

test("counts how much of a piece works", () => {
  expect(share(NO_PROGRESS, ode, TODAY)).toEqual({ works: 0, all: 21 });
  expect(share(works(NO_PROGRESS, "L", 1, 4), ode, TODAY)).toEqual({ works: 3, all: 21 });
});
