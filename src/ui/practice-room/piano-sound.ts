// What practising needs to make a sound. An adapter in src/ui/sound/ implements it.
export interface PianoSound {
  /** Sounds a key now. The first call must follow a tap, else browsers stay silent. */
  play(key: number, seconds: number): void;
  close(): void;
}
