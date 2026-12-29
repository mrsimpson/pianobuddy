<script setup lang="ts">
// The way through the pieces: what to practise now, how to see the notes, and progress to take along.
import { computed } from "vue";
import { DEFAULT_AIDS, lastPiece, type Aids, type Progress } from "../../core/progress/index.ts";
import { PIECES, type Piece } from "../../core/repertoire/index.ts";
import { resume, share, suggest } from "../../core/learning-path/index.ts";
import TakeAlong from "./TakeAlong.vue";

const props = defineProps<{
  lang: "de" | "en";
  t: (key: string, values?: Record<string, string | number>) => string;
  progress: Progress;
  today: number;
}>();
const emit = defineEmits<{ aids: [aids: Aids]; progress: [progress: Progress] }>();

const LOOKS: Readonly<Record<string, Partial<Aids>>> = {
  named: {},
  staves: { names: false },
  both: { bars: true, colours: true },
  bars: { staves: false, bars: true, colours: true },
};
const look = computed(() => {
  const { aids } = props.progress;
  const same = ([, given]: [string, Partial<Aids>]) =>
    (["staves", "bars", "colours", "names"] as const).every(
      (name) => ({ ...DEFAULT_AIDS, ...given })[name] === aids?.[name],
    );
  return Object.entries(LOOKS).find(same)?.[0];
});
const first = computed(() => PIECES.find(({ id }) => id === lastPiece(props.progress)));
/** The piece to go on with: the one practised last, at the very beginning the first. */
const current = computed(() => entryOf(first.value ?? PIECES[0]!));
/** The pieces in the order of the path, by stage. */
const stages = computed(() => {
  const found = new Map<string, { title: string; entries: ReturnType<typeof entryOf>[] }>();
  for (const piece of PIECES) {
    const { id, title } = piece.stage;
    if (!found.has(id)) found.set(id, { title: title[props.lang], entries: [] });
    found.get(id)!.entries.push(entryOf(piece));
  }
  return [...found].map(([id, stage]) => ({ id, ...stage }));
});
function entryOf(piece: Piece) {
  const { progress, today, t } = props;
  const { from, to, part } = resume(progress, piece, today);
  const bars = from === to ? t("bar", { bar: from }) : t("bars", { from, to });
  return {
    id: piece.id,
    title: piece.lesson.title[props.lang],
    summary: piece.lesson.summary[props.lang],
    isStarted: progress.last?.[piece.id] !== undefined || progress.scores[piece.id] !== undefined,
    passage: `${from === 1 && to === piece.score.bars ? t("whole") : bars}, ${t(`part-hand-${part}`)}`,
    isDue: suggest(progress, piece, today).reason === "due",
    ...share(progress, piece, today),
  };
}
</script>

<template>
  <section :aria-label="t('path')">
    <article class="piece">
      <p>{{ first ? t("goOnHere") : t("startHere") }}</p>
      <h2>{{ current.title }}</h2>
      <p>{{ current.passage }}</p>
      <a :href="`#${current.id}`">{{ t(first ? "goOn" : "goThere") }}</a>
    </article>

    <section v-for="stage in stages" :key="stage.id" :aria-labelledby="stage.id">
      <h2 :id="stage.id">{{ stage.title }}</h2>
      <ul>
        <li v-for="each in stage.entries" :key="each.id">
          <a :href="`#${each.id}`">
            <strong>{{ each.title }}</strong>
            <span class="muted">{{ each.isStarted ? each.passage : each.summary }}</span>
            <span v-if="each.isDue" class="due">{{ t("dueHint") }}</span>
            <template v-if="each.isStarted">
              <span class="share" aria-hidden="true"
                ><span :style="{ width: `${(100 * each.works) / each.all}%` }"
              /></span>
              <span class="muted small">{{ t("level-of", { works: each.works, all: each.all }) }}</span>
            </template>
          </a>
        </li>
      </ul>
    </section>

    <details :open="progress.aids === undefined">
      <summary>{{ t("howToPlay") }}</summary>
      <label v-for="(given, name) in LOOKS" :key="name" :class="{ chosen: look === name }">
        <input
          type="radio"
          name="look"
          :checked="look === name"
          @change="emit('aids', { ...DEFAULT_AIDS, ...given })"
        />
        {{ t(`look-${name}`) }}
      </label>
    </details>
    <TakeAlong :progress="progress" :t="t" :lang="lang" @change="emit('progress', $event)" />
    <a href="#akustik-test" class="plain">{{ t("testLink") }}</a>
  </section>
</template>

<style scoped>
.piece {
  padding: 1.25rem;
  border-radius: 0.875rem;
  background: #0f172a;
  color: #f8fafc;
  box-shadow: 0 0 0 1px var(--page-border-soft);
}

.piece p {
  margin: 0;
  color: #cbd5e1;
}

.piece h2 {
  margin: 0.125rem 0 0.25rem;
  font-size: 1.75rem;
}

.piece a {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 3rem;
  margin-top: 1rem;
  border-radius: 0.5rem;
  background: #fff;
  color: #0f172a;
  font-weight: 700;
  text-decoration: none;
}

section > h2 {
  margin: 1.25rem 0 0.25rem;
  font-size: 1.125rem;
}

ul {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

li a {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  color: inherit;
  text-decoration: none;
}

.due {
  font-weight: 600;
}

.share {
  height: 0.25rem;
  margin-top: 0.5rem;
  border-radius: 0.125rem;
  background: var(--page-border-soft);
}

.share span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--page-accent);
}

.small {
  font-size: 0.875rem;
}

summary {
  min-height: 2.75rem;
  line-height: 2.75rem;
  font-weight: 600;
  cursor: pointer;
}

label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0.5rem 0;
  padding: 0.625rem 0.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
}

label.chosen {
  border-color: var(--page-accent);
  box-shadow: inset 0 0 0 1px var(--page-accent);
}

.muted {
  color: var(--page-muted);
}

.plain {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  font-weight: 600;
}
</style>
