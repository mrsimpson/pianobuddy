// Notes beside a recording: every attack, and what the app made of it. Shows later why a note was not recognised.
import type { Practice } from "../../core/practice/index.ts";
import type { Instrument, Recording, Sounded } from "./instrument.ts";

/** Before and after an attack; missing if the app itself sounded and did not listen. */
type Steps = { before: Practice; after: Practice } | undefined;

export interface PlayLog {
  add(sounded: Sounded, steps: Steps): void;
  /** The recording with the notes that belong to it. */
  taken(): Recording & { log: object[] };
}

const essence = ({ phase, part, from, to, index, heard, slip, passed }: Practice) => ({
  phase,
  part,
  from,
  to,
  index,
  heard,
  slip,
  passed,
});

export function createPlayLog(instrument: Instrument): PlayLog {
  const log: (Sounded & { before?: object; after?: object })[] = [];
  return {
    add(sounded, steps) {
      log.push({ ...sounded, ...(steps && { before: essence(steps.before), after: essence(steps.after) }) });
      if (log.length > 2000) log.splice(0, 1000);
    },
    taken() {
      const recording = instrument.recording();
      return { ...recording, log: log.filter(({ at }) => at >= recording.from) };
    },
  };
}
