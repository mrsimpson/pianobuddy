// What the app keeps: observations with their day, never a verdict. Format: docs/content-format.md.
import { pack, unpack, type FileProblem } from "./file.ts";
import rules from "../../data/learning-rules.json" with { type: "json" };
import { toScore, type OwnSong, type Song } from "../library/index.ts";
import type { BarResult, Part } from "../practice/index.ts";

/** One day of practice of a bar. `tempo` is 0 while the app waits for the learner. */
export type Day = readonly [
  day: number,
  rounds: number,
  cleanInARow: number,
  stumbles: number,
  misses: number,
  tempo: number,
];

export interface Aids {
  staves: boolean;
  bars: boolean;
  colours: boolean;
  names: boolean;
  fingers: boolean;
  nextKey: boolean;
}

/** Where the learner plays: a piano the microphone listens to, or the keys on the screen. */
export const PLACES = ["piano", "screen"] as const;
export type Place = (typeof PLACES)[number];

/** The two halves of the app: the path of pieces, and playing freely. */
export const MODES = ["learn", "free"] as const;
export type Mode = (typeof MODES)[number];

type Bars = Readonly<Record<string, readonly Day[]>>;

export interface Last {
  part: Part;
  from: number;
  to: number;
}

export interface Progress {
  v: 1;
  /** Missing until the learner chose. */
  aids?: Aids;
  /** Missing until the learner changed it: a piano. */
  place?: Place;
  /** Whether to keep a recording that the learner can save. Missing until the learner changed it: no. */
  records?: boolean;
  /** Where the app opens. Missing until the learner played freely: the path. */
  mode?: Mode;
  /** The songs the learner loaded, in the order they came. */
  songs?: readonly OwnSong[];
  /** Per piece the passage to go on with. The piece practised last stands last. */
  last?: Readonly<Record<string, Last>>;
  scores: Readonly<Record<string, Readonly<Partial<Record<Part, Bars>>>>>;
}

export const NO_PROGRESS: Progress = { v: 1, scores: {} };
export const DEFAULT_AIDS: Aids = {
  staves: true,
  bars: false,
  colours: false,
  names: true,
  fingers: false,
  nextKey: true,
};

export const daysOf = (progress: Progress, piece: string, part: Part, bar: number): readonly Day[] =>
  progress.scores[piece]?.[part]?.[bar] ?? [];

/** The day on the learner's own calendar, counted from 1970-01-01. */
export const dayOf = (now: Date): number =>
  Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);

/** Adds a finished round. */
export function addRound(
  progress: Progress,
  piece: string,
  part: Part,
  result: readonly BarResult[],
  today: number,
): Progress {
  const bars: Record<string, readonly Day[]> = { ...progress.scores[piece]?.[part] };
  for (const { bar, stumbles, misses, clean } of result) {
    const days = bars[bar] ?? [];
    const last = days.at(-1);
    const [, rounds, row, stumbled, missed] = last?.[0] === today ? last : [today, 0, 0, 0, 0];
    const day: Day = [today, rounds + 1, clean ? row + 1 : 0, stumbled + stumbles, missed + misses, 0];
    bars[bar] = newest([...days.filter((each) => each[0] !== today), day]);
  }
  return withBars(progress, piece, part, bars);
}

/** Notes where to go on with a piece. */
export function goOnAt(progress: Progress, piece: string, { part, from, to }: Last): Progress {
  const { [piece]: _, ...others } = progress.last ?? {};
  return { ...progress, last: { ...others, [piece]: { part, from, to } } };
}

/** The piece practised last. */
export const lastPiece = (progress: Progress): string | undefined => Object.keys(progress.last ?? {}).at(-1);

/** The learner's own songs may take this many characters, so that there is always room to learn. */
const MOST_FOR_SONGS = 20_000;

/** Adds a song at the front, or returns nothing if there is no room for it. */
export function addSong(progress: Progress, song: Song): Progress | undefined {
  const songs = progress.songs ?? [];
  const id = String(1 + Math.max(0, ...songs.map((each) => Number(each.id) || 0)));
  const all = [{ ...song, id }, ...songs];
  return JSON.stringify(all).length <= MOST_FOR_SONGS ? { ...progress, songs: all } : undefined;
}
export const renameSong = (progress: Progress, id: string, title: string): Progress => ({
  ...progress,
  songs: (progress.songs ?? []).map((song) => (song.id === id ? { ...song, title } : song)),
});
export const removeSong = (progress: Progress, id: string): Progress => ({
  ...progress,
  songs: (progress.songs ?? []).filter((song) => song.id !== id),
});

/** Brings two devices together. Settings of `mine` win. */
export function merge(mine: Progress, theirs: Progress): Progress {
  let merged: Progress = { ...theirs, ...mine };
  if (theirs.last) {
    merged = { ...merged, last: theirs.last };
    for (const [piece, last] of Object.entries(mine.last ?? {})) merged = goOnAt(merged, piece, last);
  }
  for (const { id: _, ...song } of (mine.songs && theirs.songs?.toReversed()) || []) {
    const isKnown = merged.songs?.some((each) => each.title === song.title && each.music === song.music);
    if (!isKnown) merged = addSong(merged, song) ?? merged;
  }
  for (const [piece, parts] of Object.entries(theirs.scores)) {
    for (const [part, theirBars] of Object.entries(parts) as [Part, Bars][]) {
      const bars: Record<string, readonly Day[]> = { ...mine.scores[piece]?.[part] };
      for (const [bar, days] of Object.entries(theirBars)) bars[bar] = mergeDays(bars[bar] ?? [], days);
      merged = withBars(merged, piece, part, bars);
    }
  }
  return merged;
}

/** The platform keeps 100 kB, at two bytes per character. */
const MOST_CHARACTERS = 45_000;

/** Makes progress fit into the browser: the pieces not practised for longest keep only their last two days per bar, at last one. */
export function fitted(progress: Progress): Progress {
  const recent = Object.keys(progress.last ?? {});
  const oldestFirst = Object.keys(progress.scores).toSorted((a, b) => recent.indexOf(a) - recent.indexOf(b));
  let smaller = progress;
  for (const kept of [2, 1]) {
    for (const piece of oldestFirst) {
      if (JSON.stringify(smaller).length <= MOST_CHARACTERS) return smaller;
      for (const [part, bars] of Object.entries(smaller.scores[piece] ?? {}) as [Part, Bars][]) {
        const fewer = Object.entries(bars).map(([bar, days]) => [bar, days.slice(-kept)]);
        smaller = withBars(smaller, piece, part, Object.fromEntries(fewer) as Bars);
      }
    }
  }
  return smaller;
}

/** Of a day that both practised, the one with more rounds stays. */
function mergeDays(mine: readonly Day[], theirs: readonly Day[]): readonly Day[] {
  const days = new Map(mine.map((day) => [day[0], day]));
  for (const day of theirs) if (day[1] > (days.get(day[0])?.[1] ?? 0)) days.set(day[0], day);
  return newest([...days.values()]);
}

const newest = (days: readonly Day[]): readonly Day[] => days.toSorted((a, b) => a[0] - b[0]).slice(-rules.keptDays);

const withBars = (progress: Progress, piece: string, part: Part, bars: Bars): Progress => ({
  ...progress,
  scores: { ...progress.scores, [piece]: { ...progress.scores[piece], [part]: bars } },
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isDay = (value: unknown): boolean =>
  Array.isArray(value) && value.length === 6 && value.every((each) => Number.isInteger(each) && each >= 0);
const isLast = (value: unknown): boolean =>
  isRecord(value) &&
  ["R", "L", "B"].includes(value["part"] as string) &&
  [value["from"], value["to"]].every((bar) => Number.isInteger(bar) && (bar as number) >= 1);
const isSong = (value: unknown): boolean =>
  isRecord(value) &&
  [value["id"], value["title"], value["composer"], value["music"]].every((each) => typeof each === "string") &&
  toScore(value as unknown as Song) !== undefined;
const isAids = (value: unknown): boolean =>
  isRecord(value) && Object.keys(DEFAULT_AIDS).every((name) => typeof value[name] === "boolean");

/**
 * The app's id in the catalog: the owner of its files and the prefix of its storage. It stays "piano", the first name of
 * the repo, so that nobody loses progress.
 */
export const APP = "piano";

/** The text of a file that `readFile` accepts. `exported` is the day as YYYY-MM-DD. */
export const writeFile = (progress: Progress, exported: string): string => pack(APP, progress, exported);

export function readFile(text: string): { exported: string; progress: Progress } | FileProblem {
  const opened = unpack(APP, text);
  if (typeof opened === "string") return opened;
  return isProgress(opened.data) ? { exported: opened.exported, progress: opened.data } : "broken";
}

/** Whether `value` is progress this version can read. Fields it does not know are allowed and kept. */
export function isProgress(value: unknown): value is Progress {
  if (!isRecord(value) || value["v"] !== 1 || !isRecord(value["scores"])) return false;
  if (value["aids"] !== undefined && !isAids(value["aids"])) return false;
  if (value["last"] !== undefined && !(isRecord(value["last"]) && Object.values(value["last"]).every(isLast)))
    return false;
  if (value["records"] !== undefined && typeof value["records"] !== "boolean") return false;
  if (value["songs"] !== undefined && !(Array.isArray(value["songs"]) && value["songs"].every(isSong))) return false;
  if (value["mode"] !== undefined && !MODES.some((mode) => mode === value["mode"])) return false;
  if (value["place"] !== undefined && !PLACES.some((place) => place === value["place"])) return false;
  return Object.values(value["scores"]).every(
    (parts) =>
      isRecord(parts) &&
      Object.values(parts).every(
        (bars) =>
          isRecord(bars) &&
          Object.values(bars).every((days) => Array.isArray(days) && days.length > 0 && days.every(isDay)),
      ),
  );
}
