// Adapter: computes piano tones from overtones. High overtones fade first, as on a string.
import type { PianoSound } from "../practice-room/piano-sound.ts";

const OVERTONES = [1, 0.5, 0.28, 0.16, 0.1, 0.06];
const LOUDNESS = 0.22;

export function createComputedPiano(): PianoSound {
  let context: AudioContext | undefined;
  return {
    play(key, seconds) {
      if (typeof AudioContext === "undefined") return;
      context ??= new AudioContext();
      void context.resume();
      const now = context.currentTime;
      const frequency = 440 * 2 ** ((key - 69) / 12);
      const out = context.createGain();
      out.gain.setValueAtTime(LOUDNESS, now + seconds);
      out.gain.linearRampToValueAtTime(0, now + seconds + 0.15);
      out.connect(context.destination);
      OVERTONES.forEach((share, i) => {
        const tone = context!.createOscillator();
        const gain = context!.createGain();
        tone.frequency.value = frequency * (i + 1);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(share, now + 0.006);
        gain.gain.setTargetAtTime(0, now + 0.006, 1.1 / (1 + i / 2));
        tone.connect(gain).connect(out);
        tone.start(now);
        tone.stop(now + seconds + 0.2);
      });
    },
    close() {
      void context?.close();
      context = undefined;
    },
  };
}
