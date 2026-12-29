// Contract of the block Library: Offer Songs.
import { expect, test } from "vite-plus/test";
import { PIECES } from "../repertoire/index.ts";
import { COLLECTIONS, shelves, toScore, toSong } from "./index.ts";

test("a kept song brings back every note of its score", () => {
  for (const { score } of PIECES) expect(toScore(toSong(score))).toEqual(score);
});

test("a damaged song is refused", () => {
  const song = toSong(PIECES[0]!.score);
  for (const music of ["", "x", song.music.slice(0, 9), song.music.replace(/^\d+/, "0"), `${song.music}..0,`]) {
    expect(toScore({ ...song, music }), music).toBeUndefined();
  }
});

test("offers own songs, collections and the pieces of the path, each with notes", () => {
  const own = { ...toSong(PIECES[0]!.score), id: "7", title: "Mine" };
  const all = shelves([own], "de");
  expect(all.map((shelf) => shelf.id)).toEqual(["own", ...COLLECTIONS.map((each) => each.id), "path"]);
  expect(all[0]!.entries).toMatchObject([{ title: "Mine", own: "7" }]);
  expect(all.at(-1)!.entries).toHaveLength(PIECES.length);
  for (const entry of all.flatMap((shelf) => shelf.entries)) {
    expect(entry.score()?.title, entry.title).toBe(entry.title);
  }
});
