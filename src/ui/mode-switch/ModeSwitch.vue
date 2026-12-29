<script setup lang="ts">
// Switches between the two halves of the app.
import type { Mode } from "../../core/progress/index.ts";

defineProps<{ mode: Mode; t: (key: string) => string }>();
const ROUTES = { learn: "#weg", free: "#frei" } as const;
</script>

<template>
  <nav :aria-label="t('modes')">
    <a v-for="(href, name) in ROUTES" :key="name" :href="href" :aria-current="mode === name ? 'page' : undefined">
      {{ t(`mode-${name}`) }}
    </a>
  </nav>
</template>

<style scoped>
nav {
  display: flex;
  max-width: 34rem;
  margin: 0 auto 1rem;
  padding: 0.1875rem;
  border-radius: 0.625rem;
  background: var(--page-border-soft);
}

a {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 2.75rem;
  border-radius: 0.4375rem;
  color: var(--page-text);
  font-weight: 600;
  text-decoration: none;
}

a[aria-current] {
  background: var(--page-background);
  box-shadow: 0 1px 3px rgb(0 0 0 / 30%);
}

@media (prefers-color-scheme: dark) {
  a[aria-current] {
    background: var(--page-text);
    color: var(--page-background);
  }
}
</style>
