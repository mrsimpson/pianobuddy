// What practising and playing freely share: the instrument that listens, the keys that sound, and the app playing itself.
import { onUnmounted, ref, shallowRef } from "vue";
import { secondsOf, type Moment, type Score } from "../../core/score/index.ts";
import type { Instrument, InstrumentProblem, Sounded } from "./instrument.ts";
import type { PianoSound } from "./piano-sound.ts";

const SILENCE_MS = 2000;
/** What the app itself sounds must not count as played. */
const DEAF_MS = 700;

export interface PlayerOptions {
  sound: PianoSound;
  createInstrument: () => Instrument;
  /** An attack. `isOwn` while the app itself sounds: then it says nothing about the learner. */
  onSounded: (sounded: Sounded, isOwn: boolean) => void;
}

export function usePlayer({ sound, createInstrument, onSounded }: PlayerOptions) {
  const instrument = shallowRef<Instrument>();
  const problem = ref<InstrumentProblem>();
  const opening = ref(false);
  /** The moment the app is playing itself, while it does. */
  const demo = ref<number>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let deafUntil = 0;
  const deafen = (ms: number) => (deafUntil = Math.max(deafUntil, performance.now() + ms));

  function hush() {
    instrument.value?.close();
    instrument.value = undefined;
    opening.value = false;
  }

  /** Opens the instrument and lets it hear the quiet room. Nothing if it cannot, or if the learner left meanwhile. */
  async function listen(): Promise<Instrument | undefined> {
    hush();
    problem.value = undefined;
    const next = createInstrument();
    instrument.value = next;
    opening.value = true;
    const found = await next.open();
    if (instrument.value !== next) {
      next.close();
      return undefined;
    }
    if (found) {
      hush();
      problem.value = found;
      return undefined;
    }
    await next.hearSilence(SILENCE_MS);
    if (instrument.value !== next) return undefined;
    opening.value = false;
    next.onSounded((sounded) => onSounded(sounded, performance.now() < deafUntil));
    return next;
  }

  /** Sounds a key the learner pressed on the screen. */
  function strike(key: number) {
    deafen(DEAF_MS);
    sound.play(key, 1);
  }

  /** Plays moments one after the other. Asks for the score each time, so that its tempo can change meanwhile. */
  function playDemo(moments: readonly Moment[], score: () => Score, onEnd = () => {}, index = 0) {
    const moment = moments[index];
    if (!moment) {
      endDemo();
      return onEnd();
    }
    demo.value = index;
    const lasts = (ticks: number) => secondsOf(ticks, score());
    for (const note of moment.notes) sound.play(note.key, lasts(note.length));
    const end = moments[index + 1]?.start ?? moment.start + Math.max(...moment.notes.map((note) => note.length));
    const wait = 1000 * lasts(end - moment.start);
    deafen(wait + DEAF_MS);
    timer = setTimeout(() => playDemo(moments, score, onEnd, index + 1), wait);
  }
  function endDemo() {
    clearTimeout(timer);
    demo.value = undefined;
  }

  onUnmounted(() => {
    endDemo();
    hush();
  });
  return { instrument, problem, opening, demo, hush, listen, strike, playDemo, endDemo };
}
