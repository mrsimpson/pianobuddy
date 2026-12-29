// How the bars of a passage are laid out in lines.
import { barTicks, type Moment, type Score } from "../../core/score/index.ts";

export interface Page {
  from: number;
  to: number;
  barsPerLine: number;
}

export const stateOf = (moment: number, current: number | null): "past" | "now" | "next" =>
  current === null || moment > current ? "next" : moment === current ? "now" : "past";

/** What a note with its name needs, in pixels. */
const ROOM = 19;

/** All bars of the passage, and how many of them share a line: fewer if they hold many notes. */
export function pageOf(score: Score, moments: readonly Moment[], width: number): Page | undefined {
  const [start, end] = [moments[0], moments.at(-1)];
  if (!start || !end) return undefined;
  const inBar = new Map<number, number>();
  for (const { bar } of moments) inBar.set(bar, (inBar.get(bar) ?? 0) + 1);
  const fit = Math.floor(width / (ROOM * Math.max(...inBar.values())));
  const barsPerLine = fit >= 4 && width >= 560 ? 4 : fit >= 2 ? 2 : 1;
  // the last note may last beyond its bar
  const last = Math.max(...end.notes.map((note) => note.start + note.length));
  return { from: start.bar, to: Math.ceil(last / barTicks(score)), barsPerLine };
}
