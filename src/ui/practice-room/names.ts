// What the notes of a piece are called, and the marks on their keys.
import type { Aids } from "../../core/progress/index.ts";
import { spell, type Note, type Score } from "../../core/score/index.ts";
import { colourOf } from "./colours.ts";
import type { Mark } from "./keyboard.ts";

type Translate = (key: string, values?: Record<string, string | number>) => string;

/** B flat and A sharp are one key: the piece decides which name it has. */
export const nameIn =
  (score: Pick<Score, "flats">, t: Translate) =>
  (key: number): string =>
    t(spell(score, key).sign < 0 ? `flat-${key % 12}` : `key-${key % 12}`);

/** Middle C and the keys up to the next C have the plain name. */
export const labelIn = (score: Pick<Score, "flats">, t: Translate) => (key: number) => {
  const name = nameIn(score, t)(key);
  return key < 60 ? t("low", { key: name }) : key > 71 ? t("high", { key: name }) : name;
};

/** Notes by name, with their hand if both play. */
export function listOf(notes: readonly Note[], name: (key: number) => string, both: boolean, t: Translate): string {
  return notes.map(({ key, hand }) => (both ? t(`with-hand-${hand}`, { what: name(key) }) : name(key))).join(", ");
}

/** The keys to show: from C to C, so that the pattern of black keys shows where you are; a wide range no wider than needed. */
export function rangeOf(notes: readonly Note[]): { from: number; to: number } {
  const keys = notes.map((note) => note.key);
  const lowest = Math.min(...keys);
  const highest = Math.max(...keys);
  const c = Math.floor(lowest / 12) * 12;
  const from = highest - c > 24 ? lowest : c;
  return { from, to: highest - from > 12 ? highest : from + 12 };
}

export const markOf = ({ key, finger }: Pick<Note, "key" | "finger">, aids: Aids, fingers = aids.fingers): Mark => ({
  ...(aids.colours ? { colour: colourOf(key) } : {}),
  ...(fingers && finger ? { text: String(finger) } : {}),
});
