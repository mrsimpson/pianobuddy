// What practising needs from a way to show notes. The adapters in src/ui/score-views/ are Vue components with these
// props. For each note of the bars they show, they draw one element with these attributes:
//   data-moment  the index of its moment
//   data-state   "past", "now" or "next"
// They show the whole passage, line below line. Each line, with both hands, is one element with the attribute data-line,
// so that the Practice Room can slide the current one into view.
import type { Aids } from "../../core/progress/index.ts";
import type { Moment, Score } from "../../core/score/index.ts";

export interface ScoreViewProps {
  score: Score;
  moments: readonly Moment[];
  /** Which moment is next; all before it are done. Null before playing: nothing is marked. */
  current: number | null;
  aids: Aids;
  nameOf: (key: number) => string;
  colourOf: (key: number) => string;
}
