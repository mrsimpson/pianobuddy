// Contract of the block Hearing: Confirm Keys.
import { expect, test } from "vite-plus/test";
import { confirmed } from "./index.ts";

const heard = (...strengths: [key: number, strength: number][]) => new Map(strengths);

test("returns the asked keys that sound", () => {
  expect(confirmed(heard([48, 1], [64, 0.4], [55, 0.3]), [48, 64])).toEqual([48, 64]);
  expect(confirmed(heard([48, 1], [64, 0.05]), [48, 64])).toEqual([48]);
});

test("returns none if a key with another name was the strongest, or nothing was heard", () => {
  expect(confirmed(heard([62, 1], [64, 0.5]), [64])).toEqual([]);
  expect(confirmed(heard(), [64])).toEqual([]);
});

test("takes the octave for the asked key, but never for two at once", () => {
  expect(confirmed(heard([72, 1]), [60])).toEqual([60]);
  expect(confirmed(heard([48, 1]), [48, 60])).toEqual([48]);
});
