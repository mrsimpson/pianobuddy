// Checks the pieces in src/data/pieces and the songs in src/data/songs, and writes them to src/data/repertoire.json and
// src/data/songs.json. Run it after changing one of them:
//   node src/score-import/index.ts
/// <reference types="node" />
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { parse } from "yaml";
import { isAudible } from "../core/hearing/index.ts";
import { barOf, buildScore, notesOf } from "../core/score/index.ts";
import type { Lesson, Piece, Text } from "../core/repertoire/index.ts";
import { importSongs, SONGS_TARGET } from "./songs.ts";
import { READERS } from "./notation-readers.ts";

const DATA = join(import.meta.dirname, "../data");
/** The path: order, titles and stages of the pieces. */
const PATH = join(DATA, "../app.yaml");
export const TARGET = join(DATA, "repertoire.json");

/** All pieces, or an error with one line per problem. */
export function importPieces(folder = join(DATA, "pieces")): string {
  const { groups, routes } = parse(readFileSync(PATH, "utf8")) as {
    groups: { id: string; title: Text }[];
    routes: { id: string; title: Text; description: Text; group?: string }[];
  };
  const problems: string[] = [];
  const pieces: Piece[] = [];
  const files = readdirSync(folder).toSorted();
  for (const file of files.filter((each) => extname(each) !== ".yaml")) {
    const id = basename(file, extname(file));
    const read = READERS[extname(file)];
    if (!read) {
      problems.push(`${file}: unknown format, known are ${Object.keys(READERS).join(", ")}`);
      continue;
    }
    if (!files.includes(`${id}.yaml`)) {
      problems.push(`${file}: the lesson ${id}.yaml is missing`);
      continue;
    }
    const { score, problems: found } = read(readFileSync(join(folder, file), "utf8"));
    problems.push(...found.map((each) => `${file}: ${each}`));
    const raw = parse(readFileSync(join(folder, `${id}.yaml`), "utf8")) as Omit<
      Lesson,
      "sections" | "title" | "summary"
    > & {
      sections?: string[];
    };
    const sections = (raw.sections ?? []).map((each) => each.split("-").map(Number) as [number, number]);
    const wrong = sections.some(([from, to]) => !(from >= 1 && from <= to && to <= score.bars));
    if (sections.length === 0 || wrong) problems.push(`${id}.yaml: sections must lie within bars 1-${score.bars}`);
    if (!raw.source) problems.push(`${id}.yaml: the source is missing`);
    if (found.length > 0) continue;
    for (const { key, hand, start } of score.notes) {
      if (!isAudible(key)) problems.push(`${file}: ${hand}, bar ${barOf(score, start)}: beyond the keys the app hears`);
    }
    for (const [from, to] of sections) {
      const silent = (["R", "L"] as const).filter((hand) => notesOf(score, { hands: [hand], from, to }).length === 0);
      if (silent.length > 0) problems.push(`${id}.yaml: ${silent.join(" and ")} rests in all of bars ${from}-${to}`);
    }
    const route = routes.find((each) => each.id === id);
    const stage = groups.find((each) => each.id === route?.group);
    if (!route || !stage) {
      problems.push(`${id}: needs a route with a group in src/app.yaml`);
      continue;
    }
    try {
      pieces.push({
        id,
        stage,
        score: buildScore(score),
        lesson: { title: route.title, summary: route.description, ...raw, sections },
      });
    } catch (error) {
      problems.push(
        ...String((error as Error).message)
          .split("\n")
          .map((each) => `${file}: ${each}`),
      );
    }
  }
  if (problems.length > 0) throw new Error(problems.join("\n"));
  const place = (piece: Piece) => routes.findIndex((route) => route.id === piece.id);
  pieces.sort((a, b) => place(a) - place(b));
  return `${JSON.stringify(pieces, null, 2)}\n`;
}

if (process.argv[1] === import.meta.filename) {
  writeFileSync(TARGET, importPieces());
  writeFileSync(SONGS_TARGET, importSongs());
}
