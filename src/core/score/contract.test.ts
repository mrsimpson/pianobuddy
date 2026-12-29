// Contract of the block Score: Build a Score, Find Notes.
import { expect, test } from "vite-plus/test";
import { firstPosition, buildScore, momentsOf, notesOf, QUARTER, type Hand, type Note } from "./index.ts";

const note = (start: number, length: number, key: number, hand: Hand): Note => ({
  start: start * QUARTER,
  length: length * QUARTER,
  key,
  hand,
});
const scoreOf = (notes: Note[]) =>
  buildScore({ title: "T", composer: "C", tempo: 80, meter: [4, 4], bars: 2, sharps: 0, notes });
const score = scoreOf([note(4, 4, 67, "R"), note(0, 4, 48, "L"), note(0, 2, 64, "R"), note(0, 2, 60, "R")]);

test("finds the notes of a hand and of bars, in playing order", () => {
  expect(notesOf(score, { hands: ["R"], from: 1, to: 2 }).map((each) => each.key)).toEqual([60, 64, 67]);
  expect(notesOf(score, { hands: ["R", "L"], from: 2, to: 2 }).map((each) => each.key)).toEqual([67]);
});

test("notes that start together are one moment, with its bar", () => {
  const moments = momentsOf(score, { hands: ["R", "L"], from: 1, to: 2 });
  expect(moments.map(({ bar, notes }) => [bar, notes.map((each) => each.key)])).toEqual([
    [1, [48, 60, 64]],
    [2, [67]],
  ]);
});

test("refuses notes outside the bars and notes of a hand that overlap, naming hand and bar", () => {
  expect(() => scoreOf([note(6, 4, 60, "R")])).toThrow("R, bar 2: outside the piece");
  expect(() => scoreOf([note(0, 3, 48, "L"), note(2, 1, 50, "L")])).toThrow(
    "L, bar 1: starts before the last note ends",
  );
});

test("the first position ends where the hand moves", () => {
  const fingered = ([key, finger]: readonly [number, number?], i: number): Note => ({
    ...note(i, 1, key, "R"),
    ...(finger ? { finger } : {}),
  });
  const thumbMoves = ([[60, 1], [60], [62, 2], [64], [65, 1], [67, 3]] as const).map(fingered);
  expect([...firstPosition(thumbMoves)]).toEqual([
    [60, 1],
    [62, 2],
    [64, undefined],
  ]);
  expect([...firstPosition(thumbMoves.toReversed())].map(([key]) => key)).toEqual([67, 65, 64, 62, 60]);
});
