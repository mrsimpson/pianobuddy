// Checks the songs that come with the app and packs them for the library.
/// <reference types="node" />
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { toSong, type Collection } from "../core/library/index.ts";
import { readMusicXml } from "../core/music-xml/index.ts";
import type { Text } from "../core/repertoire/index.ts";

const DATA = join(import.meta.dirname, "../data");
export const SONGS_TARGET = join(DATA, "songs.json");
const LIST = "collections.yaml";
const EXTENSION = ".musicxml";

/** All collections, or an error with one line per problem. The titles come from the list, not from the files. */
export function importSongs(folder = join(DATA, "songs")): string {
  const list = parse(readFileSync(join(folder, LIST), "utf8")) as {
    id: string;
    title: Text;
    songs: { file: string; title: string; composer: string }[];
  }[];
  const problems: string[] = [];
  const files = new Set(readdirSync(folder).filter((file) => file !== LIST));
  const collections: Collection[] = list.map(({ id, title, songs }) => ({
    id,
    title,
    songs: songs.flatMap(({ file, title: name, composer }) => {
      if (!files.delete(file + EXTENSION)) {
        problems.push(`${LIST}: ${file}${EXTENSION} is missing`);
        return [];
      }
      const read = readMusicXml(readFileSync(join(folder, file + EXTENSION), "utf8"));
      if (typeof read !== "string") return [toSong({ ...read.score, title: name, composer })];
      problems.push(`${file}${EXTENSION}: ${read}`);
      return [];
    }),
  }));
  problems.push(...[...files].map((file) => `${file}: not in ${LIST}`));
  if (problems.length > 0) throw new Error(problems.join("\n"));
  return `${JSON.stringify(collections, null, 2)}\n`;
}
