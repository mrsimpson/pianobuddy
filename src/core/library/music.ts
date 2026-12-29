// Writes the notes of a song as short text, because the browser keeps little. Format: docs/content-format.md.
import { buildScore, type Note, type Score } from "../score/index.ts";

type Music = Omit<Score, "title" | "composer">;

const BASE = 36;
const HANDS = { ",": "R", ";": "L" } as const;

/** The head, then per note: ticks since the note before, length (left out if as before), key, finger, and "," or ";". */
export function pack({ tempo, meter, bars, sharps, flats = [], notes }: Music): string {
  let [start, length] = [0, 0];
  const words = notes.map((note) => {
    const since = note.start === start ? "" : (note.start - start).toString(BASE);
    const lasts = note.length === length ? "" : note.length.toString(BASE);
    ({ start, length } = note);
    return `${since}.${lasts}.${note.key.toString(BASE)}${note.finger ? `.${note.finger}` : ""}${note.hand === "R" ? "," : ";"}`;
  });
  return `${[tempo, ...meter, bars, sharps].join(" ")} ${flats.join(".")}|${words.join("")}`;
}

/** Nothing if the text is damaged. */
export function unpack(text: string): Music | undefined {
  const [head = "", body = ""] = text.split("|");
  const [tempo, beats, unit, bars, sharps, flats] = head.split(" ");
  const notes: Note[] = [];
  let [start, length] = [0, 0];
  for (const [word, hand] of body.matchAll(/[^,;]*([,;])/g)) {
    const [since, lasts, key, finger] = word.slice(0, -1).split(".");
    start += since ? parseInt(since, BASE) : 0;
    length = lasts ? parseInt(lasts, BASE) : length;
    const which = HANDS[hand as keyof typeof HANDS];
    notes.push({ start, length, key: parseInt(key ?? "", BASE), hand: which, ...(finger ? { finger: +finger } : {}) });
  }
  const numbers = [tempo, beats, unit, bars, sharps].map(Number);
  const sound = notes.every((note) => note.key >= 21 && note.key <= 108 && note.start >= 0 && note.length > 0);
  if (notes.length === 0 || !sound || !numbers.every(Number.isInteger)) return undefined;
  if (numbers.slice(0, 4).some((each) => each <= 0) || Math.abs(numbers[4]!) > 7) return undefined;
  try {
    return buildScore({
      title: "",
      composer: "",
      tempo: numbers[0]!,
      meter: [numbers[1]!, numbers[2]!],
      bars: numbers[3]!,
      sharps: numbers[4]!,
      ...(flats ? { flats: flats.split(".").map(Number) } : {}),
      notes,
    });
  } catch {
    return undefined;
  }
}
