// The pieces as the import wrote them: score and lesson.
import type { Score } from "../score/index.ts";
import data from "../../data/repertoire.json" with { type: "json" };

export type Text = Readonly<Record<"de" | "en", string>>;

export interface Lesson {
  source: string;
  /** Bars practised as one portion, in the order the app suggests them. */
  sections: readonly (readonly [from: number, to: number])[];
  title: Text;
  /** What the piece is about, in a few words. */
  summary: Text;
  /** The one sentence or two about what the learner learns here. What can be seen needs no words. */
  teaches: Text;
}

export interface Piece {
  id: string;
  /** The group on the path. */
  stage: { readonly id: string; readonly title: Text };
  score: Score;
  lesson: Lesson;
}

/** In the order of the path. */
export const PIECES = data as unknown as readonly Piece[];
export const pieceOf = (id: string): Piece | undefined => PIECES.find((piece) => piece.id === id);
