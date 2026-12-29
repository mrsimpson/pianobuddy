// Contract of the block Review: Assess Progress.
import { expect, test } from "vite-plus/test";
import { addRound, NO_PROGRESS, type Progress } from "../progress/index.ts";
import { assess, hardest } from "./index.ts";

const result = (stumbles: number, bars = [1, 2]) =>
  bars.map((bar) => ({ bar, stumbles, misses: 0, clean: stumbles === 0 }));
const rounds = (...days: number[]) =>
  days.reduce<Progress>((progress, day) => addRound(progress, "ode-1", "R", result(0), day), NO_PROGRESS);
const bars1to2 = (progress: Progress, today: number) => assess(progress, "ode-1", "R", [1, 2], today);

test("two clean rounds in a row work; on a second day they settle", () => {
  expect(bars1to2(NO_PROGRESS, 10).level).toBe("new");
  expect(bars1to2(rounds(10), 10).level).toBe("started");
  expect(bars1to2(rounds(10, 10), 10).level).toBe("works");
  expect(bars1to2(rounds(10, 11), 11).level).toBe("started");
  expect(bars1to2(rounds(10, 10, 11, 11), 11).level).toBe("settled");
});

test("a passage is as far as its weakest bar", () => {
  expect(assess(rounds(10, 10), "ode-1", "R", [1, 3], 10).level).toBe("new");
});

test("a bar where the hand rests asks for nothing", () => {
  // in this piece the left hand waits in bar 1
  const left = addRound(NO_PROGRESS, "frage-1", "L", result(0, [2]), 10);
  expect(assess(left, "frage-1", "L", [1, 2], 10).level).toBe("started");
});

test("a repetition is due later, the longer the last gap was, and never lowers the level", () => {
  expect(bars1to2(rounds(10, 10), 11).due).toBe(false);
  expect(bars1to2(rounds(10, 10), 12).due).toBe(true);
  expect(bars1to2(rounds(10, 10, 14, 14), 21).due).toBe(false);
  expect(bars1to2(rounds(10, 10, 14, 14), 22)).toEqual({ level: "settled", due: true });
  expect(bars1to2(rounds(0, 0, 100, 100), 160).due).toBe(true);
});

test("names the hardest bar, and none after a clean round", () => {
  expect(hardest([...result(1, [1]), ...result(2, [2]), ...result(2, [3])])).toBe(2);
  expect(hardest(result(0))).toBeUndefined();
});
