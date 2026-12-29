// Writes a passage of the app's own model in the notation the drawing library reads.
import { barTicks, signature, spell, QUARTER, type Hand, type Note, type Score } from "../../core/score/index.ts";

export interface AbcOptions {
  hands: readonly Hand[];
  from: number;
  to: number;
  barsPerLine: number;
  fingers: boolean;
  /** Written below each note. */
  nameOf?: ((key: number) => string) | undefined;
}

const LETTERS = ["C", "", "D", "", "E", "F", "", "G", "", "A", "", "B"];
const SIGNS = { [-1]: "_", 0: "=", 1: "^" };

/** Writes signs only where the signature and the bar so far do not say them. */
function speller(score: Score) {
  const signs = signature(score.sharps);
  const inBar = new Map<number, number>();
  return (key: number): string => {
    const { white, sign } = spell(score, key);
    const isSaid = sign === (inBar.get(white) ?? signs.get(white % 12) ?? 0);
    inBar.set(white, sign);
    const name = LETTERS[white % 12]!;
    const octave = Math.floor(white / 12) - 5;
    const letter = octave > 0 ? name.toLowerCase() + "'".repeat(octave - 1) : name + ",".repeat(-octave);
    return (isSaid ? "" : SIGNS[sign]) + letter;
  };
}
/** From seven flats to seven sharps: one sharp more, or one flat less, each. */
const KEYS = ["Cb", "Gb", "Db", "Ab", "Eb", "Bb", "F", "C", "G", "D", "A", "E", "B", "F#", "C#"];

function fraction(ticks: number): string {
  let [a, b] = [ticks, QUARTER];
  while (b) [a, b] = [b, a % b];
  const [over, under] = [ticks / a, QUARTER / a];
  return `${over === 1 ? "" : over}${under === 1 ? "" : `/${under}`}`;
}

/** What one sign on the staff can last: whole notes to 32nds, some with a dot. */
const PLAIN = [192, 144, 96, 72, 48, 36, 24, 18, 12, 9, 6];
/** The same in a triplet, where three notes take the time of two. */
const TRIPLET = PLAIN.map((ticks) => (ticks * 2) / 3);
/** Splits a time that no single sign shows. */
function split(ticks: number): number[] {
  const sizes = PLAIN.includes(ticks) || ticks % 3 === 0 ? PLAIN : [...PLAIN, ...TRIPLET].toSorted((a, b) => b - a);
  const parts: number[] = [];
  for (let rest = ticks; rest > 0;) {
    const part = sizes.find((size) => size <= rest && (rest - size === 0 || rest - size >= 4)) ?? rest;
    parts.push(part);
    rest -= part;
  }
  return parts;
}
const isTriplet = (ticks: number) => ticks % 3 !== 0;

/** One sign on the staff: a chord, a part of one that lasts longer than one sign or bar can show, or a rest. */
interface Sign {
  start: number;
  length: number;
  /** Empty for a rest. */
  notes: readonly Note[];
  /** Goes on sounding from the sign before, or in the next one. */
  goesOn: boolean;
  holds: boolean;
}

function signsOf(score: Score, hand: Hand, number: number): Sign[] {
  const bar = barTicks(score);
  const [first, end] = [(number - 1) * bar, number * bar];
  const signs: Sign[] = [];
  let at = first;
  const add = (notes: readonly Note[], until: number, start: number, last: number) => {
    for (const length of split(until - at)) {
      const goesOn = notes.length > 0 && at > start;
      signs.push({ start: at, length, notes, goesOn, holds: notes.length > 0 && at + length < last });
      at += length;
    }
  };
  // a note held over from an earlier bar comes first
  for (const chord of chordsIn(score.notes.filter((note) => note.hand === hand))) {
    const { start, length } = chord[0]!;
    const last = start + length;
    if (last <= first || start >= end) continue;
    if (start > at) add([], start, 0, 0);
    add(chord, Math.min(last, end), start, last);
  }
  if (at < end) add([], end, 0, 0);
  return signs;
}

function chordsIn(notes: readonly Note[]): Note[][] {
  const chords = new Map<number, Note[]>();
  for (const note of notes) chords.set(note.start, [...(chords.get(note.start) ?? []), note]);
  return [...chords.values()];
}

/** The start of the chord of each drawn note, hand by hand in the order the library draws them. */
export function drawnOf(score: Score, hand: Hand, from: number, to: number): Note[] {
  const numbers = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return numbers.flatMap((number) => signsOf(score, hand, number).flatMap(({ notes }) => (notes[0] ? [notes[0]] : [])));
}

export function toAbc(score: Score, { hands, from, to, barsPerLine, fingers, nameOf }: AbcOptions): string {
  const bar = barTicks(score);
  // short notes share a beam within a beat; in 3/8 all of a bar do, in 6/8 half of it
  const beam = score.meter[1] === 8 ? Math.min(bar, 1.5 * QUARTER) : QUARTER;
  const voice = (hand: Hand, number: number) => {
    let music = "";
    const pitch = speller(score);
    const names: string[] = [];
    const signs = signsOf(score, hand, number);
    for (const [i, { start, length, notes, goesOn, holds }] of signs.entries()) {
      if (isTriplet(length) && !tripletsBefore(signs, i)) music += ` (3:2:${tripletsFrom(signs, i)}`;
      const lasts = fraction(isTriplet(length) ? (length * 3) / 2 : length);
      if (notes.length === 0) music += ` z${lasts} `;
      else {
        const marks = fingers && !goesOn ? notes.map((note) => (note.finger ? `!${note.finger}!` : "")).join("") : "";
        const keys = notes.map((note) => pitch(note.key)).join("");
        music += `${marks}${notes.length > 1 ? `[${keys}]` : keys}${lasts}${holds ? "-" : ""}`;
        if (length >= QUARTER || (start + length) % beam === 0) music += " ";
        if (nameOf) names.push(goesOn ? "*" : notes.map((note) => nameOf(note.key)).join("~"));
      }
    }
    return { music, names: names.join(" ") };
  };
  const lines = [
    "X:1",
    `M:${score.meter.join("/")}`,
    "L:1/4",
    `K:${KEYS[score.sharps + 7]}`,
    ...(hands.length > 1 ? ["%%score {R L}"] : []),
    ...hands.map((hand) => `V:${hand} clef=${hand === "R" ? "treble" : "bass"}`),
  ];
  for (let first = from; first <= to; first += barsPerLine) {
    const last = Math.min(to, first + barsPerLine - 1);
    const numbers = Array.from({ length: last - first + 1 }, (_, i) => first + i);
    for (const hand of hands) {
      const bars = numbers.map((number) => voice(hand, number));
      lines.push(`[V:${hand}] ${bars.map(({ music }) => music).join("| ")}${last === score.bars ? "|]" : "|"}`);
      if (nameOf) lines.push(`w: ${bars.map(({ names }) => names).join(" | ")}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

/** Whether sign `i` belongs to a group of triplets that began before it. A group ends once it fills a plain time. */
function tripletsBefore(signs: readonly Sign[], i: number): boolean {
  let open = 0;
  for (const { length } of signs.slice(0, i)) if (isTriplet(length) || open % 3 !== 0) open += length;
  return open % 3 !== 0;
}
/** How many signs the group that begins with sign `i` has. */
function tripletsFrom(signs: readonly Sign[], i: number): number {
  let sum = 0;
  for (const [count, { length }] of signs.slice(i).entries()) {
    sum += length;
    if (sum % 3 === 0) return count + 1;
  }
  return signs.length - i;
}
