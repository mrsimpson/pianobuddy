<script setup lang="ts">
// The acoustic test: shows the keys to press, passes on what the ear heard, and shows the result.
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from "vue";
import { announce } from "@lernapps/tooling/a11y";
import { translator } from "@lernapps/tooling/i18n";
import type { Input, Json } from "@lernapps/app-templates/interactive";
import { evaluate, MOMENTS, PARTS, RANGE, type State } from "../../core/acoustic-test/index.ts";
import de from "../../messages/de.json";
import en from "../../messages/en.json";
import { EarError, type Ear, type Heard } from "./ear.ts";
import Keyboard from "./Keyboard.vue";
import { asText, useFileSaver } from "../file-saver/index.ts";

const props = defineProps<{ state: State; lang: string; createEar: () => Ear }>();
const emit = defineEmits<{ input: [input: Input] }>();
const t = props.lang === "en" ? translator(en, "en-GB") : translator(de);
const saveFile = useFileSaver();
const send = (name: string, value?: Json) => emit("input", { kind: "action", name, ...(value ? { value } : {}) });

const SILENCE_MS = 3000;
const problem = ref<string>();
const opening = ref(false);
const prompt = ref<HTMLElement>();
const ear = shallowRef<Ear>();
let device = "";
onMounted(() => {
  device = navigator.userAgent;
});
/** When each moment was shown and what was heard, in seconds of the recording; goes into the saved file. */
const log: { moment: number; at: number; heard: Heard | null }[] = [];

const moment = computed(() => MOMENTS[props.state.index]);
const plays = MOMENTS.filter((each) => each.keys.length > 0).length;
const result = computed(() => evaluate(props.state.results));
const last = computed(() => props.state.results.at(-1));

const partName = (part: string) => t(`part-${part}` as keyof typeof de);

const keyName = (note: number) => t(`key-${note % 12}` as keyof typeof de);
function nameOf(note: number): string {
  const place = note < 60 ? "low" : note < 72 ? "middle" : "high";
  return t(place, { key: keyName(note) });
}
const listOf = (notes: readonly number[]) => notes.map(nameOf).join(", ");

const instruction = computed(() => {
  const now = moment.value;
  if (!now) return "";
  if (now.keys.length === 0) return t("beQuiet");
  const keys = listOf(now.keys);
  if (now.held.length > 0) return t("pressWhileHolding", { keys, held: listOf(now.held) });
  if (now.part === "hold") return t("pressAndHold", { keys });
  if (now.keys.length === 1) return t("press", { keys });
  // three keys are a chord for one hand; else the highest key is the right hand's
  if (now.keys.length === 3) return t("pressTogether", { keys });
  return t("pressBothHands", { left: listOf(now.keys.slice(0, -1)), right: listOf(now.keys.slice(-1)) });
});

const hint = computed(() => {
  if (moment.value?.part === "hold") return t("hintHold");
  return (moment.value?.keys.length ?? 0) > 1 ? t("hintTogether") : "";
});

async function begin() {
  problem.value = undefined;
  opening.value = true;
  ear.value?.close();
  const next = props.createEar();
  try {
    await next.open();
  } catch (error) {
    problem.value = t(error instanceof EarError ? error.problem : "unsupported");
    return;
  } finally {
    opening.value = false;
  }
  ear.value = next;
  log.length = 0;
  next.onHeard((heard) => {
    if (props.state.phase !== "playing" || !moment.value?.keys.length) return;
    log.push({ moment: props.state.index, at: next.position(), heard });
    send("heard", { strengths: heard.strengths, ms: heard.ms });
  });
  send("start");
  await nextTick();
  prompt.value?.focus();
  await next.hearSilence(SILENCE_MS);
  if (ear.value === next) send("silent");
}

function skip() {
  log.push({ moment: props.state.index, at: ear.value?.position() ?? 0, heard: null });
  send("skip");
}

function stop() {
  ear.value?.close();
  ear.value = undefined;
  send("stop");
}

async function save() {
  if (!ear.value) return;
  const notes = {
    version: 1,
    device,
    moments: MOMENTS,
    log,
    results: props.state.results,
    audio: await asText(ear.value.recording()),
  };
  await saveFile("akustik-test.json", JSON.stringify(notes));
}

watch(
  () => [props.state.phase, props.state.index] as const,
  ([phase]) => {
    if (phase === "playing") announce(instruction.value);
    if (phase === "done") {
      ear.value?.close(); // the recording stays until the next run
      announce(`${t("done")} ${t(`verdict-${result.value.verdict}`)}`);
    }
  },
);
onUnmounted(() => ear.value?.close());
</script>

<template>
  <section class="test" :aria-label="t('title')">
    <template v-if="state.phase === 'intro'">
      <p>
        <a href="#weg">{{ t("backToPath") }}</a>
      </p>
      <p>{{ t("intro") }}</p>
      <ul>
        <li>{{ t("introPlace") }}</li>
        <li>{{ t("introMiddle") }}</li>
        <li>{{ t("introNames") }}</li>
        <li>{{ t("introPrivate") }}</li>
      </ul>
      <Keyboard :from="48" :to="79" :press="[60]" :hold="[]" :name-of="keyName" />
      <p v-if="problem" role="alert" class="problem">{{ problem }}</p>
      <button type="button" class="main" :disabled="opening" @click="begin">{{ t("begin") }}</button>
    </template>

    <template v-else-if="state.phase === 'playing' && moment">
      <p class="where">
        {{ t("part", { number: PARTS.indexOf(moment.part) + 1, count: PARTS.length, name: partName(moment.part) }) }}
        <span v-if="moment.keys.length">· {{ t("moment", { number: state.index, count: plays }) }}</span>
      </p>
      <p v-if="last" class="last">
        {{ t(last.confirmed ? "lastHeard" : last.attack ? "lastUnsure" : "lastMissed") }}
      </p>
      <p ref="prompt" class="prompt" tabindex="-1">{{ instruction }}</p>
      <Keyboard :from="RANGE[0]!" :to="RANGE.at(-1)!" :press="moment.keys" :hold="moment.held" :name-of="keyName" />
      <p v-if="moment.keys.length">{{ hint }} {{ t("stuck") }}</p>
      <div class="buttons">
        <button v-if="moment.keys.length" type="button" @click="skip">{{ t("skip") }}</button>
        <button v-if="last" type="button" @click="send('again')">{{ t("again") }}</button>
        <button type="button" @click="stop">{{ t("stop") }}</button>
      </div>
    </template>

    <template v-else>
      <p class="prompt">{{ t("done") }} {{ t(`verdict-${result.verdict}`) }}</p>
      <p>{{ t("confirmed", { count: result.all.confirmed, total: result.all.moments }) }}</p>
      <details>
        <summary>{{ t("details") }}</summary>
        <p v-if="result.all.asked">{{ t("wrong", { count: result.all.wrong, total: result.all.asked }) }}</p>
        <p v-if="result.all.octavesAsked">
          {{ t("wrongOctaves", { count: result.all.octavesWrong, total: result.all.octavesAsked }) }}
        </p>
        <p v-if="result.medianMs !== null">{{ t("speed", { ms: result.medianMs }) }}</p>
        <table>
          <thead>
            <tr>
              <th scope="col">{{ t("columnPart") }}</th>
              <th scope="col">{{ t("columnConfirmed") }}</th>
              <th scope="col">{{ t("columnWrong") }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="part in result.parts" :key="part.part">
              <th scope="row">{{ partName(part.part) }}</th>
              <td>{{ t("of", { count: part.confirmed, total: part.moments }) }}</td>
              <td>{{ t("of", { count: part.wrong, total: part.asked }) }}</td>
            </tr>
          </tbody>
        </table>
      </details>
      <p>{{ t("saveHint") }}</p>
      <div class="buttons">
        <button type="button" class="main" @click="save">{{ t("save") }}</button>
        <button type="button" @click="begin">{{ t("restart") }}</button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.prompt {
  min-height: 3.5rem;
  margin: 0.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.last {
  min-height: 1.5rem;
}

.problem {
  font-weight: 600;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

button {
  min-height: 2.75rem;
  padding: 0.5rem 1rem;
  border: 1px solid var(--page-border);
  border-radius: 0.375rem;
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

summary {
  min-height: 2.75rem;
  line-height: 2.75rem;
  cursor: pointer;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 0.375rem 0.25rem;
  border-bottom: 1px solid var(--page-border);
  text-align: left;
}
</style>
