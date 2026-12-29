<script setup lang="ts">
// Runs the practice of a piece: choosing a passage, playing it, and what came out. Knows instrument, view and sound
// only by its own interfaces.
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch, type Component } from "vue";
import { announce } from "@lernapps/tooling/a11y";
import type { Input, Json } from "@lernapps/app-templates/interactive";
import { handsOf, momentsIn, type Part, type Practice } from "../../core/practice/index.ts";
import type { Aids, Place, Progress } from "../../core/progress/index.ts";
import { pieceOf } from "../../core/repertoire/index.ts";
import { passageAfter, type Passage } from "../../core/learning-path/index.ts";
import { assess, hardest } from "../../core/review/index.ts";
import { firstPosition, notesOf } from "../../core/score/index.ts";
import { colourOf } from "./colours.ts";
import { asText, useFileSaver } from "../file-saver/index.ts";
import { createPlayLog, type PlayLog } from "./play-log.ts";
import NotesWindow from "./NotesWindow.vue";
import SettingsPanel from "./SettingsPanel.vue";
import type { Instrument } from "./instrument.ts";
import type { Mark } from "./keyboard.ts";
import { labelIn, listOf, markOf, nameIn, rangeOf } from "./names.ts";
import type { PianoSound } from "./piano-sound.ts";
import { usePlayer } from "./player.ts";

const props = defineProps<{
  state: Practice & { piece: string };
  lang: "de" | "en";
  t: (key: string, values?: Record<string, string | number>) => string;
  progress: Progress;
  today: number;
  aids: Aids;
  place: Place;
  /** Whether to keep a recording that the learner can save. */
  records: boolean;
  /** Shows notes, with the props of score-view.ts. */
  view: Component;
  /** A keyboard on the screen, with the props of keyboard.ts. */
  keyboard: Component;
  sound: PianoSound;
  createInstrument: (options: { keepsSeconds: number }) => Instrument;
}>();
const emit = defineEmits<{
  input: [input: Input];
  aids: [aids: Aids];
  place: [place: Place];
  records: [records: boolean];
}>();
const saveFile = useFileSaver();
const send = (name: string, value?: Json) => emit("input", { kind: "action", name, ...(value ? { value } : {}) });

/** How much of the playing a recording holds. */
const KEEPS_SECONDS = 180;
/** After a round: time to read how it went before the app goes on. */
const GO_ON_MS = 3000;
/** Fingers that land late on the last notes do not start the next round. */
const SETTLE_MS = 600;
const PARTS: readonly Part[] = ["L", "R", "B"];

const piece = computed(() => pieceOf(props.state.piece)!);
const lesson = computed(() => piece.value.lesson);
const moments = computed(() => momentsIn(piece.value.score, props.state));
/** What was heard and what the app made of it, while and after it keeps a recording. */
const log = shallowRef<PlayLog>();
const showsSettings = ref(false);
const showsSource = ref(false);
const prompt = ref<HTMLElement>();
const choice = ref<HTMLElement>();
let device = "";
onMounted(() => {
  device = navigator.userAgent;
});

const { instrument, problem, opening, demo, hush, listen, strike, playDemo, endDemo } = usePlayer({
  sound: props.sound,
  createInstrument: () => props.createInstrument({ keepsSeconds: props.records ? KEEPS_SECONDS : 0 }),
  onSounded(sounded, isOwn) {
    if (isOwn) return log.value?.add(sounded, undefined);
    // who plays on during the pause need not wait for its end
    if (goesOn.value && hasSettled()) goOn();
    void nextTick(() => {
      const before = props.state;
      if (before.phase === "playing") send("sounded", { ...sounded });
      void nextTick(() => log.value?.add(sounded, { before, after: props.state }));
    });
  },
});

const keyName = (key: number) => nameIn(piece.value.score, props.t)(key);
const keyLabel = (key: number) => labelIn(piece.value.score, props.t)(key);
const partName = (part: Part) => props.t(`part-hand-${part}`);
const barsName = (from: number, to: number) =>
  from === to ? props.t("bar", { bar: from }) : props.t("bars", { from, to });
const sectionName = ([from, to]: readonly [number, number]) =>
  from === 1 && to === piece.value.score.bars ? props.t("whole") : barsName(from, to);

const isDone = computed(() => props.state.phase === "done");
/** What stands on the page: after a round already what comes next, so that nothing moves when it begins. */
const stage = computed<Passage>(() => (isDone.value && upcoming.value) || props.state);
const stageMoments = computed(() => (isDone.value ? momentsIn(piece.value.score, stage.value) : moments.value));
const shown = computed(() => {
  if (demo.value !== undefined) return demo.value;
  if (isDone.value) return upcoming.value ? 0 : null;
  return props.state.index;
});
const now = computed(() => (shown.value === null ? undefined : stageMoments.value[shown.value]));
const missing = computed(() =>
  (now.value?.notes ?? []).filter((note) => demo.value !== undefined || !props.state.heard.includes(note.key)),
);

/** The note that was meant when the right name was played too high or too low. */
const sameName = computed(() => {
  const { slip } = props.state;
  return typeof slip === "number" ? missing.value.find((note) => (note.key - slip) % 12 === 0) : undefined;
});
const say = computed(() => {
  const { state, t } = props;
  if (opening.value) return t("beQuietShort");
  if (demo.value !== undefined) return t("listen");
  if (shown.value === null) return t("done");
  const notes = listOf(missing.value, keyName, stage.value.part === "B", t);
  if (state.slip === "unsure") return t("unsure", { notes });
  if (typeof state.slip === "number")
    return t(sameName.value ? "wrongOctave" : "wrongKey", { key: keyName(state.slip), notes });
  if (state.heard.length > 0) return t("also", { notes });
  if (shown.value === 0) return t("first", { notes });
  const before = moments.value[state.index - 1]?.notes.map((note) => note.key).join();
  return t(before === now.value?.notes.map((note) => note.key).join() ? "again-notes" : "next", { notes });
});
/** All notes of the chosen hands: the hand lies the same way in every passage. */
const notesInPiece = computed(() =>
  notesOf(piece.value.score, { hands: handsOf(stage.value.part), from: 1, to: piece.value.score.bars }),
);
const range = computed(() => rangeOf(notesInPiece.value));
const nextMarks = computed(() => {
  if (!props.aids.nextKey && demo.value === undefined) return new Map<number, Mark>();
  return new Map(missing.value.map((note) => [note.key, markOf(note, props.aids)]));
});
/** Where to lay the hands for the chosen bars. */
const handMarks = computed(() => {
  const { part, from, to } = props.state;
  const keys = handsOf(part).flatMap((hand) => [
    ...firstPosition(notesOf(piece.value.score, { hands: [hand], from, to })),
  ]);
  return new Map(keys.map(([key, finger]) => [key, markOf({ key, ...(finger ? { finger } : {}) }, props.aids, true)]));
});

const passageLevel = (part: Part, section: readonly [number, number]) =>
  assess(props.progress, props.state.piece, part, section, props.today);
const levelText = (part: Part, section: readonly [number, number]) => {
  const { level, due } = passageLevel(part, section);
  return due ? props.t("due") : props.t(`level-${level}`);
};
const worst = computed(() => hardest(props.state.result));
const verdict = computed(() => {
  const { state, t } = props;
  if (state.skipped.length > 0) return t("doneSkipped");
  if (worst.value === undefined) return t("doneClean");
  const bar = state.result.find((each) => each.bar === worst.value)!;
  return t(bar.stumbles > 0 ? "doneStumbled" : "doneMissed", { bar: bar.bar });
});
/** Said only after a round without a stumble: how far the passage is now. */
const outlook = computed(() => {
  const { part, from, to } = props.state;
  const { level } = passageLevel(part, [from, to]);
  return isClean.value && (level === "works" || level === "settled") ? props.t(`outlook-${level}`) : "";
});
const isClean = computed(() => props.state.result.every((bar) => bar.clean));
const following = computed(() => passageAfter(piece.value, props.state));
/** What comes by itself after a round: the next passage if it went well, else the same again. */
const upcoming = computed(() => {
  const { part, from, to } = props.state;
  return isClean.value ? following.value : { part, from, to };
});
const passageName = ({ part, from, to }: Passage) =>
  part === props.state.part ? barsName(from, to) : `${barsName(from, to)}, ${partName(part)}`;
const plan = computed(() => {
  if (!goesOn.value || !upcoming.value) return outlook.value;
  return isClean.value ? props.t("goOnWith", { passage: passageName(upcoming.value) }) : props.t("onceMore");
});
/** Whether the app goes on by itself; the learner can stop it. */
const goesOn = ref(false);
let goOnTimer: ReturnType<typeof setTimeout> | undefined;
let doneAt = 0;

function waitToGoOn() {
  doneAt = performance.now();
  goesOn.value = upcoming.value !== undefined;
  if (goesOn.value) goOnTimer = setTimeout(goOn, GO_ON_MS);
}
function stay() {
  clearTimeout(goOnTimer);
  goesOn.value = false;
}
const hasSettled = () => performance.now() - doneAt > SETTLE_MS;
function goOn() {
  if (upcoming.value) void begin(upcoming.value);
}

async function begin(passage?: Passage) {
  endDemo();
  stay();
  problem.value = undefined;
  if (props.place === "screen") hush();
  else if (!instrument.value) {
    const opened = await listen();
    if (!opened) return;
    log.value = props.records ? createPlayLog(opened) : undefined;
  }
  send("begin", passage && { ...passage });
}

function playOnScreen() {
  emit("place", "screen");
  void nextTick(() => begin());
}

function press(key: number, at: number) {
  if (demo.value !== undefined) return;
  strike(key);
  if (isDone.value && hasSettled()) goOn();
  void nextTick(() => send("played", { key, at: Math.round(at) }));
}

async function save() {
  if (!log.value) return;
  stay();
  const { sound, ...notes } = log.value.taken();
  const file = { version: 1, device, piece: props.state.piece, ...notes, audio: await asText(sound) };
  await saveFile("piano-buddy-aufnahme.json", JSON.stringify(file));
}

function choose(value: { part?: Part; from?: number; to?: number }) {
  send("choose", value);
}
/** The portions of the lesson, and the chosen bars if they are none of them, such as a single hard bar. */
const sections = computed(() => {
  const { from, to } = props.state;
  const all = lesson.value.sections;
  return all.some((each) => each[0] === from && each[1] === to) ? all : [[from, to] as const, ...all];
});
const sectionIndex = computed(() =>
  sections.value.findIndex(([from, to]) => from === props.state.from && to === props.state.to),
);
const sectionAt = (step: number) => sections.value[sectionIndex.value + step];
function pick(index: number) {
  const section = sections.value[index];
  if (section) choose({ from: section[0], to: section[1] });
}
const move = (step: number) => pick(sectionIndex.value + step);

function toggleSettings() {
  showsSettings.value = !showsSettings.value;
  stay();
}

function stop() {
  endDemo();
  hush();
  send("stop");
}

watch(
  () => props.state.phase,
  async (phase) => {
    if (phase !== "playing") endDemo();
    if (phase === "choose") hush();
    if (phase === "done") {
      waitToGoOn();
      announce(`${verdict.value} ${plan.value}`.trim());
    } else stay();
    await nextTick();
    (phase === "choose" ? choice : prompt).value?.focus();
  },
);
watch(
  () => props.place,
  () => {
    problem.value = undefined;
    stay();
    if (props.state.phase === "playing") void begin();
    else hush();
  },
);
watch(
  () => props.records,
  (records) => {
    // off means gone; on begins with a newly opened instrument
    if (!records) log.value = undefined;
    stay();
    hush();
    if (props.state.phase === "playing") void begin();
  },
);
watch([say, () => props.state.phase], () => {
  if (props.state.phase === "playing" && demo.value === undefined) announce(say.value);
});
onUnmounted(stay);
</script>

<template>
  <section v-if="state.phase === 'choose'" class="choose" :aria-label="lesson.title[lang]">
    <div class="top">
      <a href="#weg">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        {{ t("backToPath") }}
      </a>
      <button
        type="button"
        class="settings"
        :aria-label="t('settings')"
        :aria-expanded="showsSettings"
        @click="toggleSettings"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
          <circle cx="16" cy="7" r="3" />
          <circle cx="8" cy="17" r="3" />
        </svg>
      </button>
    </div>
    <SettingsPanel
      v-if="showsSettings"
      :aids="aids"
      :place="place"
      :records="records"
      :has-recording="log !== undefined"
      :t="t"
      @aids="emit('aids', $event)"
      @place="emit('place', $event)"
      @records="emit('records', $event)"
      @save="save"
    />
    <div class="title">
      <h2 ref="choice" tabindex="-1">{{ lesson.title[lang] }}</h2>
      <button type="button" :aria-label="t('about')" :aria-expanded="showsSource" @click="showsSource = !showsSource">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 11v6M12 7v0.5" />
        </svg>
      </button>
    </div>
    <p v-if="showsSource" class="muted source">{{ lesson.source }}</p>
    <p class="muted">{{ piece.score.composer }}</p>
    <p>{{ lesson.teaches[lang] }}</p>

    <fieldset class="hands">
      <legend class="unseen">{{ t("hands") }}</legend>
      <label v-for="part in PARTS" :key="part" :class="{ chosen: state.part === part }">
        <input type="radio" name="part" :value="part" :checked="state.part === part" @change="choose({ part })" />
        {{ t(`hand-${part}`) }}
      </label>
    </fieldset>
    <component :is="keyboard" picture names :from="range.from" :to="range.to" :marks="handMarks" :name-of="keyName" />

    <div class="sections">
      <button type="button" :aria-label="t('previousBars')" :aria-disabled="!sectionAt(-1)" @click="move(-1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <select
        :aria-label="t('whichBars')"
        :value="sectionIndex"
        @change="pick(($event.target as HTMLSelectElement).selectedIndex)"
      >
        <option v-for="(section, index) in sections" :key="section.join()" :value="index">
          {{ sectionName(section) }} ({{ levelText(state.part, section) }})
        </option>
      </select>
      <button type="button" :aria-label="t('nextBars')" :aria-disabled="!sectionAt(1)" @click="move(1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
      </button>
    </div>
    <component
      :is="view"
      :score="piece.score"
      :moments="moments"
      :current="null"
      :aids="aids"
      :name-of="keyName"
      :colour-of="colourOf"
    />

    <div class="start">
      <p v-if="opening" role="status">{{ t("beQuietShort") }}</p>
      <template v-if="problem">
        <p role="alert" class="problem">{{ t(problem) }}</p>
        <button type="button" @click="playOnScreen">{{ t("playScreen") }}</button>
      </template>
      <div class="buttons">
        <button type="button" class="main" :disabled="opening" @click="begin()">{{ t("play") }}</button>
      </div>
    </div>
  </section>

  <section
    v-else
    :class="['play', { listens: place === 'piano', adjusts: showsSettings }]"
    :aria-label="lesson.title[lang]"
  >
    <header>
      <div>
        <h2>{{ lesson.title[lang] }}</h2>
        <p class="muted">
          {{ barsName(stage.from, stage.to) }}, {{ partName(stage.part) }}
          <svg
            v-if="instrument && !opening"
            :class="['ear', { records: log }]"
            viewBox="0 0 24 24"
            role="img"
            :aria-label="t(log ? 'listeningRecords' : 'listening')"
          >
            <path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3" />
            <path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" />
          </svg>
        </p>
      </div>
      <button
        type="button"
        class="settings"
        :aria-label="t('settings')"
        :aria-expanded="showsSettings"
        @click="toggleSettings"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
          <circle cx="16" cy="7" r="3" />
          <circle cx="8" cy="17" r="3" />
        </svg>
      </button>
      <button type="button" @click="stop">{{ t("finish") }}</button>
    </header>
    <SettingsPanel
      v-if="showsSettings"
      :aids="aids"
      :place="place"
      :records="records"
      :has-recording="log !== undefined"
      :t="t"
      @aids="emit('aids', $event)"
      @place="emit('place', $event)"
      @records="emit('records', $event)"
      @save="save"
    />

    <div class="prompt">
      <p v-if="problem" role="alert" class="problem">{{ t(problem) }}</p>
      <p ref="prompt" tabindex="-1" :class="['say', { slip: state.slip !== null }]">{{ say }}</p>
    </div>
    <NotesWindow class="notes" :current="shown">
      <component
        :is="view"
        :score="piece.score"
        :moments="stageMoments"
        :current="shown"
        :aids="aids"
        :name-of="keyName"
        :colour-of="colourOf"
      />
    </NotesWindow>
    <div :class="['buttons', { waiting: isDone }]">
      <button v-if="demo === undefined" type="button" @click="playDemo(moments, () => piece.score)">
        {{ t("demo") }}
      </button>
      <button v-else type="button" @click="endDemo">{{ t("demoStop") }}</button>
      <button type="button" @click="send('begin')">{{ t("fromStart") }}</button>
      <button type="button" @click="send('skip')">{{ t("skipNote") }}</button>
    </div>
    <div class="dock">
      <div v-if="isDone" class="toast" :style="{ '--time': `${GO_ON_MS}ms` }">
        <div v-if="goesOn" class="rest"></div>
        <div class="result">
          <p>
            <strong>{{ verdict }}</strong>
            <span v-if="plan" class="muted">{{ plan }}</span>
          </p>
          <button v-if="goesOn" type="button" @click="stay">{{ t("stay") }}</button>
        </div>
        <div v-if="!goesOn" class="buttons">
          <button v-if="following" type="button" :class="{ main: isClean }" @click="begin(following)">
            {{ t("goOnWith", { passage: passageName(following) }) }}
          </button>
          <button type="button" :class="{ main: !isClean || !following }" @click="begin()">{{ t("onceMore") }}</button>
          <button
            v-if="worst !== undefined && state.from !== state.to"
            type="button"
            @click="begin({ part: state.part, from: worst, to: worst })"
          >
            {{ t("practiseBar", { bar: worst }) }}
          </button>
          <button v-if="log" type="button" @click="save">{{ t("save") }}</button>
        </div>
      </div>
      <component
        :is="keyboard"
        class="screen-keys"
        :from="range.from"
        :to="range.to"
        :marks="nextMarks"
        :wrong="typeof state.slip === 'number' ? state.slip : undefined"
        :names="aids.names"
        :name-of="keyName"
        :label-of="keyLabel"
        @press="press"
      />
    </div>
  </section>
</template>

<style scoped>
p {
  margin: 0.5rem 0;
}

h2 {
  margin: 0.25rem 0;
}

h2:focus,
.say:focus {
  outline: none;
}

.muted {
  color: var(--page-muted);
}

.title {
  display: flex;
  align-items: center;
}

.title button {
  width: 2.75rem;
  padding: 0;
  border: 0;
}

.play .settings,
.settings {
  flex: none;
  width: 2.75rem;
  padding: 0;
}

.settings svg {
  display: block;
  width: 1.5rem;
  margin: auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

.title svg {
  display: block;
  width: 1.375rem;
  margin: auto;
  fill: none;
  stroke: var(--page-muted);
  stroke-width: 2;
  stroke-linecap: round;
}

.source {
  font-size: 0.875rem;
}

/* always in reach, however many notes stand above */
.start {
  position: sticky;
  bottom: 0;
  z-index: 1;
  margin-top: 1rem;
  padding-bottom: calc(0.75rem + env(safe-area-inset-bottom));
  border-top: 1px solid var(--page-border-soft);
  background: var(--page-background);
}

.start button {
  flex: auto;
}

.start .buttons {
  margin-bottom: 0;
}

/* what gets the focus must not hide behind the buttons */
.choose :is(a, input, select, button) {
  scroll-margin-bottom: 6rem;
}

.problem {
  font-weight: 600;
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.top a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
}

.top a svg {
  width: 1.25rem;
  margin-left: -0.375rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}

fieldset {
  margin: 1.25rem 0 0.5rem;
  padding: 0;
  border: 0;
}

.hands {
  display: flex;
}

.unseen {
  position: absolute;
  clip-path: inset(50%);
}

.hands label {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-height: 2.75rem;
  margin-left: -1px;
  border: 1px solid var(--page-text);
  font-weight: 600;
}

.hands label:first-of-type {
  margin-left: 0;
  border-radius: 0.5rem 0 0 0.5rem;
}

.hands label:last-of-type {
  border-radius: 0 0.5rem 0.5rem 0;
}

.hands input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.hands label:focus-within {
  outline: 3px solid var(--page-accent);
  outline-offset: 2px;
}

.sections {
  display: flex;
  gap: 0.5rem;
  margin: 1rem 0;
}

.sections select {
  flex: 1;
  min-width: 0;
  min-height: 2.75rem;
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  background: var(--page-background);
  color: inherit;
  font: inherit;
}

.sections button {
  flex: none;
  width: 2.75rem;
  padding: 0;
}

.sections button[aria-disabled="true"] {
  opacity: 0.4;
}

.sections svg {
  display: block;
  width: 1.5rem;
  margin: auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}

.hands .chosen {
  background: var(--page-text);
  color: var(--page-background);
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.75rem 0;
}

button {
  min-height: 2.75rem;
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  background: transparent;
  color: inherit;
  font: inherit;
}

.main {
  border-color: var(--page-accent);
  background: var(--page-accent);
  color: var(--page-on-accent);
  font-weight: 600;
}

.play {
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
  gap: 0.5rem;
}

header div {
  flex: 1;
  min-width: 0;
}

header h2 {
  margin: 0;
  font-size: 1.05rem;
}

header h2,
header p {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

header p {
  margin: 0;
  font-size: 0.875rem;
}

/* room for two lines, so that the notes stay where they are */
.prompt {
  min-height: 4rem;
}

.ear {
  width: 1rem;
  vertical-align: -0.15rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

.records {
  color: var(--page-wrong);
  fill: currentColor;
}

.say {
  margin: 0.5rem 0 0.25rem;
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.25;
}

.slip {
  color: var(--page-wrong);
}

/* the keys give way first, see .listens .dock */
.notes {
  flex: 1 1 auto;
  min-height: 8rem;
}

.play .buttons {
  margin: 0.5rem 0;
}

.screen-keys {
  --keys-height: 100%;

  background: var(--page-background);
}

.dock {
  position: sticky;
  bottom: 0;
  z-index: 3;
  flex: none;
  height: clamp(8rem, 22vh, 14rem);
}

/* at a real piano these keys only show where to play, so the notes may take their room */
.listens .dock {
  flex-shrink: 1000;
  min-height: 1.5rem;
}

/* the toast covers these; they keep their place */
.waiting {
  visibility: hidden;
}

/* lies over the page, so that nothing moves when it comes and goes */
.toast {
  position: absolute;
  right: 0;
  bottom: calc(100% + 0.5rem);
  left: 0;
  box-sizing: border-box;
  max-width: 34rem;
  margin: auto;
  padding: 0.5rem 0.75rem;
  overflow: hidden;
  border: 1px solid var(--page-border);
  border-radius: 0.75rem;
  background: var(--page-surface);
  box-shadow: 0 0.25rem 1rem rgb(0 0 0 / 20%);
}

.rest {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 0.25rem;
  background: var(--page-accent);
  transform-origin: left;
  animation: run-out var(--time) linear forwards;
}

@keyframes run-out {
  to {
    transform: scaleX(0);
  }
}

.result {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.result p {
  margin: 0.25rem 0;
}

.result span {
  display: block;
}

.result button {
  flex: none;
}

/* a phone held sideways: one row for text and buttons, and the toast above the notes */
@media (height < 30rem) {
  .prompt {
    min-height: 3.75rem;
    padding-right: 21rem;
  }

  .say {
    font-size: 1.125rem;
  }

  .play > .buttons {
    position: absolute;
    top: 3.5rem;
    right: max(1rem, calc(50vw - 32rem));
  }

  .adjusts > .buttons {
    display: none;
  }

  .dock {
    height: 5rem;
  }

  .toast {
    position: fixed;
    top: 0.25rem;
    bottom: auto;
  }
}

@media (width < 30rem) {
  .sections select {
    padding-inline: 0.4rem;
  }

  .play button:not(.key) {
    padding-inline: 0.6rem;
    font-size: 0.9375rem;
  }

  .play .buttons {
    gap: 0.4rem;
  }

  header p {
    font-size: 0.8125rem;
  }
}
</style>
