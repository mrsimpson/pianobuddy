// Contract of the block Acoustic Test Logic: Evaluate a Run.
import { expect, test } from "vite-plus/test";
import type { Input } from "@lernapps/app-templates/interactive";
import { evaluate, MOMENTS, RANGE, start, step, type State } from "./index.ts";

const act = (state: State, name: string, value?: Extract<Input, { kind: "action" }>["value"]) =>
  step(state, { kind: "action", name, ...(value === undefined ? {} : { value }) });
const heard = (state: State, notes: number[], ms = 210) =>
  act(state, "heard", { ms, strengths: RANGE.map((note) => [note, notes.includes(note) ? 1 : 0]) });
const playing = () => act(act(start(), "start"), "silent");

test("has 28 moments with keys after the silence", () => {
  expect(MOMENTS.map((moment) => moment.keys.length > 0)).toEqual([false, ...Array(28).fill(true)]);
});

test("a perfect run confirms every moment", () => {
  let state = playing();
  while (state.phase === "playing") state = heard(state, [...MOMENTS[state.index]!.keys]);
  const { all, medianMs, parts } = evaluate(state.results);
  expect(all).toMatchObject({ moments: 28, confirmed: 28, wrong: 0, octavesWrong: 0 });
  expect(evaluate(state.results).verdict).toBe("good");
  expect(medianMs).toBe(210);
  expect(parts.map((part) => part.moments)).toEqual([8, 8, 6, 2, 4]);
});

test("ignores sound during the silence", () => {
  const state = act(start(), "start");
  expect(heard(state, [60])).toBe(state);
});

test("counts notes that were not shown, octaves apart", () => {
  expect(heard(playing(), [60, 62, 72]).results[0]).toMatchObject({ confirmed: true, wrong: 1, octavesWrong: 1 });
});

test("does not confirm when one of two keys is missing", () => {
  let state = playing();
  while (MOMENTS[state.index]!.keys.length === 1) state = act(state, "skip");
  expect(heard(state, [48]).results.at(-1)).toMatchObject({ attack: true, confirmed: false });
});

test("a skipped moment counts as not heard", () => {
  expect(act(playing(), "skip").results[0]).toMatchObject({ attack: false, confirmed: false, asked: 0, ms: null });
});

test("judges the microphone as poor or partly fit", () => {
  let state = playing();
  while (state.phase === "playing") state = act(state, "skip");
  expect(evaluate(state.results).verdict).toBe("poor");
  state = playing();
  while (state.phase === "playing") state = heard(state, state.index % 3 ? [...MOMENTS[state.index]!.keys] : []);
  expect(evaluate(state.results).verdict).toBe("partly");
});

test("repeats the last moment without its first result, also after the end", () => {
  const once = act(heard(playing(), []), "again");
  expect(once).toMatchObject({ index: 1, results: [] });
  let state = playing();
  while (state.phase === "playing") state = act(state, "skip");
  expect(act(state, "again")).toMatchObject({ phase: "playing", index: MOMENTS.length - 1 });
});
