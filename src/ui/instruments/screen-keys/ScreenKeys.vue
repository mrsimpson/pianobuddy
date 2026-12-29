<script setup lang="ts">
// Adapter: a piano keyboard to press, and a picture of what to press on a real one.
import { computed } from "vue";
import type { KeyboardEvents, KeyboardProps } from "../../practice-room/keyboard.ts";

const props = defineProps<KeyboardProps>();
const emit = defineEmits<KeyboardEvents>();

const MIDDLE_C = 60;
const isWhite = (key: number) => [0, 2, 4, 5, 7, 9, 11].includes(key % 12);
const whiteKeys = computed(() => keys.value.filter((each) => each.white).length);
const keys = computed(() => {
  const all = Array.from({ length: props.to - props.from + 1 }, (_, i) => props.from + i);
  const width = 100 / all.filter(isWhite).length;
  let whites = 0;
  return all.map((key) => {
    const white = isWhite(key);
    const left = white ? whites++ * width : (whites - 0.3) * width;
    const mark = props.marks.get(key);
    const style = { left: `${left}%`, width: `${white ? width : 0.6 * width}%`, "--key": mark?.colour };
    return { key, white, mark, style, wrong: props.wrong === key };
  });
});

// a pointer sounds at once; click serves the keyboard and assistive technology, which send no pointer
function click(event: MouseEvent, key: number) {
  if (event.detail === 0) emit("press", key, event.timeStamp);
}
</script>

<template>
  <div class="keys" :style="{ '--whites': whiteKeys }" :aria-hidden="picture ? true : undefined">
    <component
      :is="picture ? 'span' : 'button'"
      v-for="each in keys"
      :key="each.key"
      :type="picture ? undefined : 'button'"
      :class="['key', each.white ? 'white' : 'black', { marked: each.mark, wrong: each.wrong }]"
      :style="each.style"
      :aria-label="picture ? undefined : (labelOf ?? nameOf)(each.key)"
      @pointerdown="(event: PointerEvent) => picture || emit('press', each.key, event.timeStamp)"
      @click="(event: MouseEvent) => picture || click(event, each.key)"
    >
      <span v-if="each.mark?.text" class="finger">{{ each.mark.text }}</span>
      <span v-if="names && each.white" class="name">{{ nameOf(each.key) }}</span>
      <span v-else-if="each.key === MIDDLE_C" class="dot"></span>
    </component>
  </div>
</template>

<style scoped>
.keys {
  position: relative;
  container-type: size;
  height: var(--keys-height, 12rem);
  user-select: none;
  touch-action: manipulation;
}

.key {
  position: absolute;
  top: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 0.25rem;
  box-sizing: border-box;
  margin: 0;
  padding: 0 0 0.6rem;
  border: 1px solid #475569;
  border-radius: 0 0 0.3rem 0.3rem;
  font: inherit;
  font-weight: 700;
}

.white {
  height: 100%;
  background: #fff;
  color: #475569;
}

.black {
  z-index: 1;
  height: 58%;
  border-color: #1e293b;
  background: #1e293b;
  color: #fff;
}

.marked {
  background: var(--key, #1d4ed8);
  color: #fff;
}

.wrong {
  background: #fee2e2;
  color: #7f1d1d;
}

@container (height < 3.5rem) {
  .key {
    padding: 0 0 1px;
    font-size: 0.75rem;
    line-height: 1;
  }

  /* leaves room for the names below */
  .black {
    height: 38%;
  }

  .finger,
  .dot {
    display: none;
  }
}

.key:focus-visible {
  z-index: 2;
  outline: 3px solid #60a5fa;
  outline-offset: -3px;
}

.finger {
  display: grid;
  place-items: center;
  width: 1.6em;
  height: 1.6em;
  border-radius: 50%;
  background: #fff;
  color: #0f172a;
}

.name {
  font-size: min(1em, 80cqw / var(--whites));
}

.dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: currentColor;
}
</style>
