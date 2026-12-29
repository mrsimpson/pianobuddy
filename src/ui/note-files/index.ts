// Adapter: reads MusicXML files, plain or packed (.mxl). Nothing leaves the device.
import { readMusicXml } from "../../core/music-xml/index.ts";
import type { ReadNotes } from "../library/read-notes.ts";
import { unzip } from "./unzip.ts";

/** More than any piece needs: a larger file would only block the page. */
const MOST_BYTES = 30_000_000;

export const readNoteFile: ReadNotes = async (file) => {
  try {
    if (file.size > MOST_BYTES) return "broken";
    const bytes = new Uint8Array(await file.arrayBuffer());
    const isZip = bytes[0] === 0x50 && bytes[1] === 0x4b;
    return readMusicXml(textOf(isZip ? await scoreIn(bytes) : bytes));
  } catch {
    return "broken";
  }
};

/** The packed file names its score in META-INF/container.xml. */
async function scoreIn(zip: Uint8Array): Promise<Uint8Array> {
  const files = unzip(zip, MOST_BYTES);
  const container = await files.get("META-INF/container.xml")?.();
  const named = container && /full-path\s*=\s*["']([^"']+)/.exec(textOf(container))?.[1];
  const name = named ?? [...files.keys()].find((each) => /\.(musicxml|xml)$/i.test(each) && !each.startsWith("META"));
  const score = await files.get(name ?? "")?.();
  if (!score) throw new Error("no score in the file");
  return score;
}

function textOf(bytes: Uint8Array): string {
  const isWide = (bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff);
  const encoding = isWide ? (bytes[0] === 0xff ? "utf-16le" : "utf-16be") : "utf-8";
  return new TextDecoder(encoding).decode(bytes);
}
