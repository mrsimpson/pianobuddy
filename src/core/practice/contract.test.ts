// Contract of the block Practice: Judge Playing.
import { expect, test } from "vite-plus/test";
import { pieceOf } from "../repertoire/index.ts";
import { momentsIn, startPractice, stepPractice, type Practice } from "./index.ts";

const { score } = pieceOf("ode-1")!;
const act = (state: Practice, name: string, value?: object) =>
  stepPractice(score, state, { kind: "action", name, ...(value ? { value: value as never } : {}) });
const begin = (choice: object) => act(act(startPractice([1, 2]), "choose", choice), "begin");

/** Plays the whole passage; `pause` gives the milliseconds before a moment. */
function play(state: Practice, pause: (index: number) => number): Practice {
  let at = 0;
  for (const moment of momentsIn(score, state)) {
    at += pause(state.index);
    for (const note of moment.notes) state = act(state, "played", { key: note.key, at });
  }
  return state;
}

test("waits until the right key comes", () => {
  let state = begin({ part: "R", from: 1, to: 2 });
  state = act(state, "played", { key: 62, at: 100 });
  expect(state).toMatchObject({ index: 0, slip: 62, misses: [0] });
  expect(act(state, "played", { key: 64, at: 200 })).toMatchObject({ index: 1, slip: null });
});

test("takes the notes of both hands in any order", () => {
  let state = begin({ part: "B", from: 1, to: 2 });
  state = act(state, "played", { key: 64, at: 100 });
  expect(state).toMatchObject({ index: 0, heard: [64] });
  expect(act(state, "played", { key: 48, at: 150 })).toMatchObject({ index: 1, heard: [] });
});

test("a round at a steady pace is clean, however slow", () => {
  const state = play(begin({ part: "R", from: 1, to: 4 }), () => 3000);
  expect(state.phase).toBe("done");
  expect(state.result.map((bar) => bar.clean)).toEqual([true, true, true, true]);
});

test("a long pause is a stumble in its bar", () => {
  const state = play(begin({ part: "R", from: 1, to: 4 }), (index) => (index === 9 ? 2500 : 1000));
  expect(state.result.map((bar) => bar.stumbles)).toEqual([0, 0, 1, 0]);
});

test("a long note is no stumble", () => {
  // the last bar of the left hand has two half notes, the others whole ones
  const state = play(begin({ part: "L", from: 5, to: 8 }), (index) => (index === 4 ? 2000 : 4000));
  expect(state.result.every((bar) => bar.clean)).toBe(true);
});

test("a skipped moment is no stumble, but the bar is not clean", () => {
  const state = play(act(begin({ part: "R", from: 1, to: 1 }), "skip"), () => 500);
  expect(act(begin({ part: "L", from: 1, to: 1 }), "skip").result).toEqual([
    { bar: 1, stumbles: 0, misses: 0, clean: false },
  ]);
  expect(state.skipped).toEqual([0]);
});

test("a sound counts if it holds the note, else the app is unsure", () => {
  const state = begin({ part: "R", from: 1, to: 1 });
  const sounded = (strengths: [number, number][]) => act(state, "sounded", { at: 0, strengths });
  expect(sounded([[64, 1]])).toMatchObject({ index: 1 });
  // D is the strongest, E only an echo in the spectrum
  expect(
    sounded([
      [62, 1],
      [64, 0.3],
    ]),
  ).toMatchObject({ index: 0, slip: "unsure", misses: [] });
});

test("who plays on is not held up by one note the instrument missed, but nobody leaves out a hand", () => {
  const hear = (state: Practice, ...keys: number[]) =>
    keys.reduce((now, key) => act(now, "sounded", { at: 0, strengths: [[key, 1]] }), state);
  // bar 2: G in both hands, then F E D; the left hand is never heard
  const bar2 = hear(begin({ part: "B", from: 2, to: 4 }), 67);
  expect(bar2).toMatchObject({ index: 0, heard: [67] });
  expect(hear(bar2, 65)).toMatchObject({ index: 2, heard: [] });
  // bar 3 is C C D E: the first C came with an unheard bass, the second C may be a new try, D tells
  const bar3 = begin({ part: "B", from: 3, to: 4 });
  expect(hear(bar3, 60, 60)).toMatchObject({ index: 0, slip: "unsure" });
  expect(hear(bar3, 60, 60, 62)).toMatchObject({ index: 3 });
  // the next bass is waited for
  expect(hear(bar2, 65, 64, 62, 60, 60, 62)).toMatchObject({ index: 4, heard: [60] });
});

test("goes straight from a finished round to another passage", () => {
  const done = act(begin({ part: "L", from: 1, to: 1 }), "skip");
  expect(act(done, "begin")).toMatchObject({ phase: "playing", from: 1, to: 1, index: 0, result: [] });
  expect(act(done, "begin", { part: "B", from: 3, to: 4 })).toMatchObject({
    phase: "playing",
    part: "B",
    from: 3,
    to: 4,
  });
  expect(act(done, "begin", { from: 3, to: 99 })).toBe(done);
});

test("ignores a passage outside the piece", () => {
  const state = startPractice([1, 2]);
  expect(act(state, "choose", { from: 3, to: 99 })).toBe(state);
});
