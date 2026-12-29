<script setup lang="ts">
// Where the learner plays, and switches for everything that helps reading. Each switch works alone, but something
// always shows the notes.
import { PLACES, type Aids, type Place } from "../../core/progress/index.ts";

const props = withDefaults(
  defineProps<{
    aids: Aids;
    place: Place;
    /** Missing where nothing can be recorded. */
    records?: boolean | undefined;
    hasRecording?: boolean;
    t: (key: string) => string;
  }>(),
  { records: undefined },
);
const emit = defineEmits<{ aids: [aids: Aids]; place: [place: Place]; records: [records: boolean]; save: [] }>();
const NAMES = ["staves", "bars", "colours", "names", "fingers", "nextKey"] as const;

function flip(name: (typeof NAMES)[number]) {
  const aids = { ...props.aids, [name]: !props.aids[name] };
  if (!aids.staves && !aids.bars) aids[name === "staves" ? "bars" : "staves"] = true;
  emit("aids", aids);
}
</script>

<template>
  <fieldset>
    <legend>{{ t("place") }}</legend>
    <label v-for="name in PLACES" :key="name">
      <input type="radio" name="place" :checked="place === name" @change="emit('place', name)" />
      {{ t(`place-${name}`) }}
    </label>
  </fieldset>
  <fieldset v-if="records !== undefined && (place === 'piano' || hasRecording)">
    <legend>{{ t("recording") }}</legend>
    <label>
      <input type="checkbox" :checked="records" @change="emit('records', !records)" />
      {{ t("records") }}
    </label>
    <button v-if="hasRecording" type="button" @click="emit('save')">{{ t("save") }}</button>
    <p v-if="records">{{ t("recordsHint") }}</p>
  </fieldset>
  <fieldset>
    <legend>{{ t("aids") }}</legend>
    <label v-for="name in NAMES" :key="name">
      <input type="checkbox" :checked="aids[name]" @change="flip(name)" />
      {{ t(`aid-${name}`) }}
    </label>
  </fieldset>
</template>

<style scoped>
fieldset {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.25rem;
  margin: 0;
  padding: 0;
  border: 0;
}

p {
  flex-basis: 100%;
  margin: 0.5rem 0 0.75rem;
  color: var(--page-muted);
  font-size: 0.875rem;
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

legend {
  padding: 0;
  font-weight: 600;
}

label {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
}

input {
  width: 1.25rem;
  height: 1.25rem;
}
</style>
