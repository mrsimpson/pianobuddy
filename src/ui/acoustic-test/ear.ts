// What the acoustic test needs from an instrument. An adapter in src/ui/instruments/ implements it.

/** What sounded after an attack: each note's strength, the strongest being 1, and the time the answer took. */
export interface Heard {
  strengths: [note: number, strength: number][];
  ms: number;
}

export type EarProblem = "denied" | "missing" | "unsupported";

export interface Ear {
  /** Asks for access and starts to listen. Rejects with an EarError. */
  open(): Promise<void>;
  /** Listens to the quiet room; later attacks must stand out from it. */
  hearSilence(ms: number): Promise<void>;
  /** Calls back once for every attack, until closed. */
  onHeard(callback: (heard: Heard) => void): void;
  /** Everything heard since opening, as a WAV file. It never leaves the device by itself. */
  recording(): Blob;
  /** Seconds since opening: the position in the recording. */
  position(): number;
  close(): void;
}

export class EarError extends Error {
  readonly problem: EarProblem;
  constructor(problem: EarProblem) {
    super(problem);
    this.problem = problem;
  }
}
