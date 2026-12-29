<script setup lang="ts">
// Adapter: shows notes as bars. Longer is longer, higher is higher.
import { computed, onMounted, onUnmounted, ref } from "vue";
import { barTicks, staffStep } from "../../core/score/index.ts";
import type { ScoreViewProps } from "../practice-room/score-view.ts";
import { pageOf, stateOf } from "./page.ts";

const props = defineProps<ScoreViewProps>();
const box = ref<HTMLElement>();
const width = ref(360);
let stopWatching = () => {};
onMounted(() => {
  const observer = new ResizeObserver(([entry]) => (width.value = entry?.contentRect.width || 360));
  if (box.value) observer.observe(box.value);
  stopWatching = () => observer.disconnect();
});
onUnmounted(() => stopWatching());

const STEP = 14;
const BAR = 22;
const TOP = 20;

const lines = computed(() => {
  const all = props.moments;
  const page = pageOf(props.score, all, width.value);
  if (!page) return [];
  const notes = all.flatMap((moment, index) => moment.notes.map((note) => ({ note, index, bar: moment.bar })));
  // each hand has its own band, so that the space between the hands does not matter
  let height = TOP;
  const bands = new Map(
    (["R", "L"] as const).flatMap((hand) => {
      const steps = notes.filter((each) => each.note.hand === hand).map((each) => staffStep(each.note.key));
      if (steps.length === 0) return [];
      const [top, highest] = [height, Math.max(...steps)];
      height += (highest - Math.min(...steps)) * STEP + BAR + TOP;
      return [[hand, { top, highest }] as const];
    }),
  );
  const bar = width.value / page.barsPerLine;
  const ticks = barTicks(props.score);
  const result = [];
  for (let first = page.from; first <= page.to; first += page.barsPerLine) {
    const last = Math.min(page.to, first + page.barsPerLine - 1);
    const shapes = notes
      .filter((each) => each.bar >= first && each.bar <= last)
      .map(({ note, index }) => {
        const band = bands.get(note.hand)!;
        return {
          id: `${note.start}-${note.key}`,
          moment: index,
          x: (note.start / ticks - (first - 1)) * bar + 2,
          y: band.top + (band.highest - staffStep(note.key)) * STEP,
          width: (note.length / ticks) * bar - 4,
          text: [props.aids.names && props.nameOf(note.key), props.aids.fingers && note.finger]
            .filter(Boolean)
            .join(" "),
          fill: props.aids.colours ? props.colourOf(note.key) : "#475569",
          state: stateOf(index, props.current),
        };
      });
    const rules = Array.from({ length: last - first }, (_, i) => (i + 1) * bar);
    result.push({ first, height, shapes, rules });
  }
  return result;
});
</script>

<template>
  <div ref="box" aria-hidden="true">
    <svg v-for="line in lines" :key="line.first" data-line :width="width" :height="line.height" class="line">
      <line v-for="x in line.rules" :key="x" :x1="x" :x2="x" y1="4" :y2="line.height - 4" class="rule" />
      <g v-for="shape in line.shapes" :key="shape.id" :data-moment="shape.moment" :data-state="shape.state">
        <rect :x="shape.x" :y="shape.y" :width="shape.width" :height="BAR" rx="4" :fill="shape.fill" />
        <text :x="shape.x + 8" :y="shape.y + 16">{{ shape.text }}</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.line {
  display: block;
}

.rule {
  stroke: var(--page-border);
}

text {
  fill: #fff;
  font-size: 14px;
  font-weight: 700;
}

[data-state="past"] {
  opacity: 0.4;
}

[data-state="now"] rect {
  stroke: var(--page-text);
  stroke-width: 3;
}
</style>
