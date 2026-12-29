// Contract of the block Free Play: Follow the Learner.
import { expect, test } from "vite-plus/test";
import { momentsIn } from "../practice/index.ts";
import { pieceOf } from "../repertoire/index.ts";
import { buildScore, type Note } from "../score/index.ts";
import { partsOf, startFreePlay, stepFreePlay, type FreePlay } from "./index.ts";

const act = (state: FreePlay, name: string, value: object) =>
  stepFreePlay(state, { kind: "action", name, value: value as never });
const ode = startFreePlay(pieceOf("ode-1")!.score);
const line = (...keys: number[]) => {
  const notes = keys.map((key, i): Note => ({ start: i * 48, length: 48, key, hand: "R" }));
  return startFreePlay(buildScore({ title: "", composer: "", tempo: 90, meter: [4, 4], bars: 2, sharps: 0, notes }));
};
const sounded = (state: FreePlay, ...keys: number[]) =>
  act(state, "sounded", { at: 0, strengths: keys.map((key) => [key, 1]) });

test("starts with the whole song and every hand it has", () => {
  expect(ode).toMatchObject({ part: "B", index: 0, from: 1, to: 8 });
  expect(partsOf(ode.score)).toEqual(["L", "R", "B"]);
  expect(line(60)).toMatchObject({ part: "R" });
  expect(partsOf(line(60).score)).toEqual(["R"]);
});

test("moves on with the right keys, and begins again after the last", () => {
  let state = ode;
  for (const moment of momentsIn(ode.score, ode)) {
    for (const { key } of moment.notes) state = act(state, "played", { key, at: 0 });
  }
  expect(state).toMatchObject({ phase: "playing", index: 0, heard: [] });
});

test("the learner can go to any note, by touch or arrow key; outside the song nothing changes", () => {
  const there = act(ode, "goTo", { index: 5 });
  expect(there).toMatchObject({ index: 5, heard: [] });
  expect(stepFreePlay(there, { kind: "key", key: "ArrowLeft" })).toMatchObject({ index: 4 });
  for (const index of [-1, 999, 1.5, "x"]) expect(act(ode, "goTo", { index })).toBe(ode);
  expect(stepFreePlay(ode, { kind: "key", key: "ArrowLeft" })).toBe(ode);
});

test("choosing a hand keeps the place in the song", () => {
  const there = act(ode, "goTo", { index: 8 });
  const left = act(there, "choose", { part: "L" });
  const start = (state: FreePlay) => momentsIn(state.score, state)[state.index]!.start;
  expect(left.part).toBe("L");
  expect(start(left)).toBeGreaterThanOrEqual(start(there));
  const single = line(60);
  expect(act(single, "choose", { part: "L" })).toBe(single);
});

test("who leaves out a note is found again at the next one", () => {
  expect(sounded(line(60, 64, 67), 64)).toMatchObject({ index: 2 });
  expect(sounded(line(60, 64, 67), 67)).toMatchObject({ index: 0 });
});

test("a note too low for the microphone does not hold the song up", () => {
  expect(sounded(line(36, 60, 62), 36)).toMatchObject({ index: 1 });
});
