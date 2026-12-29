<script setup lang="ts">
// A window onto the notes: slides so that the line being played stands at its top, whole, with both hands.
import { nextTick, onMounted, onUnmounted, ref, watch } from "vue";

const props = defineProps<{ current: number | null }>();
const frame = ref<HTMLElement>();
const content = ref<HTMLElement>();
/** Smaller than 1 only where not even one line fits, such as on a phone held sideways. */
const scale = ref(1);
let stopWatching = () => {};
let behavior: ScrollBehavior = "auto";

function follow(how: ScrollBehavior) {
  if (!frame.value || !content.value) return;
  const all = content.value.getBoundingClientRect();
  const line = content.value.querySelector('[data-state="now"]')?.closest("[data-line]")?.getBoundingClientRect();
  if (!line) return frame.value.scrollTo({ top: 0, behavior: how });
  // measured as drawn, so without the scale that applies now
  const [top, height] = [(line.top - all.top) / scale.value, line.height / scale.value];
  scale.value = Math.min(1, frame.value.clientHeight / (height + 2 * GAP));
  frame.value.scrollTo({ top: Math.max(0, top - GAP) * scale.value, behavior: how });
}
const GAP = 4;

onMounted(() => {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) behavior = "smooth";
  const observer = new ResizeObserver(() => follow("auto"));
  observer.observe(frame.value!);
  observer.observe(content.value!);
  stopWatching = () => observer.disconnect();
});
onUnmounted(() => stopWatching());
watch(
  () => props.current,
  async () => {
    await nextTick();
    follow(behavior);
  },
  { flush: "post" },
);
</script>

<template>
  <div ref="frame" class="frame">
    <div ref="content" :style="{ transform: scale < 1 ? `scale(${scale})` : undefined }" class="content">
      <slot></slot>
    </div>
  </div>
</template>

<style scoped>
.frame {
  overflow: hidden auto;
  scrollbar-width: none;
}

.content {
  transform-origin: top;
}
</style>
