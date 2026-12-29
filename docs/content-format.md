# Content format

How pieces, lessons, path and progress are stored. Confirmed on 2026-12-28. The blocks behind it: [architecture](target-architecture/05-building-blocks.md).
File names and keys are English, texts for learners German.

| What | Question | Place | Changes when |
|---|---|---|---|
| Score | Which notes? | `src/data/pieces/<id>.abc` | someone edits the arrangement |
| Lesson | What is new, what to watch? | `src/data/pieces/<id>.yaml` | we explain better |
| Path | In which order? | `src/app.yaml` | we reorder or add pieces |
| Skills | What does it build on? | `src/data/skills.yaml` | we change the didactics |
| Steps | How is every piece learned? | `src/data/steps.yaml` | we change the eight steps |
| Songs | What can I play freely? | `src/data/songs/*.musicxml`, `collections.yaml` | someone adds a song |
| Progress | What can I do? | the browser only | someone practises |

**A new piece costs two small files and one entry in the path, no code.** Each score has exactly one source file.

## Score
```
X:1
T:Ode an die Freude
C:Ludwig van Beethoven
M:4/4
L:1/4
Q:1/4=80
K:C
%%score {R L}
V:R clef=treble
V:L clef=bass
[V:R] !3!E E F G | G F E D | C C D E | E D D2 | E E F G | G F E D | C C D E | D C C2 |]
[V:L] !5!C,4 | !1!G,4 | C,4 | G,4 | C,4 | G,4 | C,4 | G,2 C,2 |]
```

The import turns it into the score model. Per note: start, length, name (F sharp is not G flat), hand, finger, syllable. Also metre, key
and tempo. Times are whole ticks, 48 to a quarter note, so triplets and sixteenths stay exact. Slurs, loudness and pedal join the model when a piece needs them.

Key signatures, sharps, flats and naturals before a note, rests, chords and fingers are read. Triplets, ties and grace notes are not supported yet; the import names them.

## Lesson: only what the notes do not say
```yaml
# src/data/pieces/ode-1.yaml
source: "Melodie: Ludwig van Beethoven, 9. Sinfonie, 4. Satz (1824). Satz: Piano Buddy, CC BY 4.0"
sections: [1-2, 3-4, 1-4, 5-6, 7-8, 5-8, 1-8]   # bars practised as one portion, in this order
teaches: { de: "In diesem Stück lernst du, …", en: "In this piece you learn …" }
```

`teaches` is the only text about playing. It says what the learner learns, not what the page already shows: no fingers, no keys.

Planned: `alsoRight` for a rhythm that counts as well, and `steps` where a lesson differs.

## Path: groups and routes
The path in `src/app.yaml` gives stage, order, title and summary of every piece. The import takes them from there.

```yaml
groups:
  - { id: stage-1, title: { de: Fünf Töne, en: Five notes } }
routes:
  - { id: ode-1, group: stage-1, title: { de: Ode an die Freude, en: Ode to Joy }, description: { de: …, en: … } }
navigation: none                  # the app shows its own path
```

The id is the address, `app/#ode-1`, and stays for good. A piece can return in a harder score: `kanon-1`, later `kanon-2`.

## Songs for playing freely
`src/data/songs/collections.yaml` lists the collections with their MusicXML files and gives titles and composers. The import packs them into
`src/data/songs.json`. A learner's own songs are kept in the same way, with an `id`:

```json
{ "id": "1", "title": "Zwei Töne", "composer": "", "music": "90 4 4 1 -1 10|.2o.1t,2o..1y," }
```

`music` begins with tempo, metre (two numbers), bars, signature (sharps, or flats as a negative number) and the black keys written with
a flat (C = 0, joined by dots). After `|` follow the notes. Each has the ticks since the note before, its length, its key and perhaps its finger,
separated by dots; the first three in base 36. What is as before is left out. `,` ends a note of the right hand, `;` one of the left.

Files from other programs are simplified where the app cannot show them, and the page says how. Files whose metre changes are refused.

## Skills and the self-test
```yaml
# src/data/skills.yaml
five-finger-position: { statement: "Ich spiele fünf Töne, ohne die Hand zu bewegen." }
left-hand-leap: { statement: "Meine linke Hand springt und trifft.", needs: [five-finger-position] }
```

Stage 1 is open; the others are closed but visible. Tapping a closed stage shows one page:

> **Das kam bisher dran**
> - Ich spiele fünf Töne, ohne die Hand zu bewegen. ✓ *gespielt*
> - Ich halte lange Töne aus.
> - Meine linke Hand springt und trifft.
>
> **[ Ja, kann ich alles ]**  [ Noch nicht ]

- "Ja, kann ich alles" opens the stage and all before it. Nothing is checked; the skills count as shown.
- "Noch nicht" leads to the piece that practises the first open skill.
- After two pieces of a stage the app offers the page by itself. There is no other way to unlock.
- A link to a piece always opens it, even in a closed stage.
- The next suggestion is the first unplayed piece in an open stage whose needed skills are shown.

## What the import checks
Today: full bars, both hands equally long, a source, sections inside the piece in which each hand plays, notes from A2 to C6, a route with
a stage. Planned:

1. Both hands have the same length in every bar.
2. A score teaches at most one big new skill.
3. A needed skill is taught by an earlier piece.
4. Measured range, leaps, note lengths and black keys match the lesson.
5. Every score names its source.
6. Every skill has a statement, and at least one piece teaches it.

## Progress
The app keeps what it observed, not what it concluded. A verdict such as "learned" is calculated when it is needed. So the rule can
change later, and progress stays.

```json
{ "v": 1, "place": "piano",
  "aids": { "staves": true, "bars": false, "colours": false, "names": true, "fingers": false, "nextKey": true },
  "last": { "kanon-1": { "part": "R", "from": 1, "to": 2 }, "ode-1": { "part": "B", "from": 3, "to": 4 } },
  "openUntil": "stage-2", "confirmed": ["five-finger-position"],
  "scores": { "ode-1": { "R": { "1": [[20815, 4, 2, 1, 0, 0], [20817, 2, 2, 0, 0, 60]] } } } }
```

`last` holds per piece the hand and bars to go on with; the piece practised last stands last. When two devices are brought together, this
device wins piece by piece.

`mode` is the half of the app used last, `learn` or `free`. `songs` holds the learner's own songs, newest first, at most 20,000 characters.

`place` is where the learner plays, `piano` or `screen`; `aids` is what they want to see. `records` says whether to keep a recording of the
playing; the recording itself is never stored. All are missing until the learner changes them.

Per score, hand (`R`, `L`, `B` for both together) and bar it holds the last three days of practice, newest last. One day is one list:

| Place | Meaning |
|---|---|
| 1 | day on the learner's calendar, counted from 1970-01-01 |
| 2 | rounds that day |
| 3 | rounds without a stumble in a row, at the end of that day |
| 4 | stumbles that day |
| 5 | notes early, late, missed or wrong that day, as far as the instrument can tell |
| 6 | tempo of the last clean round in time, 0 for "Warten" |

- Days, not times: enough for repeating, and it says less about the person.
- Bars, not sections: sections can be cut anew at any time. If the notes of a bar change, only that bar starts again.
- The platform allows 100 kB at two bytes per character. All 20 pieces (283 bars), practised right, left and with both hands, would
  exceed that. So above 90 kB the pieces not practised for longest keep only their last two days, and only the last one if own songs take the room. A test proves that the whole repertoire fits.
- `v` is the version. The app reads every older version and turns it into the newest. It never throws away what it does not know.

### What the app concludes
All limits stand in one place, `src/data/learning-rules.json`. They are assumptions, to be tried with learners.

| Conclusion | Rule |
|---|---|
| stumble | the pause before a note is more than twice the learner's usual pace in this round, measured per beat |
| works ("klappt") | two rounds in a row without a stumble |
| settled ("sitzt") | works on two different days |
| in time ("im Takt") | works at the chosen tempo |
| due for review | the time since the last practice is longer than twice the gap between the last two good days, at least 2 and at most 60 days |
| hardest spot | the bar with the most stumbles per round on the last day |

Ageing never takes anything away: a bar that is due is offered for review, and stages stay open. An overheard note looks like a stumble,
so the app says "hier hast du gezögert", not "falsch".

### Taking progress along
Export writes one file, import reads it. The envelope knows nothing about pianos, so any app can use it:

```json
{ "format": "lernapps-progress", "formatVersion": 1, "app": "pianobuddy", "exported": "2026-12-28", "data": { "v": 1 } }
```

- Import checks app and version first, shows what the file holds, and asks before it changes anything.
- It merges: per bar the days of both sides are put together and the last three stay. So two devices can be brought together.
- Broken or foreign files change nothing.

## Tried so far
- `abcjs` 6.7.3 reads Ode and Kanon without a browser; both hands have equal length, fingers and syllables arrive.
- Ode and Kanon survive ABC → score → ABC → score unchanged. A one-voice MusicXML song from `pianobuddy` gives the same model.
- Not tried: triplets, accidentals, chords, ties, repeats, two-voice MusicXML; staves at 360 px.
