---
name: lernapps-map-assignment
description: Use in Explore for every app whose subject has a learning map - to read the map, and, whenever the creator brings no content of their own ("a start into the subject", "what should I build for my class 7", "an app for a gap on the map", a topic without material), to turn it into one assignment the creator confirms, naming which competencies (gaps), in which order, what the app cannot do, and a story for children that carries the pages. Run it before lernapps-content-research and the plan.
license: MIT
---

# From the learning map to an assignment

Every app starts from the map: read it (section 2) also when the creator brings the content, and note which of its
competencies that content covers. The sections 1 and 3 to 5 are for a creator without content of their own; a topic
alone is not content.

The map knows what builds on what. Use that logic, not a curriculum or a textbook: an app that follows the chain
can be used by any class at that point of the course. The result is an assignment the teacher confirms with "yes";
nothing is built yet.

## 1. Ask

Subject; where the class stands (school year); a topic or
situation, if the teacher has one; the mistakes the class makes most (they can add a page). At most 2 questions per
message. A foreign language: read "From the map to an assignment" in `references/foreign-languages.md` of skill
`lernapps-exercise-patterns` first; it adds to the sections below. Ask the teacher to look at the map themselves:
`https://lernapps.net/apps/map/<subject>/c/` (rows by grade band and step, gaps dashed), and do not wait for it: your
proposal comes in the same message or the next.

The subject is the id of the map, in German without umlauts: `franzoesisch`, `mathematik`, `deutsch`. The list:
`https://lernapps.net/apps/map/`.

## 2. Read the map

Fetch `https://lernapps.net/apps/map/<subject>.json`. Keep the competencies of the class's band and their
prerequisites; leave the rest. No script needed. Per competency:

- `place.band`, `place.step`: within its band a competency is one step below its deepest prerequisite of the same
  band, from any strand. Everything it requires stands above it; competencies of one step do not depend on each other.
- `opens`: how many competencies build on it, directly or further down.
- `practisedBy` empty: a gap.

The class's band: its school year.

## 3. Choose

Take gaps of the class's band and weigh them in this order:

1. **The archetype can practise it.** The archetype is chosen after the assignment: assume an explainer. It shows text,
   figures and exercises.
2. **It can start:** each prerequisite is in the cut, practised by an app, or fits on a recap page. Several of them
   for one chapter share one collective recap at the chapter's start ("Das brauchst du hier"): very compact, no new
   content, no exercise.
3. **It opens the way:** prefer the higher `opens`. On a map of gaps this decides.
4. **It holds together:** one strand, or for a unit (`explainerFocus: competency`) one situation that needs several
   strands at once. No topic given → choose the situation the earliest gaps serve best, and say why.

Cut 3-8 competencies: one chapter, one page each. Order them by step; within a step the story decides. A page of a later
step may come earlier once all it requires stands on earlier pages. The last
page may use the others together, even if nothing builds on it.

- **Hidden prerequisites:** for each page, ask what its exercises need that is not in the cut. Put it in the cut or leave
  the exercise out.
- **A page ahead on purpose:** only for a prerequisite in the `requires` of the page's own competency that the app
  practises on a later page. Then the page names it in `ahead`. Anything else needs no `ahead`; `lernapps check`
  reports one that is not needed.
- Do not reword competencies; a missing one is proposed to `lernapps/apps` (skill `lernapps-content-research`).

## 4. Propose a story

Needed or not by age and subject; without one, the pages carry themselves through their tasks.

1. A concern the learners help with or decide; each page's task is a step in it, and the learned thing is used there.
2. Each page says where the concern stands and ends with the next step.
3. The form follows age and subject; a person is not required (a guess; `explainer-age-appropriate`):
   - up to class 6: invented children with names, drawn, one scene per page, or a place or a task they meet;
   - class 7-9: a situation told as messages, a chat or a short dialogue, a picture only where it shows something;
   - class 10 up: a real or realistic case with data, sources or a decision; no invented children.
4. Invented: no characters or worlds from books, films, games or brands; drawings, not photos; no stereotypes.
   Fix names, age, place and looks once, in the content guide, and keep them on every page.

## 5. Write the assignment

```markdown
## Auftrag: <title>
- Fach: <subject> · Stand: <school year> · Richtstufe <band>
- Strang: <subject>/<strand-id> | Einheit: Fach <subject>, Stränge <strand-id>, <strand-id>
- Warum: <why these gaps, in one or two sentences from step 3>
- Seiten (ein Kapitel), in dieser Reihenfolge:
  1. <id> – <name>: „<iCan>“ (<strand>, Schritt <step>, öffnet <opens>) – Datei <chapter>/<page> – Szene: <scene>
     [ahead: <id>, geübt auf Seite <n>]
- Wiederholung: <id> – <name> (<app> | Wiederholungsseite | Sammel-Wiederholung am Anfang von Kapitel <chapter>) | keine
- Geschichte: <characters with age and looks, place, concern>
- Sprache der Seiten: <German | German and English>
- Übungen: <only exercises the app checks | also free writing>
- Was die App nicht kann: <what the topic needs and the app cannot show or check>
- Offen: <at most 2 questions>
```

Wait for "yes". The yes confirms the content, not the plan. Then carry it into the plan:

| Assignment | Plan |
|---|---|
| Fach, Stand | Answers: Learners |
| Warum, Seiten | Answers: Goal, Amount; Notes: strand or subject, competencies by chapter |
| Sprache der Seiten | Answers: Languages |
| Übungen, Was die App nicht kann | Notes: scope |
| Geschichte | content guide (`app-content`, "Content structure"): characters fixed once |

Ask the topics still open (Model and focus, Hurdles, Look and feel, Terms) in the interview. Then
`lernapps-content-research` for the sources only; the checkpoint "research" shows them and does not ask the
assignment again.

### `assignment-from-map`: An app without fixed content starts from an assignment

```rule
id: assignment-from-map
scope: tooling
severity: hint
```

- The teacher has no fixed content → write the assignment of section 5 before the plan.
- Its pages are gaps of the class's band the archetype can practise, in the order of their place.
