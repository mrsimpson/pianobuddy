// The app's own model of music. Knows no file format, device or drawing library.

export type Hand = "R" | "L";

/** Ticks per quarter note. Triplets and sixteenths stay whole numbers. */
export const QUARTER = 48;

export interface Note {
  /** Ticks from the start of the piece. */
  start: number;
  length: number;
  /** MIDI number: middle C is 60. */
  key: number;
  hand: Hand;
  /** 1 is the thumb, 5 the little finger. */
  finger?: number;
}

export interface Score {
  title: string;
  composer: string;
  /** Quarter notes per minute. */
  tempo: number;
  /** Beats per bar, and the note that counts as one beat: 4 is a quarter note. */
  meter: readonly [beats: number, unit: number];
  bars: number;
  /** Signs at the start of each line: 1 is F sharp, 2 adds C sharp; -1 is B flat, -2 adds E flat. */
  sharps: number;
  /** The black keys this piece writes with a flat, as numbers from C = 0; the others have a sharp. */
  flats?: readonly number[];
  /** Sorted by start, then by key. */
  notes: readonly Note[];
}

/** Notes that start together. */
export interface Moment {
  start: number;
  bar: number;
  notes: readonly Note[];
}

export interface Passage {
  hands: readonly Hand[];
  /** First and last bar, counted from 1. */
  from: number;
  to: number;
}

type Meter = Pick<Score, "meter">;
export const beatTicks = ({ meter }: Meter): number => (4 * QUARTER) / meter[1];
export const barTicks = (score: Meter): number => score.meter[0] * beatTicks(score);
export const barOf = (score: Meter, start: number): number => Math.floor(start / barTicks(score)) + 1;

/** In the order in which key signatures add them: F, C, G, D, A, E, B. */
const SHARPS = [5, 0, 7, 2, 9, 4, 11];
/** The white keys that the signature raises (1) or lowers (-1), as numbers from C = 0. */
export const signature = (sharps: number): ReadonlyMap<number, 1 | -1> =>
  sharps < 0
    ? new Map(SHARPS.slice(sharps).map((white) => [white, -1]))
    : new Map(SHARPS.slice(0, sharps).map((white) => [white, 1]));

const isBlack = (key: number) => [1, 3, 6, 8, 10].includes(key % 12);
/** The white key a piece writes a key with, and the sign before it. */
export function spell({ flats = [] }: Pick<Score, "flats">, key: number): { white: number; sign: 1 | 0 | -1 } {
  if (!isBlack(key)) return { white: key, sign: 0 };
  return flats.includes(key % 12) ? { white: key + 1, sign: -1 } : { white: key - 1, sign: 1 };
}

/** How long something lasts at the tempo of the piece, or at another one. */
export const secondsOf = (ticks: number, { tempo }: Pick<Score, "tempo">): number => (ticks / QUARTER) * (60 / tempo);

/** White keys from the lowest C of a MIDI keyboard on: neighbours on the staff differ by 1. */
export const staffStep = (key: number): number =>
  7 * Math.floor(key / 12) + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][key % 12]!;

/** Refuses what cannot be played: notes outside the bars or a hand that starts a note while the last one still sounds. */
export function buildScore(score: Score): Score {
  const problems: string[] = [];
  const end = score.bars * barTicks(score);
  const notes = score.notes.toSorted((a, b) => a.start - b.start || a.key - b.key);
  for (const hand of ["R", "L"] as const) {
    let sounding: Note | undefined;
    for (const note of notes.filter((each) => each.hand === hand)) {
      const where = `${hand}, bar ${barOf(score, note.start)}`;
      if (note.length <= 0 || note.start < 0 || note.start + note.length > end)
        problems.push(`${where}: outside the piece`);
      if (sounding && note.start > sounding.start && note.start < sounding.start + sounding.length) {
        problems.push(`${where}: starts before the last note ends`);
      }
      sounding = note;
    }
  }
  if (problems.length > 0) throw new Error(problems.join("\n"));
  return { ...score, notes };
}

export function notesOf(score: Score, { hands, from, to }: Passage): Note[] {
  return score.notes.filter((note) => {
    const bar = barOf(score, note.start);
    return hands.includes(note.hand) && bar >= from && bar <= to;
  });
}

/**
 * The keys under the fingers before the hand moves for the first time, with the finger if it is given. `notes` are those of
 * one hand. The hand has moved once a finger takes another key or a key gets another finger.
 */
export function firstPosition(notes: readonly Note[]): ReadonlyMap<number, number | undefined> {
  const position = new Map<number, number | undefined>();
  for (const { key, finger } of notes) {
    const known = position.get(key);
    const taken = [...position].some(([other, its]) => other !== key && its !== undefined && its === finger);
    if (taken || (known !== undefined && finger !== undefined && known !== finger)) break;
    position.set(key, finger ?? known);
  }
  return position;
}

export function momentsOf(score: Score, passage: Passage): Moment[] {
  const moments = new Map<number, Note[]>();
  for (const note of notesOf(score, passage)) moments.set(note.start, [...(moments.get(note.start) ?? []), note]);
  return [...moments].map(([start, notes]) => ({ start, bar: barOf(score, start), notes }));
}
