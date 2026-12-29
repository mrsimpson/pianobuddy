// What practising needs from an instrument that listens. An adapter in src/ui/instruments/ implements it.

/** An attack: when it began, in milliseconds of the instrument's clock, and each note's strength, the strongest 1. */
export interface Sounded {
  at: number;
  strengths: [key: number, strength: number][];
}

export interface Recording {
  sound: Blob;
  /** Where the sound begins, in milliseconds of the instrument's clock. */
  from: number;
  /** The level of the quiet room. */
  noise: number;
}

export type InstrumentProblem = "denied" | "missing" | "unsupported";

export interface Instrument {
  /** Asks for access and starts to listen, or says why it cannot. */
  open(): Promise<InstrumentProblem | undefined>;
  /** Listens to the quiet room; later attacks must stand out from it. */
  hearSilence(ms: number): Promise<void>;
  onSounded(callback: (sounded: Sounded) => void): void;
  /** What it kept of the sound, also after closing. */
  recording(): Recording;
  close(): void;
}
