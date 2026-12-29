// Reads MusicXML into the app's own model. Files come from anywhere, so it simplifies what the app cannot show and says so.
import { barTicks, buildScore, QUARTER, type Hand, type Note, type Score } from "../score/index.ts";
import { all, at, parseXml, textAt, type Element } from "./xml.ts";

/** Why a file cannot be read: no MusicXML, no notes, or bars of different length. */
export type Refusal = "broken" | "empty" | "meter";
/** What the app left out or changed: grace notes, notes held under others, other instruments, uncommon rhythms. */
export type Loss = "grace" | "held" | "parts" | "rhythm";

export type Reading = { score: Score; losses: readonly Loss[] } | Refusal;

const WHITE: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const USUAL_TEMPO = 90;
/** More bars than any piece has: a file whose repeats go round in circles. */
const MOST_BARS = 2000;

interface Bar {
  length: number;
  notes: (Note & { tied: boolean })[];
  repeatStarts: boolean;
  repeatEnds: boolean;
  /** The rounds in which the bar is played; none means all. */
  rounds: readonly number[];
}

export function readMusicXml(text: string): Reading {
  const root = parseXml(text);
  if (root?.name !== "score-partwise") return "broken";
  const losses = new Set<Loss>();
  const { hands, isAll } = handsIn(all(root, "part"));
  if (!isAll) losses.add("parts");
  const measures = hands.flatMap(({ part }) => all(part, "measure"));
  const meters = new Set(
    measures.flatMap((measure) => all(measure, "attributes")).flatMap((each) => all(each, "time").map(meterOf)),
  );
  if (meters.size > 1) return "meter";
  const [beats, unit] = ([...meters][0] ?? "4/4").split("/").map(Number) as [number, number];
  if (!(beats > 0) || !(unit > 0) || !Number.isInteger(barTicks({ meter: [beats, unit] }))) return "meter";
  const meter = [beats, unit] as const;

  const laid = hands.map((each) => layOut(readBars(each, losses), barTicks({ meter })));
  const notes = (["R", "L"] as const).flatMap((hand) =>
    playable(
      laid.flatMap((each) => each.notes).filter((note) => note.hand === hand),
      losses,
    ),
  );
  if (notes.length === 0) return "empty";
  const flats = flatsIn(measures);
  const score = buildScore({
    title: textAt(root, "work", "work-title") || textAt(root, "movement-title"),
    composer:
      all(at(root, "identification"), "creator")
        .find((each) => each.attributes["type"] === "composer")
        ?.text.trim() ?? "",
    tempo: tempoOf(measures),
    meter,
    bars: Math.max(...laid.map((each) => each.bars)),
    sharps: signsOf(measures),
    ...(flats.length > 0 ? { flats } : {}),
    notes,
  });
  return { score, losses: [...losses] };
}

const meterOf = (time: Element) => `${textAt(time, "beats")}/${textAt(time, "beat-type")}`;

/** Between seven flats and seven sharps. */
function signsOf(measures: readonly Element[]): number {
  const signs = Number(textAt(measures[0], "attributes", "key", "fifths"));
  return Number.isInteger(signs) && Math.abs(signs) <= 7 ? signs : 0;
}

/** Quarter notes per minute. */
function tempoOf(measures: readonly Element[]): number {
  for (const measure of measures) {
    for (const each of [...all(measure, "direction"), ...all(measure, "sound")]) {
      const tempo = Number((each.name === "sound" ? each : at(each, "sound"))?.attributes["tempo"]);
      if (tempo > 0) return Math.min(300, Math.max(20, Math.round(tempo)));
    }
  }
  return USUAL_TEMPO;
}

interface HandPart {
  part: Element;
  /** The hand of a staff, counted from 1. */
  handOf: (staff: number) => Hand;
}

/** Which part and staff each hand plays: a piano part if there is one, else a part in the treble and one in the bass clef. */
function handsIn(parts: readonly Element[]): { hands: HandPart[]; isAll: boolean } {
  const staves = (part: Element) =>
    Math.max(...all(part, "measure").map((each) => Number(textAt(each, "attributes", "staves") || 1)), 1);
  const isBass = (part: Element) =>
    textAt(
      all(part, "measure").find((each) => at(each, "attributes", "clef"))!,
      "attributes",
      "clef",
      "sign",
    ) === "F";
  const piano = parts.find((part) => staves(part) > 1);
  if (piano) return { hands: [{ part: piano, handOf: (staff) => (staff > 1 ? "L" : "R") }], isAll: parts.length === 1 };
  const [first, second] = parts;
  if (!first) return { hands: [], isAll: true };
  const lone = (part: Element, hand: Hand): HandPart => ({ part, handOf: () => hand });
  if (second && !isBass(first) && isBass(second)) {
    return { hands: [lone(first, "R"), lone(second, "L")], isAll: parts.length === 2 };
  }
  return { hands: [lone(first, isBass(first) ? "L" : "R")], isAll: parts.length === 1 };
}

/** The smallest steps the app can draw: 32nds and triplets of sixteenths. */
function toGrid(ticks: number, losses: Set<Loss>): number {
  const [even, triplet] = [6 * Math.round(ticks / 6), 8 * Math.round(ticks / 8)];
  const nearest = Math.abs(ticks - even) <= Math.abs(ticks - triplet) ? even : triplet;
  if (Math.abs(nearest - ticks) > 0.01) losses.add("rhythm");
  return nearest;
}

function readBars({ part, handOf }: HandPart, losses: Set<Loss>): Bar[] {
  let divisions = 1;
  let rounds: readonly number[] = [];
  return all(part, "measure").map((measure) => {
    const bar: Bar = { length: 0, notes: [], repeatStarts: false, repeatEnds: false, rounds };
    let [now, chordStart] = [0, 0];
    const ticks = (value: string) => ((Number(value) || 0) * QUARTER) / divisions;
    for (const each of measure.children) {
      const length = ticks(textAt(each, "duration"));
      if (each.name === "attributes") divisions = Number(textAt(each, "divisions")) || divisions;
      else if (each.name === "backup") now -= length;
      else if (each.name === "forward") now += length;
      else if (each.name === "barline") {
        const direction = at(each, "repeat")?.attributes["direction"];
        bar.repeatStarts ||= direction === "forward";
        bar.repeatEnds ||= direction === "backward";
        const ending = at(each, "ending")?.attributes;
        if (ending?.["type"] === "start") {
          bar.rounds = rounds = (ending["number"] ?? "").split(",").map(Number).filter(Boolean);
        } else if (ending) rounds = [];
      } else if (each.name === "note") {
        if (at(each, "grace")) {
          losses.add("grace");
          continue;
        }
        const isChord = at(each, "chord") !== undefined;
        if (!isChord) {
          chordStart = now;
          now += length;
        }
        const note = noteOf(each, handOf(Number(textAt(each, "staff") || 1)));
        if (note) {
          const start = toGrid(chordStart, losses);
          bar.notes.push({ start, length: Math.max(6, toGrid(chordStart + length, losses) - start), ...note });
        }
      }
      bar.length = Math.max(bar.length, Math.round(now));
    }
    return bar;
  });
}

function noteOf(element: Element, hand: Hand): Omit<Bar["notes"][number], "start" | "length"> | undefined {
  const white = WHITE[textAt(element, "pitch", "step")];
  const octave = Number(textAt(element, "pitch", "octave") || NaN);
  const key = 12 * (octave + 1) + (white ?? NaN) + (Number(textAt(element, "pitch", "alter")) || 0);
  // a small note shows what others play; a key beyond the piano has none
  if (!Number.isInteger(key) || key < 21 || key > 108 || at(element, "cue")) return undefined;
  const finger = Number(textAt(element, "notations", "technical", "fingering"));
  return {
    key,
    hand,
    ...([1, 2, 3, 4, 5].includes(finger) ? { finger } : {}),
    tied: all(element, "tie").some((tie) => tie.attributes["type"] === "stop"),
  };
}

/** The bars in the order they are played, repeats written out. */
function inOrder(bars: readonly Bar[]): Bar[] {
  const order: Bar[] = [];
  let [first, round] = [0, 1];
  for (let i = 0; i < bars.length && order.length < MOST_BARS; i++) {
    const bar = bars[i]!;
    if (bar.repeatStarts && first !== i) [first, round] = [i, 1];
    if (bar.rounds.length > 0 && !bar.rounds.includes(round)) continue;
    order.push(bar);
    if (!bar.repeatEnds) continue;
    if (round === 1) [i, round] = [first - 1, 2];
    else [first, round] = [i + 1, 1];
  }
  return order;
}

/** Sets the bars one after the other. An upbeat ends the first bar; what a repeat splits becomes one bar again. */
function layOut(bars: readonly Bar[], full: number): { notes: Note[]; bars: number } {
  const order = inOrder(bars);
  const notes: Note[] = [];
  let now = 0;
  for (const [i, bar] of order.entries()) {
    const length = bar.length || full;
    if (i === 0 && length < full) now = full - length;
    else if (length >= full) now = full * Math.ceil(now / full);
    for (const { tied, ...note } of bar.notes) {
      const start = now + note.start;
      const held = tied && notes.findLast((each) => each.key === note.key && each.hand === note.hand);
      if (held && held.start + held.length === start) held.length += note.length;
      else notes.push({ ...note, start });
    }
    now += length;
  }
  return { notes, bars: Math.ceil(now / full) };
}

/** One hand plays one chord after the other: a note held under others ends when the next one starts. */
function playable(notes: readonly Note[], losses: Set<Loss>): Note[] {
  const chords = new Map<number, Map<number, Note>>();
  for (const note of notes.toSorted((a, b) => a.start - b.start)) {
    if (!chords.has(note.start)) chords.set(note.start, new Map());
    chords.get(note.start)!.set(note.key, note);
  }
  const starts = [...chords.keys()];
  return starts.flatMap((start, i) => {
    const chord = [...chords.get(start)!.values()];
    const longest = Math.max(...chord.map((note) => note.length));
    const length = Math.min(longest, (starts[i + 1] ?? Infinity) - start);
    if (length < longest) losses.add("held");
    return chord.map((note) => ({ ...note, length }));
  });
}

/** The black keys that the file writes more often with a flat than with a sharp. */
function flatsIn(measures: readonly Element[]): number[] {
  const votes = new Map<number, number>();
  for (const note of measures.flatMap((measure) => all(measure, "note"))) {
    const alter = Number(textAt(note, "pitch", "alter"));
    const key = ((WHITE[textAt(note, "pitch", "step")] ?? NaN) + alter + 12) % 12;
    if (alter && [1, 3, 6, 8, 10].includes(key)) votes.set(key, (votes.get(key) ?? 0) + Math.sign(alter));
  }
  return [...votes].filter(([, vote]) => vote < 0).map(([key]) => key);
}
