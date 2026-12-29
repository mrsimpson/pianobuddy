<script setup lang="ts">
// The root component. Puts the parts together: progress, instrument, view and sound.
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from "vue";
import { translator } from "@lernapps/tooling/i18n";
import type { Input } from "@lernapps/app-templates/interactive";
import type { Song } from "../core/library/index.ts";
import type { State } from "../core/index.ts";
import {
  addRound,
  dayOf,
  DEFAULT_AIDS,
  fitted,
  goOnAt,
  NO_PROGRESS,
  type Aids,
  type Mode,
  type Place,
  type Progress,
} from "../core/progress/index.ts";
import { resume } from "../core/learning-path/index.ts";
import { pieceOf } from "../core/repertoire/index.ts";
import de from "../messages/de.json";
import en from "../messages/en.json";
import AcousticTest from "./acoustic-test/AcousticTest.vue";
import LibraryPage from "./library/LibraryPage.vue";
import ModeSwitch from "./mode-switch/ModeSwitch.vue";
import { readNoteFile } from "./note-files/index.ts";
import PathPage from "./path/PathPage.vue";
import { createListeningPiano, createMicrophone } from "./instruments/microphone/index.ts";
import ScreenKeys from "./instruments/screen-keys/ScreenKeys.vue";
import FreeRoom from "./practice-room/FreeRoom.vue";
import NotesPreview from "./practice-room/NotesPreview.vue";
import PracticeRoom from "./practice-room/PracticeRoom.vue";
import { createProgressStore } from "./progress-store/index.ts";
import { viewFor } from "./score-views/index.ts";
import { createComputedPiano } from "./sound/computed-piano.ts";

const props = defineProps<{ state: State; lang: string }>();
const emit = defineEmits<{ input: [input: Input] }>();

const lang = props.lang === "en" ? "en" : "de";
const translate = lang === "en" ? translator(en, "en-GB") : translator(de);
const t = (key: string, values?: Record<string, string | number>) => translate(key as keyof typeof de, values);

const devices = shallowRef<MediaDevices>();
const progress = shallowRef<Progress>(NO_PROGRESS);
const forgets = ref(false);
const today = ref(0);
const aids = computed(() => progress.value.aids ?? DEFAULT_AIDS);
const sound = createComputedPiano();
let store: ReturnType<typeof createProgressStore> | undefined;

onMounted(() => {
  devices.value = navigator.mediaDevices;
  store = createProgressStore();
  progress.value = store.load();
  today.value = dayOf(new Date());
  chooseNext();
  goBack = () => history.back();
  noteSong = () => history.pushState(null, "");
  addEventListener("popstate", leaveSong);
  const { mode } = progress.value;
  if (OVERVIEWS[props.state.view] && mode && mode !== OVERVIEWS[props.state.view]) location.replace(ROUTES[mode]);
  else rememberMode();
});
onUnmounted(() => {
  removeEventListener("popstate", leaveSong);
  sound.close();
});

/** The app opens in the half used last, whatever page the learner put on the home screen. */
const OVERVIEWS: Readonly<Partial<Record<State["view"], Mode>>> = { path: "learn", library: "free" };
const ROUTES = { learn: "#weg", free: "#frei" } as const;
function rememberMode() {
  const mode = OVERVIEWS[props.state.view];
  if (mode && mode !== progress.value.mode) keep({ ...progress.value, mode });
}
watch(() => props.state.view, rememberMode);

/** An open song is a step in the browser's history, so that its back button leads to the list. */
let goBack = () => {};
let noteSong = () => {};
const shelf = ref<string>();
function openSong({ title, composer, music }: Song) {
  noteSong();
  emit("input", { kind: "action", name: "open", value: { title, composer, music } });
}
function leaveSong() {
  if (props.state.view === "free-play") emit("input", { kind: "action", name: "close" });
}
function playFreely(input: Input) {
  if (input.kind === "action" && input.name === "close") goBack();
  else emit("input", input);
}

function keep(next: Progress) {
  progress.value = fitted(next);
  forgets.value = store?.save(progress.value) === false;
}
const setAids = (next: Aids) => keep({ ...progress.value, aids: next });

const place = computed(() => progress.value.place ?? "piano");
const setRecords = (next: boolean) => keep({ ...progress.value, records: next });
const setPlace = (next: Place) => keep({ ...progress.value, place: next });

/** Hands on what the learner does, and remembers per piece which hand and bars they are at. */
function practise(input: Input) {
  emit("input", input);
  if (input.kind !== "action" || (input.name !== "choose" && input.name !== "begin")) return;
  void nextTick(() => {
    if (props.state.view === "practice") keep(goOnAt(progress.value, props.state.piece, props.state));
  });
}

/** Opens a piece where the learner left it, a new one at its first passage. */
function chooseNext() {
  if (props.state.view !== "practice" || props.state.phase !== "choose") return;
  const piece = pieceOf(props.state.piece);
  if (!piece) return;
  const { part, from, to } = resume(progress.value, piece, today.value);
  emit("input", { kind: "action", name: "choose", value: { part, from, to } });
}
watch(() => (props.state.view === "practice" ? props.state.piece : props.state.view), chooseNext);

const result = computed(() => (props.state.view === "practice" ? props.state.result : []));
watch(result, (bars) => {
  if (props.state.view !== "practice" || bars.length === 0) return;
  today.value = dayOf(new Date());
  keep(addRound(progress.value, props.state.piece, props.state.part, bars, today.value));
});
</script>

<template>
  <AcousticTest
    v-if="state.view === 'acoustic-test'"
    class="without-footer"
    :state="state"
    :lang="lang"
    :create-ear="() => createMicrophone(devices)"
    @input="emit('input', $event)"
  />
  <PracticeRoom
    v-else-if="state.view === 'practice'"
    class="without-footer"
    :state="state"
    :lang="lang"
    :t="t"
    :progress="progress"
    :today="today"
    :aids="aids"
    :place="place"
    :records="progress.records ?? false"
    :view="viewFor(aids)"
    :keyboard="ScreenKeys"
    :sound="sound"
    :create-instrument="(options) => createListeningPiano(devices, options)"
    @input="practise"
    @aids="setAids"
    @place="setPlace"
    @records="setRecords"
  />
  <FreeRoom
    v-else-if="state.view === 'free-play'"
    class="without-footer"
    :state="state"
    :t="t"
    :aids="aids"
    :place="place"
    :view="viewFor(aids)"
    :keyboard="ScreenKeys"
    :sound="sound"
    :create-instrument="(options) => createListeningPiano(devices, options)"
    @input="playFreely"
    @aids="setAids"
    @place="setPlace"
  />
  <template v-else>
    <ModeSwitch :mode="state.view === 'library' ? 'free' : 'learn'" :t="t" />
    <p v-if="forgets" role="alert">{{ t("forgets") }}</p>
    <LibraryPage
      v-if="state.view === 'library'"
      :lang="lang"
      :t="t"
      :progress="progress"
      :shelf="shelf"
      :read-notes="readNoteFile"
      @open="openSong"
      @progress="keep"
      @shelf="shelf = $event"
    >
      <template #notes="{ score }">
        <NotesPreview :score="score" :aids="aids" :view="viewFor(aids)" :t="t" />
      </template>
    </LibraryPage>
    <PathPage v-else :lang="lang" :t="t" :progress="progress" :today="today" @aids="setAids" @progress="keep" />
  </template>
</template>

<style>
/* The page's footer, with imprint and privacy notice, belongs to the start page of the app: one link away. */
body:has(.without-footer) .page-footer {
  display: none;
}
</style>
