// Adapter: reads ABC notation into notes. Names everything it cannot take over instead of dropping it.
import abcjs from "abcjs";
import { QUARTER, signature, type Hand, type Note } from "../core/score/index.ts";
import type { NotationReader } from "./notation-reader.ts";

interface Pitch {
  /** White keys above middle C. */
  pitch: number;
  accidental?: string | null;
  startTie?: unknown;
}

interface Element {
  el_type: string;
  duration?: number;
  pitches?: Pitch[];
  rest?: { type: string };
  decoration?: string[];
  startTriplet?: number;
  gracenotes?: unknown[];
}

interface Staff {
  key?: { accidentals?: { acc: string; note: string }[] };
  meter?: { value?: { num: string; den: string }[] };
  voices?: Element[][];
}

const WHITE = [0, 2, 4, 5, 7, 9, 11];
const HANDS: readonly Hand[] = ["R", "L"];
const keyOf = (pitch: number) => 60 + 12 * Math.floor(pitch / 7) + WHITE[((pitch % 7) + 7) % 7]!;

const SHIFT: Readonly<Record<string, number>> = { sharp: 1, natural: 0, flat: -1 };

export const readAbc: NotationReader = (text) => {
  const [tune] = abcjs.parseOnly(text);
  const problems = (tune?.warnings ?? []).map(String);
  const meta = (tune?.metaText ?? {}) as { title?: string; composer?: string; tempo?: { bpm?: number } };
  const staves = (tune?.lines ?? []).map((line) => (line.staff ?? []) as unknown as Staff[]);
  const meter = staves[0]?.[0]?.meter?.value?.[0];
  const sharpsOf = (staff: Staff | undefined) =>
    (staff?.key?.accidentals ?? []).reduce((sum, { acc }) => sum + (SHIFT[acc] ?? 0), 0);
  const sharps = sharpsOf(staves[0]?.[0]);
  const signs = signature(sharps);
  const flats = new Set<number>();
  const notes: Note[] = [];
  const bars = HANDS.map((hand, index) => {
    let start = 0;
    let bar = 1;
    let barStart = 0;
    /** Sharps and naturals hold until the end of the bar. */
    let changed = new Map<number, number>();
    const full = (4 * QUARTER * Number(meter?.num ?? 4)) / Number(meter?.den ?? 4);
    const report = (what: string) => problems.push(`${hand}, bar ${bar}: ${what}`);
    for (const line of staves) {
      const staff = line[index];
      if (staff?.key?.accidentals && sharpsOf(staff) !== sharps) report("a new key is not supported yet");
      for (const element of staff?.voices?.[0] ?? []) {
        if (element.el_type === "bar") {
          if (start - barStart !== full) report(`lasts ${(start - barStart) / QUARTER} quarter notes`);
          barStart = start;
          changed = new Map();
          bar++;
        }
        if (element.el_type !== "note") continue;
        if (element.startTriplet) report("triplets are not supported yet");
        if (element.gracenotes) report("grace notes are not supported yet");
        const length = Math.round((element.duration ?? 0) * 4 * QUARTER);
        const fingers = (element.decoration ?? []).filter((each) => /^[1-5]$/.test(each)).map(Number);
        for (const [i, { pitch, accidental, startTie }] of (element.rest ? [] : (element.pitches ?? [])).entries()) {
          if (accidental) {
            if (SHIFT[accidental] === undefined) report(`${accidental} is not supported yet`);
            changed.set(pitch, SHIFT[accidental] ?? 0);
          }
          if (startTie) report("ties are not supported yet");
          const shift = changed.get(pitch) ?? signs.get(keyOf(pitch) % 12) ?? 0;
          if (shift < 0) flats.add((keyOf(pitch) + shift) % 12);
          const finger = fingers[i];
          notes.push({ start, length, key: keyOf(pitch) + shift, hand, ...(finger ? { finger } : {}) });
        }
        start += length;
      }
    }
    return bar - 1;
  });
  if (bars[0] !== bars[1]) problems.push(`the right hand has ${bars[0]} bars, the left hand ${bars[1]}`);
  if (!meter) problems.push("the metre is missing");
  if (!meta.tempo?.bpm) problems.push("the tempo is missing");
  return {
    problems,
    score: {
      title: meta.title ?? "",
      composer: meta.composer ?? "",
      tempo: meta.tempo?.bpm ?? 0,
      meter: [Number(meter?.num), Number(meter?.den)],
      bars: bars[0] ?? 0,
      sharps,
      ...(flats.size > 0 ? { flats: [...flats] } : {}),
      notes,
    },
  };
};
