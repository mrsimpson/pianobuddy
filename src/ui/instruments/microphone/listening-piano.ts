// Adapter: the microphone as an instrument for practising. Keeps a recording only if asked to.
import { EarError } from "../../acoustic-test/ear.ts";
import type { Instrument } from "../../practice-room/instrument.ts";
import { createMicrophone } from "./microphone.ts";

export function createListeningPiano(devices: MediaDevices | undefined, { keepsSeconds = 0 } = {}): Instrument {
  const ear = createMicrophone(devices, { keepsSeconds });
  return {
    async open() {
      try {
        await ear.open();
        return undefined;
      } catch (error) {
        return error instanceof EarError ? error.problem : "unsupported";
      }
    },
    hearSilence: (ms) => ear.hearSilence(ms),
    onSounded(callback) {
      ear.onHeard(({ strengths, ms }) => callback({ strengths, at: Math.round(1000 * ear.position() - ms) }));
    },
    recording: () => ({ sound: ear.recording(), from: Math.round(1000 * ear.start()), noise: ear.noise() }),
    close: () => ear.close(),
  };
}
