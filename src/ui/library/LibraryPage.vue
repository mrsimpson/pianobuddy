<script setup lang="ts">
// The songs for playing freely, by collection. The learner's own ones can be loaded, renamed and deleted.
import { computed, nextTick, ref } from "vue";
import { announce } from "@lernapps/tooling/a11y";
import { shelves, toSong, type Entry, type Song } from "../../core/library/index.ts";
import type { Loss } from "../../core/music-xml/index.ts";
import { addSong, removeSong, renameSong, type Progress } from "../../core/progress/index.ts";
import type { Score } from "../../core/score/index.ts";
import type { ReadNotes } from "./read-notes.ts";

const props = defineProps<{
  lang: "de" | "en";
  t: (key: string, values?: Record<string, string | number>) => string;
  progress: Progress;
  /** The collection to show; missing: all of them. */
  shelf: string | undefined;
  readNotes: ReadNotes;
}>();
const emit = defineEmits<{ open: [song: Song]; progress: [progress: Progress]; shelf: [id: string | undefined] }>();
/** Shows the first bars of notes just loaded. */
defineSlots<{ notes(props: { score: Score }): unknown }>();

const all = computed(() =>
  shelves(props.progress.songs ?? [], props.lang)
    .filter((shelf) => shelf.entries.length > 0)
    .map((shelf) => ({ ...shelf, title: shelf.title ?? props.t(`shelf-${shelf.id}`) })),
);
const chosen = computed(() => all.value.filter((shelf) => shelf.id === props.shelf));
const shown = computed(() => (chosen.value.length > 0 ? chosen.value : all.value));

function open(entry: Entry) {
  const score = entry.score();
  if (score) emit("open", toSong(score));
}

const loaded = ref<{ score: Score; losses: readonly Loss[] }>();
const title = ref("");
const problem = ref("");
const heading = ref<HTMLElement>();

async function load(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const read = await props.readNotes(file);
  input.value = "";
  loaded.value = undefined;
  problem.value = typeof read === "string" ? props.t(`notes-${read}`) : "";
  if (typeof read === "string") return announce(problem.value);
  loaded.value = read;
  title.value = read.score.title || file.name.replace(/\.\w+$/, "");
  await nextTick();
  heading.value?.focus();
}
function keepAndPlay() {
  if (!loaded.value) return;
  const song = toSong({ ...loaded.value.score, title: title.value.trim() || props.t("untitled") });
  const next = addSong(props.progress, song);
  if (!next) {
    problem.value = props.t("notes-full");
    return announce(problem.value);
  }
  emit("progress", next);
  emit("open", song);
}
function leave() {
  loaded.value = undefined;
  problem.value = "";
}

const menu = ref<HTMLDialogElement>();
const picked = ref<Entry>();
const newTitle = ref("");
const isSure = ref(false);
function pick(entry: Entry) {
  picked.value = entry;
  newTitle.value = entry.title;
  isSure.value = false;
  menu.value?.showModal();
}
function rename() {
  const name = newTitle.value.trim();
  if (picked.value?.own && name) emit("progress", renameSong(props.progress, picked.value.own, name));
  menu.value?.close();
}
function remove() {
  if (!isSure.value) {
    isSure.value = true;
    return;
  }
  if (picked.value?.own) emit("progress", removeSong(props.progress, picked.value.own));
  menu.value?.close();
}
</script>

<template>
  <section v-if="loaded" :aria-label="t('loadNotes')">
    <h2 ref="heading" tabindex="-1">{{ t("loadNotes") }}</h2>
    <label for="title">{{ t("songTitle") }}</label>
    <input id="title" v-model="title" type="text" maxlength="80" autocomplete="off" />
    <slot name="notes" :score="loaded.score"></slot>
    <p v-if="loaded.losses.length > 0" class="muted">
      {{ t("simplified", { what: loaded.losses.map((loss) => t(`loss-${loss}`)).join(", ") }) }}
    </p>
    <p v-if="problem" role="alert">{{ problem }}</p>
    <div class="buttons">
      <button type="button" class="main" @click="keepAndPlay">{{ t("keepAndPlay") }}</button>
      <button type="button" @click="leave">{{ t("cancel") }}</button>
    </div>
  </section>

  <section v-else :aria-label="t('mode-free')">
    <div class="shelves" role="group" :aria-label="t('shelves')">
      <button type="button" :aria-pressed="chosen.length === 0" @click="emit('shelf', undefined)">
        {{ t("shelf-all") }}
      </button>
      <button
        v-for="each in all"
        :key="each.id"
        type="button"
        :aria-pressed="each.id === chosen[0]?.id"
        @click="emit('shelf', each.id)"
      >
        {{ each.title }}
      </button>
    </div>
    <section v-for="each in shown" :key="each.id" :aria-labelledby="`shelf-${each.id}`">
      <h2 :id="`shelf-${each.id}`">{{ each.title }}</h2>
      <ul>
        <li v-for="(entry, index) in each.entries" :key="entry.own ?? index">
          <button type="button" class="song" @click="open(entry)">
            <strong>{{ entry.title }}</strong>
            <span class="muted">{{ entry.composer }}</span>
          </button>
          <button
            v-if="entry.own"
            type="button"
            class="more"
            :aria-label="t('change', { title: entry.title })"
            @click="pick(entry)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="5" cy="12" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="19" cy="12" r="2" />
            </svg>
          </button>
        </li>
      </ul>
    </section>
    <div class="load">
      <p v-if="problem" role="alert">{{ problem }}</p>
      <label class="main file">
        {{ t("loadNotes") }}
        <input type="file" accept=".musicxml,.mxl,.xml" @change="load" />
      </label>
    </div>
  </section>

  <dialog ref="menu" :aria-label="picked?.title">
    <form method="dialog" @submit.prevent="rename">
      <label for="new-title">{{ t("songTitle") }}</label>
      <input id="new-title" v-model="newTitle" type="text" maxlength="80" autocomplete="off" />
      <div class="buttons">
        <button type="submit" class="main">{{ t("rename") }}</button>
        <button type="button" class="delete" @click="remove">{{ t(isSure ? "deleteNow" : "delete") }}</button>
        <button type="button" @click="menu?.close()">{{ t("cancel") }}</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
h2 {
  margin: 1.25rem 0 0.25rem;
  font-size: 1.125rem;
}

h2:focus {
  outline: none;
}

.muted {
  color: var(--page-muted);
}

.shelves {
  display: flex;
  gap: 0.5rem;
  margin: 0 -1rem;
  padding: 0.25rem 1rem;
  overflow-x: auto;
  scrollbar-width: none;
}

button,
.file {
  box-sizing: border-box;
  min-height: 2.75rem;
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.shelves button {
  flex: none;
  border-radius: 1.375rem;
}

.shelves button[aria-pressed="true"] {
  border-color: var(--page-text);
  background: var(--page-text);
  color: var(--page-background);
}

ul {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
  gap: 0 1.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--page-border-soft);
}

.song {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  min-height: 3.5rem;
  padding: 0.4rem 0;
  border: 0;
  text-align: left;
  overflow-wrap: anywhere;
}

.song .muted {
  font-size: 0.875rem;
}

.more {
  flex: none;
  width: 2.75rem;
  padding: 0;
  border: 0;
}

.more svg {
  display: block;
  width: 1.5rem;
  margin: auto;
  fill: currentColor;
}

.load {
  position: sticky;
  bottom: 0;
  margin-top: 1rem;
  padding: 0.75rem 0 calc(0.75rem + env(safe-area-inset-bottom));
  background: var(--page-background);
}

.load p {
  margin: 0 0 0.5rem;
}

.main {
  border-color: var(--page-accent);
  background: var(--page-accent);
  color: var(--page-on-accent);
  font-weight: 600;
}

.file {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.file input {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
  cursor: pointer;
}

.file:focus-within {
  outline: 3px solid var(--page-accent);
  outline-offset: 2px;
}

label[for] {
  display: block;
  margin-bottom: 0.25rem;
  font-weight: 600;
}

input[type="text"] {
  box-sizing: border-box;
  width: 100%;
  min-height: 2.75rem;
  margin-bottom: 1rem;
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  background: var(--page-background);
  color: inherit;
  font: inherit;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.delete {
  color: var(--page-wrong);
}

dialog {
  box-sizing: border-box;
  width: min(28rem, calc(100vw - 2rem));
  padding: 1.25rem;
  border: 1px solid var(--page-border);
  border-radius: 0.875rem;
  background: var(--page-background);
  color: var(--page-text);
}

dialog::backdrop {
  background: rgb(15 23 42 / 45%);
}
</style>
