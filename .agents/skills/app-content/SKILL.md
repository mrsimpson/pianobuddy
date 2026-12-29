---
name: app-content
description: Use for any content work in this app - researching, writing, extending, correcting or reviewing its competencies, chapters, pages, rounds, questions, exercises, figures, terms or sources. This app's own content decisions; they take precedence over the generic lernapps content skills. Load it before you change any content.
---

# Content guide of this app

This guide covers the first increment, the acoustic test. The pieces that follow are planned in `docs/repertoire.md`.

## Curriculum

No Land, school type or grade: the app is for everyone who does not play the piano yet, children and adults. The music map
of lernapps.net has no strand for it (`strand: none`), because it lacks playing with both hands.

## Competencies

One round, route `akustik-test`:

- „Ich kann das mittlere C auf dem Klavier finden.“ Introduction.
- „Ich kann gezeigte Tasten auf dem Klavier finden und mehrere zugleich drücken.“ All 28 moments.

Related on the map: `klaviatur-tasten`, `spieltechnik-instrument`. The test does not teach them; it checks the microphone.

## Content structure

`src/data/acoustic-test.json` holds the parts in order, each with its `id` and `moments`. A moment has `keys` (MIDI numbers to
press) and, optionally, `held` (keys still held). The first part, `silence`, has one moment without keys. The name of a part
is the text `part-<id>` in `src/messages/de.json` and `en.json`.

## Terminology

- Learners are addressed with „du“. The step of a run is „Aufgabe“, in English "step"; „Stelle“ and „letzte“ were misread.
- Keys: „tiefes“, „mittleres“, „hohes“ plus the letter: 48 to 59, 60 to 71, from 72. German „H“ is English "B".
- „erkannt“, never „richtig“ or „falsch“: the app judges the microphone, not the person.
- Quiet and adult: no characters, points or praise.

## Exercise patterns

Show, do, feedback: the app marks and names keys, the person presses them, the app says „erkannt“ or „nicht ganz erkannt“ and
moves on. With two or four keys the highest is for the right hand, three keys are a chord for one hand. Fixed: flow and keyboard. Varies: the keys. Example: part `two-hands`, keys 48 and 64.
The app never names a wrong key, because the microphone cannot tell.

## Figures

One figure, the keyboard in `src/ui/acoustic-test/Keyboard.vue`: keys to press are blue with their letter, held keys light blue
with a dashed edge, a dot marks middle C. The page says that it is only the middle part of a piano. It is hidden from screen readers, because the same is written as text above it.

## Sources

- Own measurements: `docs/microphone-trial.md`; so far one run on a real piano.
- Didactics for later increments: `docs/klavierdidaktik.md`; it marks what is verified.
- Recordings of people never go into the repository, unless the person explicitly wants it.

## Adding a chapter or round

1. Add the part or moment to `src/data/acoustic-test.json`; keep to white keys, the app asks only about those.
2. A new part needs `part-<id>` in both message files.
3. Adjust the numbers in `src/core/acoustic-test/index.test.ts`, the playthroughs and `src/app.yaml` ("28 Mal").
4. Run `npx --no -- lernapps check`, then commit.

## Rules learned from mistakes

- Start with middle C: beginners find it first, and count the other keys from there.
- Say which hand plays and when to let go; beginners cannot guess it.
- End with a verdict in one sentence; numbers go into the details.

- A threshold for attacks is checked against a whole run in the browser, not only with synthetic tones: the first one missed
  most attacks.
