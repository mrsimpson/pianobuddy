---
name: app-content
description: Use for any work on what learners see, read, play or hear in this app - researching, writing, extending, correcting or reviewing its pieces, songs, lessons, texts, competencies, stages, exercises, screens, practice flow, figures, terms or sources. This app's own content and didactic decisions; they take precedence over the generic lernapps content skills. Load it before you change any content or screen.
---

# Content guide of this app

Guiding sentence: „Ich hole ein Lied, das ich kenne, aus dem Klavier.“ The song is the lesson; there is no course beside the songs.
Playing songs comes before reading notes: every song shows notes, but they hold nobody up.

## Curriculum

No Land, school type or grade: the app is for everyone who does not play the piano yet, children from about ten years and adults.
The music map of lernapps.net has no strand for it (`strand: none`), because it lacks playing with both hands. The path in
six stages, from five notes to fluent playing, is the curriculum: `docs/repertoire.md`.

## Competencies

- „Ich kann das mittlere C auf dem Klavier finden.“ Acoustic test and every first piece.
- „Ich kann mit fünf Fingern eine bekannte Melodie spielen.“ Stage 1.
- „Ich kann eine Melodie mit der linken Hand begleiten.“ From stage 1 on, harder with each stage.

They stand in `src/app.yaml`. What a single piece teaches stands in its `teaches`.

## Content structure

- **Learn** (route `weg`): 20 pieces in six stages. Per piece `src/data/pieces/<id>.abc` (the notes) and `<id>.yaml` (source, sections, `teaches`),
  and a route with stage, title and summary in `src/app.yaml`.
- **Play freely** (route `frei`): songs without a lesson and without a verdict, in `src/data/songs/*.musicxml`, listed in `collections.yaml`. Learners can add
  their own MusicXML; it stays on their device.
- **Acoustic test** (route `akustik-test`): `src/data/acoustic-test.json`; the name of a part is the text `part-<id>`.
- `src/data/repertoire.json` and `songs.json` are generated: never edit them.
- Interface texts: `src/messages/de.json` and `en.json`. Formats: `docs/content-format.md`.

## Terminology

- The app explains itself. Never describe what one can see. Text explains only the didactics, in one sentence per piece:
  „In diesem Stück lernst du, …“. Short sentences, strong verbs, concrete words.
- Learners are addressed with „du“. German and English are always both complete.
- Progress: „neu“, „angefangen“, „klappt“, „sitzt“, „wiederholen“. „Hier hast du gezögert“, not „falsch“: an overheard note looks like a stumble.
- Acoustic test: „erkannt“, never „richtig“ or „falsch“; its step is „Aufgabe“, in English "step".
- Keys: „tiefes“, „mittleres“, „hohes“ plus the letter: 48 to 59, 60 to 71, from 72. German „H“ is English "B".
- Quiet and adult, for children and adults alike: no characters, points or praise.

## Exercise patterns

- **Wait:** the app shows the notes and moves on only when the right one comes. Bars are practised in the portions of `sections`, each hand alone or both.
- **Go on by itself:** after a round without a stumble the next portion starts, else the same again. The hardest bar is an offer, never the default.
- **Play freely:** the notes follow the player; no verdict, nothing recorded as practice.
- **Show, do, feedback:** the acoustic test marks keys, the person presses them, the app says whether it heard them.
- The microphone only confirms expected notes. The app never names a wrong key when it listens; only the screen keys know it.
- While someone plays, nothing jumps and nothing covers the notes: short messages appear as a toast, the current line is always fully visible.
- Aids (staves, bars, colours, names, fingers, next key) are free choices in every piece. The app never switches them by itself.
- A piece opens where the learner left it.

## Figures

- Staves, drawn from the score. They stay readable at 360 px.
- Bars, one per note, with length and optional colours; they help the youngest, who find staves too narrow.
- Keyboard: keys may shrink while the microphone listens, but keep their note names. The one of the acoustic test marks middle C with a dot.

What a figure shows is also there as text for screen readers.

## Sources

- Only works in the public domain: the composer died more than 70 years ago, or it is a folk song. Newer styles come as own compositions.
- Every piece names the source of its tune in `source`; the arrangement is our own, CC BY 4.0. Compare tunes with free scores.
- The songs for playing freely come from the first Piano Buddy; the creator confirmed them as public domain on 2026-12-29.
- Didactics: `docs/klavierdidaktik.md`, which marks what is verified. Microphone: `docs/microphone-trial.md`.
- Recordings of people never go into the repository, unless the person explicitly wants it.

## Adding a chapter or round

A piece on the path:

1. Write `src/data/pieces/<id>.abc` and `<id>.yaml`; `ode-1` is the pattern. At most one big new thing per piece, notes from A2 to C6,
   because the microphone hears no others.
2. Add the route with `group`, title and description to `src/app.yaml`, and a row to the table in `docs/repertoire.md`.
3. Run `node src/score-import/index.ts`. It checks the piece and names every problem.

A song for playing freely: put the MusicXML file into `src/data/songs/`, add it to `collections.yaml`, run the same command.

A part of the acoustic test: change `src/data/acoustic-test.json` (white keys only), add `part-<id>` to both message files, and adjust the numbers in
`src/core/acoustic-test/contract.test.ts`.

Then play it in the app at 360 px and run `npx --no -- lernapps check`. Left hand and fingering need a person at a piano; say so when nobody has
tried them.

## Rules learned from mistakes

- Beginning with „Hänschen klein“ is too childish for teenagers and adults. The „Ode an die Freude“ comes first; keep variety on every stage.
- Start with middle C: beginners find it first, and count the other keys from there.
- Show the notes of the chosen bars before playing starts, not only during it.
- Controls that are rarely needed go into the settings; one start button is enough.
- The first screens had too much text. When in doubt, leave the sentence out.
- A change to the hearing is checked against a whole run in the browser and then on a real piano. Synthetic tones alone missed most attacks,
  and quiet bass notes under a melody are the hard case.
