// Contract of the block MusicXML: Read MusicXML.
import { expect, test } from "vite-plus/test";
import { momentsOf } from "../score/index.ts";
import { readMusicXml, type Reading } from "./index.ts";

const pitch = (name: string) => {
  const [, step, alter, octave] = /^([A-G])([#b]?)(\d)$/.exec(name)!;
  const sign = { "#": 1, b: -1 }[alter!];
  return `<pitch><step>${step}</step>${sign ? `<alter>${sign}</alter>` : ""}<octave>${octave}</octave></pitch>`;
};
/** A note of `length` twelfths of a quarter; no name is a rest. */
const note = (name: string, length: number, more = "") =>
  `<note>${more.includes("<chord/>") ? "<chord/>" : ""}${name ? pitch(name) : "<rest/>"}<duration>${length}</duration>${more.replace("<chord/>", "")}</note>`;
const attributes = (more = "") =>
  `<attributes><divisions>12</divisions>${more || "<key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time>"}</attributes>`;
const part = (...bars: string[]) =>
  `<part id="P">${bars.map((bar, i) => `<measure number="${i + 1}">${bar}</measure>`).join("")}</part>`;
const file = (...parts: string[]) =>
  `<?xml version="1.0"?><!DOCTYPE score-partwise PUBLIC "x" "y"><score-partwise>
  <work><work-title>Rock &amp; Roll</work-title></work>
  <identification><creator type="composer">C</creator></identification>${parts.join("")}</score-partwise>`;
const read = (...bars: string[]) => scoreOf(readMusicXml(file(part(...bars))));
function scoreOf(reading: Reading) {
  if (typeof reading === "string") throw new Error(reading);
  return { ...reading, notes: reading.score.notes.map(({ start, length, key, hand }) => [start, length, key, hand]) };
}

test("reads title, composer, tempo, metre, chords, fingers and both staves", () => {
  const finger = "<notations><technical><fingering>1</fingering></technical></notations>";
  const { score, losses } = read(
    attributes(
      "<key><fifths>-1</fifths></key><time><beats>2</beats><beat-type>4</beat-type></time><staves>2</staves>",
    ) +
      `<direction><sound tempo="72"/></direction>` +
      note("Bb4", 24, `<staff>1</staff>${finger}`) +
      "<backup><duration>24</duration></backup>" +
      note("F3", 24, "<staff>2</staff>") +
      note("A3", 24, "<chord/><staff>2</staff>"),
  );
  expect(losses).toEqual([]);
  expect(score).toMatchObject({ title: "Rock & Roll", composer: "C", tempo: 72, meter: [2, 4], bars: 1, sharps: -1 });
  expect(score.flats).toEqual([10]);
  expect(score.notes.toSorted((a, b) => a.key - b.key)).toEqual([
    { start: 0, length: 96, key: 53, hand: "L" },
    { start: 0, length: 96, key: 57, hand: "L" },
    { start: 0, length: 96, key: 70, hand: "R", finger: 1 },
  ]);
});

test("two parts in treble and bass clef are two hands; further parts are left out and named", () => {
  const clef = (sign: string) =>
    attributes(
      `<key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>${sign}</sign></clef>`,
    );
  const [treble, bass] = [part(clef("G") + note("C5", 48)), part(clef("F") + note("C3", 48))];
  expect(scoreOf(readMusicXml(file(treble, bass))).notes).toEqual(
    expect.arrayContaining([
      [0, 192, 72, "R"],
      [0, 192, 48, "L"],
    ]),
  );
  expect(scoreOf(readMusicXml(file(treble, bass, treble))).losses).toEqual(["parts"]);
});

test("ties join notes, also across bars; triplets stay exact", () => {
  const { notes, losses } = read(
    attributes() + note("", 36) + note("C4", 12, '<tie type="start"/>'),
    note("C4", 24, '<tie type="stop"/>') + note("D4", 8) + note("E4", 8) + note("F4", 8),
  );
  expect(losses).toEqual([]);
  expect(notes).toEqual([
    [144, 144, 60, "R"],
    [288, 32, 62, "R"],
    [320, 32, 64, "R"],
    [352, 32, 65, "R"],
  ]);
});

test("repeats and their endings are written out", () => {
  const ending = (number: number, type = "start") => `<barline><ending number="${number}" type="${type}"/></barline>`;
  const back = '<barline><ending number="1" type="stop"/><repeat direction="backward"/></barline>';
  const { notes } = read(
    attributes() + note("C4", 48),
    ending(1) + note("D4", 48) + back,
    ending(2) + note("E4", 48) + ending(2, "stop"),
    note("F4", 48),
  );
  expect(notes.map(([, , key]) => key)).toEqual([60, 62, 60, 64, 65]);
});

test("an upbeat ends the first bar", () => {
  const { score } = read(attributes() + note("G4", 12), note("C5", 48));
  expect(score.bars).toBe(2);
  expect(momentsOf(score, { hands: ["R"], from: 2, to: 2 })).toMatchObject([{ start: 192 }]);
});

test("what one hand cannot show is simplified and named", () => {
  const grace = `<note><grace/>${pitch("D4")}</note>`;
  const voices = note("C4", 48) + "<backup><duration>48</duration></backup>" + note("E4", 24) + note("G4", 24);
  const { notes, losses } = read(attributes() + grace + voices);
  expect(losses.toSorted()).toEqual(["grace", "held"]);
  expect(notes.toSorted((a, b) => Number(a[2]) - Number(b[2]))).toEqual([
    [0, 96, 60, "R"],
    [0, 96, 64, "R"],
    [96, 96, 67, "R"],
  ]);
});

test("refuses what is no MusicXML, holds no notes or changes its metre", () => {
  const meter = (beats: number) =>
    attributes(`<time><beats>${beats}</beats><beat-type>4</beat-type></time>`) + note("C4", 12 * beats);
  for (const text of ["", "no xml", "<html></html>", file().replace("</work>", "")]) {
    expect(readMusicXml(text)).toBe("broken");
  }
  expect(readMusicXml(file())).toBe("empty");
  expect(readMusicXml(file(part(attributes() + note("", 48))))).toBe("empty");
  expect(readMusicXml(file(part(meter(4), meter(3))))).toBe("meter");
});
