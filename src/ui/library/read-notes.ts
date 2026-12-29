// What the library needs to load notes. An adapter in src/ui/note-files/ implements it.
import type { Reading } from "../../core/music-xml/index.ts";

/** Reads a file the learner chose, or says why it cannot. */
export type ReadNotes = (file: File) => Promise<Reading>;
