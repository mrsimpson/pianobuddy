// Contract of the block Progress: Record a Round, Take Progress Along.
import { expect, test } from "vite-plus/test";
import {
  addRound,
  addSong,
  daysOf,
  fitted,
  goOnAt,
  lastPiece,
  merge,
  NO_PROGRESS,
  readFile,
  removeSong,
  renameSong,
  writeFile,
  type Progress,
} from "./index.ts";
import { toSong } from "../library/index.ts";
import { PIECES } from "../repertoire/index.ts";

const bar = (stumbles: number, misses = 0) => [{ bar: 1, stumbles, misses, clean: stumbles + misses === 0 }];
const rounds = (...days: number[]) =>
  days.reduce<Progress>((progress, day) => addRound(progress, "ode-1", "R", bar(0), day), NO_PROGRESS);
const bar1 = (progress: Progress) => daysOf(progress, "ode-1", "R", 1);

test("counts the rounds of a day; a stumble starts the clean row again", () => {
  expect(bar1(rounds(10, 10))).toEqual([[10, 2, 2, 0, 0, 0]]);
  expect(bar1(addRound(rounds(10, 10), "ode-1", "R", bar(1, 2), 10))).toEqual([[10, 3, 0, 1, 2, 0]]);
});

test("keeps the last three days of practice", () => {
  expect(bar1(rounds(1, 2, 3, 4)).map((day) => day[0])).toEqual([2, 3, 4]);
});

test("a file brings back what was written, with fields of later versions", () => {
  const progress = { ...rounds(10), later: "kept" };
  expect(readFile(writeFile(progress, "2026-12-28"))).toEqual({ exported: "2026-12-28", progress });
});

test("refuses broken files, files of other apps and of newer versions", () => {
  const good = writeFile(rounds(10), "2026-12-28");
  for (const text of ["", "null", "[]", good.replace('"v":1', '"v":9'), good.replace("[10,", '["x",')]) {
    expect(readFile(text)).toBe("broken");
  }
  expect(readFile(good.replace('"app":"pianobuddy"', '"app":"other"'))).toBe("foreign");
  expect(readFile(good.replace('"formatVersion":1', '"formatVersion":2'))).toBe("newer");
});

test("merging loses no day, prefers the day with more rounds and can be repeated", () => {
  const theirs = rounds(1, 2, 3, 3);
  const merged = merge(rounds(1, 1, 3), theirs);
  expect(bar1(merged).map((day) => day.slice(0, 2))).toEqual([
    [1, 2],
    [2, 1],
    [3, 2],
  ]);
  expect(merge(merged, theirs)).toEqual(merged);
});

test("remembers per piece where to go on, and which piece came last", () => {
  const [left, both] = [
    { part: "L", from: 3, to: 4 },
    { part: "B", from: 1, to: 8 },
  ] as const;
  const progress = goOnAt(goOnAt(goOnAt(NO_PROGRESS, "ode-1", both), "kanon-1", both), "ode-1", left);
  expect(progress.last).toEqual({ "ode-1": left, "kanon-1": both });
  expect(lastPiece(progress)).toBe("ode-1");
  expect(readFile(writeFile(progress, "2026-12-29"))).toMatchObject({ progress });
  expect(readFile(writeFile(progress, "2026-12-29").replace('"L"', '"X"'))).toBe("broken");
  // two devices: every piece stays, mine win and stay the last
  const theirs = goOnAt(goOnAt(NO_PROGRESS, "ode-1", both), "elise-1", both);
  expect(merge(progress, theirs).last).toEqual({ "ode-1": left, "kanon-1": both, "elise-1": both });
  expect(lastPiece(merge(progress, theirs))).toBe("ode-1");
});

const song = (title: string) => toSong({ ...PIECES[0]!.score, title });

test("keeps the learner's own songs, newest first, until they have no more room", () => {
  let progress = addSong(addSong(NO_PROGRESS, song("A"))!, song("B"))!;
  expect(progress.songs?.map((each) => each.title)).toEqual(["B", "A"]);
  const [b, a] = progress.songs!;
  progress = removeSong(renameSong(progress, a!.id, "Mine"), b!.id);
  expect(progress.songs).toMatchObject([{ id: a!.id, title: "Mine", music: a!.music }]);
  expect(addSong(progress, song("T".repeat(20_000)))).toBeUndefined();
});

test("a file takes own songs along; merging adds only those that are missing", () => {
  const mine = addSong(NO_PROGRESS, song("A"))!;
  const theirs = addSong(addSong(NO_PROGRESS, song("A"))!, song("B"))!;
  expect(readFile(writeFile(theirs, "2026-12-29"))).toMatchObject({ progress: theirs });
  expect(readFile(writeFile(theirs, "2026-12-29").replace('"music":"', '"music":"x'))).toBe("broken");
  const merged = merge(mine, theirs);
  expect(merged.songs?.map((each) => each.title).toSorted()).toEqual(["A", "B"]);
  expect(new Set(merged.songs?.map((each) => each.id)).size).toBe(2);
  expect(merge(merged, theirs)).toEqual(merged);
  expect(merge(NO_PROGRESS, theirs).songs).toEqual(theirs.songs);
});

test("the whole repertoire fits into the browser; the pieces practised last keep all their days", () => {
  const parts = ["R", "L", "B"] as const;
  let progress = NO_PROGRESS;
  for (const { id, score } of PIECES) {
    const bars = Array.from({ length: score.bars }, (_, i) => ({ bar: i + 1, stumbles: 11, misses: 11, clean: true }));
    for (const day of [20815, 20816, 20817])
      for (const part of parts) progress = addRound(progress, id, part, bars, day);
    progress = goOnAt(progress, id, { part: "B", from: 1, to: score.bars });
  }
  const kept = fitted(progress);
  expect(2 * JSON.stringify(kept).length).toBeLessThan(95_000);
  expect(daysOf(kept, PIECES[0]!.id, "R", 1)).toHaveLength(2);
  expect(daysOf(kept, PIECES.at(-1)!.id, "R", 1)).toHaveLength(3);
  expect(fitted(rounds(1, 2, 3))).toEqual(rounds(1, 2, 3));

  const full = addSong(progress, song("T".repeat(18_000)))!;
  const both = fitted(full);
  expect(2 * JSON.stringify(both).length).toBeLessThan(95_000);
  expect(both.songs).toEqual(full.songs);
  // enough to tell that a bar is settled
  expect(daysOf(both, PIECES.at(-1)!.id, "R", 1)).toHaveLength(2);
});
