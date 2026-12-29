// What the import needs from a notation. Each format has an adapter; this file defines what it must deliver.
import type { Score } from "../core/score/index.ts";

export type NotationReader = (text: string) => {
  score: Score;
  /** Everything that could not be taken over, one line each. */
  problems: string[];
};
