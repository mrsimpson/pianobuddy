// Adapter: the microphone as an ear for a real piano. The sound stays in memory on the device.
import { EarError, type Ear, type Heard } from "../../acoustic-test/ear.ts";
import { AttackListener } from "./attack-listener.ts";
import { wav } from "./wav.ts";

// Runs on the browser's audio thread, so that a busy page loses no sound. Averages neighbours to halve the rate.
const WORKLET = `registerProcessor("piano-ear", class extends AudioWorkletProcessor {
  process([input]) {
    const from = input[0];
    if (from) {
      const half = new Float32Array(from.length / 2);
      for (let i = 0; i < half.length; i++) half[i] = (from[2 * i] + from[2 * i + 1]) / 2;
      this.port.postMessage(half, [half.buffer]);
    }
    return true;
  }
});`;

/** An ear that also says where its recording begins, in seconds since opening, and how loud the quiet room was. */
export interface Microphone extends Ear {
  start(): number;
  noise(): number;
}

/**
 * `devices` is missing in browsers without microphone access and on pages without HTTPS. The last
 * `keepsSeconds` stay in memory, however long the learner plays.
 */
export function createMicrophone(devices: MediaDevices | undefined, { keepsSeconds = Infinity } = {}): Microphone {
  let stream: MediaStream | undefined;
  let context: AudioContext | undefined;
  let listener: AttackListener | undefined;
  let callback: ((heard: Heard) => void) | undefined;
  let quiet = false;

  const close = () => {
    stream?.getTracks().forEach((track) => track.stop());
    void context?.close();
    stream = undefined;
    context = undefined;
    callback = undefined;
  };

  return {
    async open() {
      if (!devices || typeof AudioWorkletNode === "undefined") {
        throw new EarError("unsupported");
      }
      try {
        // made for speech, these would distort the piano
        const audio = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
        stream = await devices.getUserMedia({ audio });
        context = new AudioContext();
        await context.resume();
        const url = URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" }));
        await context.audioWorklet.addModule(url);
        URL.revokeObjectURL(url);
        const heard = new AttackListener(context.sampleRate / 2, { keepsSeconds });
        listener = heard;
        const node = new AudioWorkletNode(context, "piano-ear", { numberOfOutputs: 0 });
        node.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
          const answer = heard.push(data);
          if (answer && !quiet) callback?.(answer);
        };
        context.createMediaStreamSource(stream).connect(node);
      } catch (error) {
        close();
        const name = error instanceof DOMException ? error.name : "";
        if (name === "NotAllowedError") throw new EarError("denied");
        throw new EarError(name === "NotFoundError" ? "missing" : "unsupported");
      }
    },
    async hearSilence(ms) {
      quiet = true;
      await new Promise((resolve) => setTimeout(resolve, ms));
      listener?.learnNoise(ms / 1000);
      quiet = false;
    },
    onHeard(next) {
      callback = next;
    },
    recording: () => wav(listener?.sound ?? new Float32Array(), listener?.sampleRate ?? 24_000),
    start: () => (listener ? listener.start / listener.sampleRate : 0),
    noise: () => listener?.noise ?? 0,
    position: () => (listener ? listener.length / listener.sampleRate : 0),
    close,
  };
}
