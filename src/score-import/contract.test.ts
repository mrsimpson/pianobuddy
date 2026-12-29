// Contract of the block Score Import: Import Pieces, and Read a Notation for each known format.
/// <reference types="node" />
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vite-plus/test";
import { momentsOf, type Score } from "../core/score/index.ts";
import { importPieces, TARGET } from "./index.ts";
import { importSongs, SONGS_TARGET } from "./songs.ts";
import { READERS } from "./notation-readers.ts";

const abc = (right: string, left: string, key = "C") =>
  `X:1\nT:T\nM:4/4\nL:1/4\nQ:1/4=80\nK:${key}\n%%score {R L}\nV:R\nV:L clef=bass\n[V:R] ${right}\n[V:L] ${left}\n`;

/** The same cases in every format: a new reader must add its own. */
const EXAMPLES: Readonly<
  Record<string, Record<"sound" | "short" | "unequal" | "sharps" | "flats" | "triplet", string>>
> = {
  ".abc": {
    sound: abc("!1!C D E2 |]", "[C,G,]4 |]"),
    short: abc("C D E |]", "C,4 |]"),
    unequal: abc("C D E F | C4 |]", "C,4 |]"),
    sharps: abc("F =F F ^c | c F2 z |]", "[^G,F,]4 | G,4 |]", "G"),
    flats: abc("B =B _E c |]", "B,,4 |]", "F"),
    triplet: abc("(3CDE F G A |]", "C,4 |]"),
  },
};

describe.each(Object.entries(READERS))("Read a Notation: %s", (format, read) => {
  const examples = EXAMPLES[format]!;

  test("returns every note with start, length, key, hand and finger", () => {
    const { score, problems } = read(examples.sound);
    expect(problems).toEqual([]);
    expect(score).toMatchObject({ title: "T", tempo: 80, meter: [4, 4], bars: 1 });
    expect(score.notes).toEqual([
      { start: 0, length: 48, key: 60, hand: "R", finger: 1 },
      { start: 48, length: 48, key: 62, hand: "R" },
      { start: 96, length: 96, key: 64, hand: "R" },
      { start: 0, length: 192, key: 48, hand: "L" },
      { start: 0, length: 192, key: 55, hand: "L" },
    ]);
  });

  test("sharps come from the signature or stand before a note; both signs hold to the end of the bar", () => {
    const { score, problems } = read(examples.sharps);
    expect(problems).toEqual([]);
    expect(score.sharps).toBe(1);
    const keys = (hand: string) => score.notes.filter((note) => note.hand === hand).map((note) => note.key);
    expect(keys("R")).toEqual([66, 65, 65, 73, 72, 66]);
    expect(keys("L").toSorted()).toEqual([54, 55, 56]);
  });

  test("flats come from the signature or stand before a note, and the piece keeps their names", () => {
    const { score, problems } = read(examples.flats);
    expect(problems).toEqual([]);
    expect(score).toMatchObject({
      sharps: -1,
      notes: [{ key: 70 }, { key: 71 }, { key: 63 }, { key: 72 }, { key: 46 }],
    });
    expect(score.flats?.toSorted((a, b) => a - b)).toEqual([3, 10]);
  });

  test("names everything it cannot take over", () => {
    expect(read(examples.short).problems).toEqual(["R, bar 1: lasts 3 quarter notes"]);
    expect(read(examples.unequal).problems).toEqual(["the right hand has 2 bars, the left hand 1"]);
    expect(read(examples.triplet).problems.join()).toMatch("triplets");
  });
});

test("the committed pieces and songs are up to date; else run: node src/score-import/index.ts", () => {
  expect(JSON.parse(readFileSync(TARGET, "utf8"))).toEqual(JSON.parse(importPieces()));
  expect(JSON.parse(readFileSync(SONGS_TARGET, "utf8"))).toEqual(JSON.parse(importSongs()));
});

test("the Ode has the notes of its table in docs/repertoire.md", () => {
  const [ode] = JSON.parse(importPieces()) as { score: Score }[];
  const keys = (hand: "R" | "L") =>
    momentsOf(ode!.score, { hands: [hand], from: 1, to: 8 }).map((moment) => moment.notes[0]!.key);
  const line = [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64];
  expect(keys("R")).toEqual([...line, 64, 62, 62, ...line, 62, 60, 60]);
  expect(keys("L")).toEqual([48, 55, 48, 55, 48, 55, 48, 55, 48]);
});

test("reports every problem with its file and imports nothing", () => {
  const folder = mkdtempSync(join(tmpdir(), "pieces-"));
  writeFileSync(join(folder, "a.abc"), abc("C D E |]", "C,4 |]"));
  writeFileSync(join(folder, "a.yaml"), "sections: [1-9]\n");
  writeFileSync(join(folder, "b.abc"), abc("C4 |]", "C,4 |]"));
  writeFileSync(join(folder, "c.mid"), "");
  expect(() => importPieces(folder)).toThrow(
    [
      "a.abc: R, bar 1: lasts 3 quarter notes",
      "a.yaml: sections must lie within bars 1-1",
      "a.yaml: the source is missing",
      "b.abc: the lesson b.yaml is missing",
      "c.mid: unknown format, known are .abc",
    ].join("\n"),
  );
});

test("a song that is missing, not listed or not readable stops the import", () => {
  const folder = mkdtempSync(join(tmpdir(), "songs-"));
  const song = (file: string) => `{ file: ${file}, title: T, composer: C }`;
  writeFileSync(
    join(folder, "collections.yaml"),
    `- { id: x, title: { de: X, en: X }, songs: [${song("a")}, ${song("b")}] }`,
  );
  writeFileSync(join(folder, "b.musicxml"), "<html></html>");
  writeFileSync(join(folder, "c.musicxml"), "");
  expect(() => importSongs(folder)).toThrow(
    ["collections.yaml: a.musicxml is missing", "b.musicxml: broken", "c.musicxml: not in collections.yaml"].join("\n"),
  );
});
