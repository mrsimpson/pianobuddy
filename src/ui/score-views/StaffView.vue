<script setup lang="ts">
// Adapter: shows notes on staves. The only file that draws with abcjs.
import abcjs from "abcjs";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import type { ScoreViewProps } from "../practice-room/score-view.ts";
import { pageOf, stateOf } from "./page.ts";
import { drawnOf, toAbc } from "./score-to-abc.ts";

const props = defineProps<ScoreViewProps>();
const box = ref<HTMLElement>();
const width = ref(0);
/** The drawn notes with the index of their moment. */
let drawn: { moment: number; voice: number; element: SVGGraphicsElement }[] = [];
let stopWatching = () => {};

const hands = computed(() =>
  (["R", "L"] as const).filter((hand) => props.moments.some(({ notes }) => notes.some((note) => note.hand === hand))),
);
const page = computed(() => pageOf(props.score, props.moments, width.value));

const SCALE = 1.25;
const LEAST_SCALE = 0.7;

/** Draws the passage. Returns how many times wider than its box it came out, at most 1 if it fits. */
function render(barsPerLine: number, scale: number): number {
  const abc = toAbc(props.score, {
    ...page.value!,
    barsPerLine,
    hands: hands.value,
    fingers: props.aids.fingers,
    nameOf: props.aids.names ? props.nameOf : undefined,
  });
  abcjs.renderAbc(box.value!, abc, {
    add_classes: true,
    foregroundColor: "currentColor",
    scale,
    staffwidth: width.value - 6,
    paddingtop: 0,
    paddingbottom: 0,
    paddingleft: 2,
    paddingright: 2,
    format: { stretchlast: 1, vocalfont: "sans-serif 12 bold" },
  });
  // abcjs multiplies the width of the svg by the scale, but not that of the staves: what counts is where the staves end
  const ends = [...box.value!.querySelectorAll(".abcjs-staff-wrapper")].map(
    (line) => line.getBoundingClientRect().right,
  );
  return (Math.max(...ends) - box.value!.getBoundingClientRect().left) / (width.value + 2);
}

function draw() {
  if (!box.value || !page.value || width.value === 0) return;
  const { from, to, barsPerLine } = page.value;
  // how much room signs and names take is known only once they are drawn: then fewer bars a line, at last smaller ones
  let bars = barsPerLine;
  let excess = render(bars, SCALE);
  while (excess > 1 && bars > 1) excess = render((bars /= 2), SCALE);
  for (let scale = SCALE; excess > 1 && scale > LEAST_SCALE;) excess = render(1, (scale *= Math.min(0.95, 1 / excess)));
  drawn = hands.value.flatMap((hand, voice) => {
    const elements = box.value!.querySelectorAll<SVGGraphicsElement>(`.abcjs-note.abcjs-v${voice}`);
    return drawnOf(props.score, hand, from, to).flatMap((note, i) => {
      const element = elements[i];
      if (!element) return [];
      if (props.aids.colours) element.style.color = props.colourOf(note.key);
      return [{ moment: props.moments.findIndex((each) => each.start === note.start), voice, element }];
    });
  });
  for (const line of box.value.querySelectorAll<SVGElement>(".abcjs-staff-wrapper")) line.dataset["line"] = "";
  if (props.aids.bars) underline();
  mark();
}

/** Lays a bar behind each note, as long as the note lasts. */
function underline() {
  const headOf = (element: SVGGraphicsElement) =>
    (element.querySelector<SVGGraphicsElement>(".abcjs-notehead") ?? element).getBBox();
  const staff = box.value!.querySelector<SVGGraphicsElement>(".abcjs-staff")!.getBBox();
  drawn.forEach(({ element, voice }, i) => {
    const own = headOf(element);
    const next = drawn[i + 1]?.voice === voice ? headOf(drawn[i + 1]!.element) : undefined;
    // the last note of a line lasts to its end
    const end = next && next.x > own.x ? next.x : staff.x + staff.width;
    const rect = element.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "rect");
    const shape = { x: own.x, y: own.y, width: Math.max(own.width, end - own.x - 4), height: own.height, rx: 3 };
    for (const [name, value] of Object.entries({ ...shape, fill: "currentColor", opacity: 0.35 })) {
      rect.setAttribute(name, String(value));
    }
    element.prepend(rect);
  });
}

function mark() {
  for (const { moment, element } of drawn) {
    element.dataset["moment"] = String(moment);
    element.dataset["state"] = stateOf(moment, props.current);
  }
}

onMounted(() => {
  const observer = new ResizeObserver(([entry]) => (width.value = Math.floor(entry?.contentRect.width ?? 0)));
  if (box.value) observer.observe(box.value);
  stopWatching = () => observer.disconnect();
  draw();
});
onUnmounted(() => stopWatching());
watch([page, () => props.aids, width, hands, () => props.score], (now, old) => {
  if (JSON.stringify(now) !== JSON.stringify(old)) draw();
});
watch(() => props.current, mark, { flush: "post" });
</script>

<template>
  <div ref="box" class="staves" aria-hidden="true"></div>
</template>

<style scoped>
.staves {
  color: var(--page-text);
}

/* smaller notes come in an svg narrower than its staves */
.staves :deep(svg) {
  overflow: visible;
}

.staves :deep([data-state="past"]) {
  opacity: 0.4;
}

.staves :deep([data-state="now"]) {
  color: var(--page-accent);
}
</style>
