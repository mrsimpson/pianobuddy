// The songs for playing freely: the learner's own, those that come with the app, and the pieces of the path.
import songs from "../../data/songs.json" with { type: "json" };
import { PIECES, type Text } from "../repertoire/index.ts";
import type { Score } from "../score/index.ts";
import { pack, unpack } from "./music.ts";

/** A song as it is kept. `music` holds the notes, see music.ts. */
export interface Song {
  title: string;
  composer: string;
  music: string;
}
/** A song the learner loaded. */
export interface OwnSong extends Song {
  id: string;
}

export interface Collection {
  id: string;
  title: Text;
  songs: readonly Song[];
}

/** A song in the list, whose notes are read only when it is opened. */
export interface Entry {
  title: string;
  composer: string;
  /** Only of the learner's own songs, which can be renamed and deleted. */
  own?: string;
  score: () => Score | undefined;
}
/** Songs that belong together. The title of the learner's own songs and of the path is the page's to give. */
export interface Shelf {
  id: string;
  title?: string;
  entries: readonly Entry[];
}

export const COLLECTIONS = songs as readonly Collection[];

export function toSong(score: Score): Song {
  return { title: score.title, composer: score.composer, music: pack(score) };
}
export function toScore({ title, composer, music }: Song): Score | undefined {
  const notes = unpack(music);
  return notes && { ...notes, title, composer };
}

export function shelves(own: readonly OwnSong[], lang: "de" | "en"): Shelf[] {
  const entry = (song: Song): Entry => ({
    title: song.title,
    composer: song.composer,
    score: () => toScore(song),
  });
  return [
    { id: "own", entries: own.map((song) => ({ ...entry(song), own: song.id })) },
    ...COLLECTIONS.map(({ id, title, songs: all }) => ({ id, title: title[lang], entries: all.map(entry) })),
    {
      id: "path",
      entries: PIECES.map(({ lesson, score }) => ({
        title: lesson.title[lang],
        composer: score.composer,
        score: () => ({ ...score, title: lesson.title[lang] }),
      })),
    },
  ];
}
