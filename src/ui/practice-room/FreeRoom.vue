<script setup lang="ts">
// Plays a whole song freely: the notes follow the learner, or the app plays it. Nothing is judged.
import { computed, nextTick, onMounted, ref, watch, type Component } from "vue";
import { announce } from "@lernapps/tooling/a11y";
import type { Input, Json } from "@lernapps/app-templates/interactive";
import { partsOf, type FreePlay } from "../../core/free-play/index.ts";
import { momentsIn, type Part } from "../../core/practice/index.ts";
import type { Aids, Place } from "../../core/progress/index.ts";
import { colourOf } from "./colours.ts";
import type { Instrument } from "./instrument.ts";
import type { Mark } from "./keyboard.ts";
import { labelIn, listOf, markOf, nameIn, rangeOf } from "./names.ts";
import NotesWindow from "./NotesWindow.vue";
import type { PianoSound } from "./piano-sound.ts";
import { usePlayer } from "./player.ts";
import SettingsPanel from "./SettingsPanel.vue";

const props = defineProps<{
  state: FreePlay;
  t: (key: string, values?: Record<string, string | number>) => string;
  aids: Aids;
  place: Place;
  /** Shows notes, with the props of score-view.ts. */
  view: Component;
  /** A keyboard on the screen, with the props of keyboard.ts. */
  keyboard: Component;
  sound: PianoSound;
  createInstrument: (options: { keepsSeconds: number }) => Instrument;
}>();
const emit = defineEmits<{ input: [input: Input]; aids: [aids: Aids]; place: [place: Place] }>();
const send = (name: string, value?: Json) => emit("input", { kind: "action", name, ...(value ? { value } : {}) });

const { problem, opening, demo, hush, listen, strike, playDemo, endDemo } = usePlayer({
  sound: props.sound,
  createInstrument: () => props.createInstrument({ keepsSeconds: 0 }),
  onSounded: (sounded, isOwn) => {
    if (!isOwn) send("sounded", { ...sounded });
  },
});

const score = computed(() => props.state.score);
const moments = computed(() => momentsIn(score.value, props.state));
const shown = computed(() => demo.value ?? props.state.index);
const missing = computed(() => {
  const notes = moments.value[shown.value]?.notes ?? [];
  return demo.value === undefined ? notes.filter((note) => !props.state.heard.includes(note.key)) : notes;
});
const keyName = computed(() => nameIn(score.value, props.t));
const range = computed(() => rangeOf(moments.value.flatMap((moment) => moment.notes)));
const marks = computed(() =>
  props.aids.nextKey || demo.value !== undefined
    ? new Map(missing.value.map((note) => [note.key, markOf(note, props.aids)]))
    : new Map<number, Mark>(),
);

const parts = computed(() => partsOf(score.value));
/** Both hands play, or one of them; the last one cannot be switched off. */
const plays = (hand: Part) => props.state.part === hand || props.state.part === "B";
function flip(hand: Part) {
  if (props.state.part === hand) return;
  const other = hand === "R" ? "L" : "R";
  pause();
  send("choose", { part: props.state.part === "B" ? other : "B" });
}

const TEMPO = { step: 10, least: 20, most: 300 };
const tempo = ref(props.state.score.tempo);
const change = (by: number) => (tempo.value = Math.min(TEMPO.most, Math.max(TEMPO.least, tempo.value + by)));

function goTo(index: number) {
  const isPlaying = demo.value !== undefined;
  endDemo();
  send("goTo", { index });
  if (isPlaying) play(index);
}
function play(index = props.state.index) {
  playDemo(
    moments.value,
    () => ({ ...score.value, tempo: tempo.value }),
    () => send("goTo", { index: 0 }),
    index,
  );
}
/** The learner goes on where the app stopped. */
function pause() {
  const index = demo.value;
  if (index === undefined) return;
  endDemo();
  send("goTo", { index });
}
/** How far beside a note a tap still means it, in pixels. */
const TAP_REACH = 32;
function tap(event: MouseEvent) {
  let [nearest, distance] = [-1, TAP_REACH];
  for (const note of (event.currentTarget as Element).querySelectorAll<SVGElement>("[data-moment]")) {
    const box = note.getBoundingClientRect();
    const [x, y] = [event.clientX, event.clientY];
    const away = Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
    if (away < distance) [nearest, distance] = [Number(note.dataset["moment"]), away];
  }
  if (nearest >= 0) goTo(nearest);
}
function press(key: number, at: number) {
  pause();
  strike(key);
  void nextTick(() => send("played", { key, at: Math.round(at) }));
}

const showsSettings = ref(false);
const heading = ref<HTMLElement>();
onMounted(() => {
  heading.value?.focus();
  if (props.place === "piano") void listen();
});
watch(
  () => props.place,
  (place) => {
    problem.value = undefined;
    if (place === "piano") void listen();
    else hush();
  },
);
watch(missing, (notes) => {
  if (demo.value !== undefined) return;
  announce(props.t("next", { notes: listOf(notes, keyName.value, props.state.part === "B", props.t) }));
});
</script>

<template>
  <section :class="['room', { listens: place === 'piano' }]" :aria-label="score.title">
    <header>
      <button type="button" class="icon" :aria-label="t('backToSongs')" @click="send('close')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <div>
        <h2 ref="heading" tabindex="-1">{{ score.title }}</h2>
        <p class="muted" role="status">{{ opening ? t("beQuietShort") : score.composer }}</p>
      </div>
      <button
        type="button"
        class="icon"
        :aria-label="t('settings')"
        :aria-expanded="showsSettings"
        @click="showsSettings = !showsSettings"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
          <circle cx="16" cy="7" r="3" />
          <circle cx="8" cy="17" r="3" />
        </svg>
      </button>
    </header>
    <SettingsPanel
      v-if="showsSettings"
      :aids="aids"
      :place="place"
      :t="t"
      @aids="emit('aids', $event)"
      @place="emit('place', $event)"
    />
    <div v-if="problem" class="problem">
      <p role="alert">{{ t(problem) }}</p>
      <button type="button" @click="emit('place', 'screen')">{{ t("playScreen") }}</button>
    </div>
    <NotesWindow class="notes" :current="shown" @click="tap">
      <component
        :is="view"
        :score="score"
        :moments="moments"
        :current="shown"
        :aids="aids"
        :name-of="keyName"
        :colour-of="colourOf"
      />
    </NotesWindow>
    <div class="controls">
      <div class="group hands" role="group" :aria-label="t('hands')">
        <template v-if="parts.length > 1">
          <button
            v-for="hand in ['L', 'R'] as const"
            :key="hand"
            type="button"
            :aria-pressed="plays(hand)"
            @click="flip(hand)"
          >
            {{ t(`hand-${hand}`) }}
          </button>
        </template>
      </div>
      <button
        type="button"
        class="go"
        :disabled="opening"
        :aria-label="t(demo === undefined ? 'demo' : 'demoStop')"
        @click="demo === undefined ? play() : pause()"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path :d="demo === undefined ? 'M8 5l11 7-11 7z' : 'M7 5h4v14H7zM13 5h4v14h-4z'" />
        </svg>
      </button>
      <div class="group tempo" role="group" :aria-label="t('tempo')">
        <button type="button" :aria-label="t('slower')" @click="change(-TEMPO.step)">−</button>
        <output>
          {{ tempo }}<span>{{ t("tempo") }}</span>
        </output>
        <button type="button" :aria-label="t('faster')" @click="change(TEMPO.step)">+</button>
      </div>
    </div>
    <div class="dock">
      <component
        :is="keyboard"
        class="screen-keys"
        :from="range.from"
        :to="range.to"
        :marks="marks"
        :wrong="typeof state.slip === 'number' ? state.slip : undefined"
        :names="aids.names"
        :name-of="keyName"
        :label-of="labelIn(score, t)"
        @press="press"
      />
    </div>
  </section>
</template>

<style scoped>
.room {
  position: fixed;
  inset: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  padding: 0.5rem max(1rem, calc(50vw - 32rem)) 0;
  overflow-y: auto;
  background: var(--page-background);
}

header {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin: 0 -0.5rem 0.5rem;
}

header div {
  flex: 1;
  min-width: 0;
}

h2,
p {
  margin: 0;
}

header h2,
header p {
  min-height: 1.25rem;
  overflow: hidden;
  font-size: 0.875rem;
  line-height: 1.25rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

header h2 {
  font-size: 1.05rem;
}

h2:focus {
  outline: none;
}

.muted {
  color: var(--page-muted);
}

button {
  min-height: 2.75rem;
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.icon {
  flex: none;
  width: 2.75rem;
  padding: 0;
  border: 0;
}

svg {
  display: block;
  width: 1.5rem;
  margin: auto;
}

.icon svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.problem {
  margin-bottom: 0.5rem;
}

.problem p {
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.notes {
  flex: 1 1 auto;
  min-height: 8rem;
}

.controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.25rem;
  margin: 0.5rem 0;
}

.group {
  flex: 1 1 0;
  display: flex;
  align-items: center;
}

.hands button {
  padding: 0 0.45rem;
  border-color: var(--page-text);
  border-radius: 0.5rem 0 0 0.5rem;
  font-weight: 600;
}

.hands button + button {
  margin-left: -1px;
  border-radius: 0 0.5rem 0.5rem 0;
}

.hands button[aria-pressed="true"] {
  background: var(--page-text);
  color: var(--page-background);
}

.go {
  flex: none;
  width: 3.5rem;
  height: 3.5rem;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--page-accent);
  color: var(--page-on-accent);
}

.go:disabled {
  opacity: 0.5;
}

.go svg {
  width: 1.75rem;
  fill: currentColor;
}

.tempo {
  justify-content: flex-end;
}

.tempo button {
  flex: none;
  width: 2.75rem;
  padding: 0;
  border: 0;
  font-size: 1.5rem;
}

output {
  min-width: 2.25rem;
  font-weight: 700;
  line-height: 1.1;
  text-align: center;
}

output span {
  display: block;
  font-size: 0.75rem;
  font-weight: 400;
}

.dock {
  flex: none;
  height: clamp(8rem, 22vh, 14rem);
}

.screen-keys {
  --keys-height: 100%;

  background: var(--page-background);
}

/* at a real piano these keys only show where to play, so the notes may take their room */
.listens .dock {
  height: 4rem;
}

@media (height < 30rem) {
  .dock,
  .listens .dock {
    height: 4rem;
  }

  .controls {
    position: absolute;
    top: 0;
    right: calc(max(1rem, calc(50vw - 32rem)) + 3rem);
    gap: 1rem;
    margin: 0.25rem 0;
  }

  .group {
    flex: none;
  }

  .go {
    width: 2.75rem;
    height: 2.75rem;
  }
}
</style>
