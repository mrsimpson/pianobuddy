<script setup lang="ts">
// A piano keyboard that marks the keys to press and those to hold. Only a picture: the same is written as text.
import { computed } from "vue";

const props = defineProps<{
  from: number;
  to: number;
  press: readonly number[];
  hold: readonly number[];
  nameOf: (note: number) => string;
}>();
const MIDDLE_C = 60;
const WHITE = new Set([0, 2, 4, 5, 7, 9, 11]);

const keys = computed(() => {
  let x = 0;
  const all = Array.from({ length: props.to - props.from + 1 }, (_, i) => props.from + i).map((note) => {
    const name = WHITE.has(note % 12) ? props.nameOf(note) : undefined;
    const mark = props.press.includes(note) ? "press" : props.hold.includes(note) ? "hold" : "";
    return { note, name, mark, x: name ? x++ * 20 : x * 20 - 6 };
  });
  return { white: all.filter((key) => key.name), black: all.filter((key) => !key.name), width: x * 20 };
});
</script>

<template>
  <svg class="keyboard" :viewBox="`-1 -1 ${keys.width + 2} 102`" aria-hidden="true">
    <g v-for="key in keys.white" :key="key.note" :class="['white', key.mark]">
      <rect :x="key.x" y="0" width="20" height="100" rx="2" />
      <text v-if="key.mark" :x="key.x + 10" y="90">{{ key.name }}</text>
      <circle v-else-if="key.note === MIDDLE_C" :cx="key.x + 10" cy="86" r="3" />
    </g>
    <rect v-for="key in keys.black" :key="key.note" class="black" :x="key.x" y="0" width="12" height="60" rx="1" />
  </svg>
</template>

<style scoped>
.keyboard {
  display: block;
  width: 100%;
  margin: 1rem 0;
}

.white rect {
  fill: #fff;
  stroke: #475569;
}

.white text {
  fill: #475569;
  font-size: 13px;
  font-weight: 700;
  text-anchor: middle;
}

.white circle {
  fill: #475569;
}

.press rect {
  fill: #1d4ed8;
}

.press text {
  fill: #fff;
}

.hold rect {
  fill: #dbeafe;
  stroke-dasharray: 4 3;
}

.black {
  fill: #1e293b;
}
</style>
