// The envelope of a progress file: the same for any app, around data only the app understands.

const FORMAT = "lernapps-progress";
const VERSION = 1;

export interface Opened {
  /** The day of the export, as YYYY-MM-DD. */
  exported: string;
  data: unknown;
}

/** Not such a file, of another app, or of a version this one does not know. */
export type FileProblem = "broken" | "foreign" | "newer";

export const pack = (app: string, data: unknown, exported: string): string =>
  JSON.stringify({ format: FORMAT, formatVersion: VERSION, app, exported, data });

export function unpack(app: string, text: string): Opened | FileProblem {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return "broken";
  }
  if (typeof file !== "object" || file === null) return "broken";
  const { format, formatVersion, app: owner, exported, data } = file as Record<string, unknown>;
  if (format !== FORMAT || typeof formatVersion !== "number" || typeof exported !== "string") return "broken";
  if (formatVersion > VERSION) return "newer";
  return owner === app ? { exported, data } : "foreign";
}
