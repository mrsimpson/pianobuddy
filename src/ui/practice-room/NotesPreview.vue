<script setup lang="ts">
// The first bars of notes, to see that they are the right ones.
import { computed, type Component } from "vue";
import type { Aids } from "../../core/progress/index.ts";
import { momentsOf, type Score } from "../../core/score/index.ts";
import { colourOf } from "./colours.ts";
import { nameIn } from "./names.ts";

const props = defineProps<{ score: Score; aids: Aids; view: Component; t: (key: string) => string }>();
const BARS = 4;
const moments = computed(() => momentsOf(props.score, { hands: ["R", "L"], from: 1, to: BARS }));
</script>

<template>
  <component
    :is="view"
    :score="score"
    :moments="moments"
    :current="null"
    :aids="aids"
    :name-of="nameIn(score, t)"
    :colour-of="colourOf"
  />
</template>
