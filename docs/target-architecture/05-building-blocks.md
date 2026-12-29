# Building Block View

Each block has one responsibility. An interface says what its owner offers or, for an adapter interface, what its owner
asks others to fulfil. Solid arrows mean "uses", dotted arrows mean "fulfils".

## The Adapter Pattern Used Here

| Role | Task | Playing | Seeing | Hearing | Importing |
|---|---|---|---|---|---|
| Consumer | defines the interface | Practice Room | Practice Room | Practice Room | Piece Check |
| Adapter | fulfils it | Screen Keys, MIDI Keyboard, Microphone | Bar View, Staff View | Computed Piano | ABC Reader |
| Parent of the adapters | chooses and creates one | Instruments | Score Views | Sound | Notation Readers |

The App asks each parent for an adapter and hands it to the Practice Room. The Practice Room knows only its own
interfaces, never an adapter or its parent. Progress has a single adapter, which the App creates itself.

## Level 1

```arc42
:::diagram
id: building-blocks-level-1
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    bb-platform-runtime["Platform Runtime"]
    bb-app["App"]
    bb-progress-store["Progress Store"]
    bb-practice-room["Practice Room"]
    bb-instruments["Instruments"]
    bb-score-views["Score Views"]
    bb-sound["Sound"]
    subgraph bb-tutor["Tutor"]
        bb-practice["Practice"]
        bb-learning-path["Learning Path"]
        bb-review["Review"]
    end
    bb-score["Score"]
    bb-repertoire["Repertoire"]
    bb-score-import["Score Import"]
    bb-app -.->|"if-host-view"| bb-platform-runtime
    bb-tutor -.->|"if-host-logic"| bb-platform-runtime
    bb-progress-store -.->|"if-remember-progress"| bb-app
    bb-app -->|"if-practise-piece"| bb-practice-room
    bb-app -->|"if-choose-instrument"| bb-instruments
    bb-app -->|"if-choose-view"| bb-score-views
    bb-app -->|"if-start-sound"| bb-sound
    bb-app -->|"if-suggest-piece"| bb-learning-path
    bb-app -->|"if-unlock-stage"| bb-learning-path
    bb-app -->|"if-assess-progress"| bb-review
    bb-learning-path -->|"if-assess-progress"| bb-review
    bb-practice-room -->|"if-judge-playing"| bb-practice
    bb-practice-room -->|"if-find-notes"| bb-score
    bb-score-views -->|"if-find-notes"| bb-score
    bb-practice -->|"if-find-notes"| bb-score
    bb-tutor -->|"if-provide-lessons"| bb-repertoire
    bb-score-import -->|"if-publish-scores"| bb-repertoire
    bb-score-import -->|"if-build-score"| bb-score
```

## Platform Runtime

Hosts the app: builds its pages, keeps its state and passes every action to its logic. External, not ours to change.
It defines what an app must fulfil to be hosted.

```arc42
:::building-block
title: Platform Runtime
id: bb-platform-runtime
technology: @lernapps/app-templates
:::
```

### Open by Address

Opens the start page, the app, or one piece at `app/#<score id>`. An address stays valid once published.

```arc42
:::interface
title: Open by Address
id: if-open-by-address
provider: bb-platform-runtime
protocol: HTTPS, static files
:::
```

### Host App Logic

Asks for the first state of a piece and, for each action, the next state. The logic must be free of the browser and give
the same result for the same actions, because the build replays them.

```arc42
:::interface
title: Host App Logic
id: if-host-logic
provider: bb-platform-runtime
protocol: TypeScript
:::
```

### Host App View

Asks for a component that shows the current state and reports the learner's actions.

```arc42
:::interface
title: Host App View
id: if-host-view
provider: bb-platform-runtime
protocol: Vue
:::
```

## App

Carries a learner through a visit: restores progress, shows path, self-test or practice room, and saves progress.
It puts the parts together: it gets instrument, view and sound from their parents and hands them to the Practice Room.

```arc42
:::building-block
title: App
id: bb-app
technology: Vue
requires: if-practise-piece, if-choose-instrument, if-choose-view, if-start-sound, if-suggest-piece, if-unlock-stage, if-assess-progress
realizes: if-host-view
implements: concept-optional-aids
:::
```

### Learn Pieces

Lets a learner pick a piece, practise it, confirm "Ja, kann ich alles" to open the next stage, and set each aid.

```arc42
:::interface
title: Learn Pieces
id: if-learn-pieces
provider: bb-app
protocol: Browser
:::
```

### Take Progress Along

Writes all progress to a file, and merges such a file into the progress on this device after the learner agreed. Refuses files of
other apps and broken ones.

```arc42
:::interface
title: Take Progress Along
id: if-take-progress-along
provider: bb-app
protocol: JSON file
:::
```

### Remember Progress

Asks for the saved progress, and for new progress to be kept until the next visit. If nothing can be kept, the app must
go on without an error.

```arc42
:::interface
title: Remember Progress
id: if-remember-progress
provider: bb-app
protocol: TypeScript
:::
```

## Progress Store

Adapter: keeps progress on the device, in the storage of the platform. Created by the App.

```arc42
:::building-block
title: Progress Store
id: bb-progress-store
technology: @lernapps/tooling/storage
realizes: if-remember-progress
implements: concept-adapters
:::
```

## Practice Room

Runs the practice of one piece: shows it, sounds accompaniment and metronome, takes in what is played and shows the
feedback. It defines what it needs from instrument, view and sound.

```arc42
:::building-block
title: Practice Room
id: bb-practice-room
technology: Vue
requires: if-judge-playing, if-find-notes
implements: concept-music-time, concept-optional-aids
:::
```

### Practise a Piece

Practises a given score with the instrument, view and sound handed over, until the learner leaves.

```arc42
:::interface
title: Practise a Piece
id: if-practise-piece
provider: bb-practice-room
protocol: Vue
:::
```

### Hear Played Notes

Asks an instrument to report each note: pitch, pressed or released, and when. The instrument also states whether it can
name wrong keys, notice releases and keep up with a beat.

```arc42
:::interface
title: Hear Played Notes
id: if-hear-played-notes
provider: bb-practice-room
protocol: TypeScript
:::
```

### Show a Passage

Asks a view to show some bars of a score with the chosen aids, and to mark notes as next, right or missed.

```arc42
:::interface
title: Show a Passage
id: if-show-passage
provider: bb-practice-room
protocol: TypeScript
:::
```

### Sound Notes in Time

Asks to sound notes and metronome beats at given musical times, and to say which musical time a played note belongs to.

```arc42
:::interface
title: Sound Notes in Time
id: if-sound-notes
provider: bb-practice-room
protocol: TypeScript
:::
```

## Instruments

Knows which instruments this device supports. Creates the chosen one and releases it again.

```arc42
:::building-block
title: Instruments
id: bb-instruments
technology: TypeScript
implements: concept-adapters
:::
```

```arc42
:::diagram
id: building-blocks-instruments
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    subgraph bb-instruments["Instruments"]
        bb-screen-keys["Screen Keys"]
        bb-midi-keyboard["MIDI Keyboard"]
        bb-microphone["Microphone"]
    end
    bb-practice-room["Practice Room"]
    bb-screen-keys -.->|"if-hear-played-notes"| bb-practice-room
    bb-midi-keyboard -.->|"if-hear-played-notes"| bb-practice-room
    bb-microphone -.->|"if-hear-played-notes"| bb-practice-room
```

### Choose an Instrument

Lists the instruments that work on this device, with the reason for each that does not, and returns the chosen one ready
to play.

```arc42
:::interface
title: Choose an Instrument
id: if-choose-instrument
provider: bb-instruments
protocol: TypeScript
:::
```

### Connect an Instrument

Takes in MIDI messages or the sound of a piano after the learner allowed it.

```arc42
:::interface
title: Connect an Instrument
id: if-connect-instrument
provider: bb-instruments
protocol: Web MIDI, microphone
:::
```

### Screen Keys

Adapter: turns touches, clicks and computer keys into played notes.

```arc42
:::building-block
title: Screen Keys
id: bb-screen-keys
technology: Vue
parent: bb-instruments
realizes: if-hear-played-notes
:::
```

### MIDI Keyboard

Adapter: turns MIDI messages into played notes. Recognises every key exactly.

```arc42
:::building-block
title: MIDI Keyboard
id: bb-midi-keyboard
technology: Web MIDI
parent: bb-instruments
realizes: if-hear-played-notes, if-connect-instrument
:::
```

### Microphone

Adapter: confirms expected notes in the sound of a piano. Cannot name wrong keys.

```arc42
:::building-block
title: Microphone
id: bb-microphone
technology: open, candidate @spotify/basic-pitch
parent: bb-instruments
realizes: if-hear-played-notes, if-connect-instrument
:::
```

## Score Views

Knows the ways to show a score. Creates the view that fits the aids the learner chose.

```arc42
:::building-block
title: Score Views
id: bb-score-views
technology: TypeScript
requires: if-find-notes
implements: concept-adapters, concept-optional-aids
:::
```

```arc42
:::diagram
id: building-blocks-score-views
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    subgraph bb-score-views["Score Views"]
        bb-bar-view["Bar View"]
        bb-staff-view["Staff View"]
    end
    bb-practice-room["Practice Room"]
    bb-bar-view -.->|"if-show-passage"| bb-practice-room
    bb-staff-view -.->|"if-show-passage"| bb-practice-room
```

### Choose a View

Returns a view for the chosen aids: bars, colours, note names, finger numbers, staves.

```arc42
:::interface
title: Choose a View
id: if-choose-view
provider: bb-score-views
protocol: TypeScript
:::
```

### Bar View

Adapter: shows notes as bars whose length is their duration.

```arc42
:::building-block
title: Bar View
id: bb-bar-view
technology: Vue, SVG
parent: bb-score-views
realizes: if-show-passage
:::
```

### Staff View

Adapter: shows notes on staves. The only block at runtime that knows the drawing library.

```arc42
:::building-block
title: Staff View
id: bb-staff-view
technology: abcjs
parent: bb-score-views
realizes: if-show-passage
:::
```

## Sound

Gets sound going on this device after a tap and creates the piano that sounds.

```arc42
:::building-block
title: Sound
id: bb-sound
technology: TypeScript
implements: concept-adapters
:::
```

```arc42
:::diagram
id: building-blocks-sound
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    subgraph bb-sound["Sound"]
        bb-computed-piano["Computed Piano"]
    end
    bb-practice-room["Practice Room"]
    bb-computed-piano -.->|"if-sound-notes"| bb-practice-room
```

### Start Sound

After a tap, unlocks audio and returns a piano ready to sound, or says why the device stays silent.

```arc42
:::interface
title: Start Sound
id: if-start-sound
provider: bb-sound
protocol: TypeScript
:::
```

### Computed Piano

Adapter: computes piano tones from overtones and owns the audio clock. A piano from recordings could stand beside it.

```arc42
:::building-block
title: Computed Piano
id: bb-computed-piano
technology: Web Audio
parent: bb-sound
realizes: if-sound-notes
implements: concept-music-time
:::
```

## Tutor

Decides what the learner does next and what was right. Free of the browser. It combines practice and path into the logic
the runtime hosts. Blocks of the view reach it through the runtime: they report an action and get the new state.

```arc42
:::building-block
title: Tutor
id: bb-tutor
technology: TypeScript
requires: if-provide-lessons
realizes: if-host-logic
:::
```

```arc42
:::diagram
id: building-blocks-tutor
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    subgraph bb-tutor["Tutor"]
        bb-practice["Practice"]
        bb-learning-path["Learning Path"]
        bb-review["Review"]
    end
    bb-score["Score"]
    bb-learning-path -->|"if-assess-progress"| bb-review
    bb-practice -->|"if-find-notes"| bb-score
```

### Practice

Leads through the eight steps of a piece and judges playing, either waiting for the right notes or in time.

```arc42
:::building-block
title: Practice
id: bb-practice
technology: TypeScript
parent: bb-tutor
requires: if-find-notes
implements: concept-music-time
:::
```

#### Judge Playing

Takes a played note with its musical time and what the instrument can recognise. Returns right, early, late, missed or
wrong key, the notes expected next, and whether the section is mastered. Says "wrong key" only if the instrument can tell.

```arc42
:::interface
title: Judge Playing
id: if-judge-playing
provider: bb-practice
protocol: TypeScript
:::
```

### Learning Path

Knows the order of pieces, what each one teaches and what that builds on.

```arc42
:::building-block
title: Learning Path
id: bb-learning-path
technology: TypeScript
parent: bb-tutor
requires: if-assess-progress
implements: concept-skills
:::
```

#### Suggest a Piece

For given progress, returns the open stages, the piece that fits next and, if a skill is missing, the piece that helps.

```arc42
:::interface
title: Suggest a Piece
id: if-suggest-piece
provider: bb-learning-path
protocol: TypeScript
:::
```

#### Unlock a Stage

For a closed stage, lists the skills taught before it and which of them were already played. On confirmation, opens the
stage and all before it. Checks nothing.

```arc42
:::interface
title: Unlock a Stage
id: if-unlock-stage
provider: bb-learning-path
protocol: TypeScript
:::
```

### Review

Concludes from dated observations what is learned, what is due again and where it is hardest. The only block that knows these
rules, so they can change without touching practice, path or stored progress.

```arc42
:::building-block
title: Review
id: bb-review
technology: TypeScript
parent: bb-tutor
:::
```

#### Assess Progress

For given observations and a given day, returns per bar and hand: works, settled, in time, due. Names the hardest bar.

```arc42
:::interface
title: Assess Progress
id: if-assess-progress
provider: bb-review
protocol: TypeScript
:::
```

## Score

Owns the model of music that all other blocks share. Knows no file format, device or drawing library.

```arc42
:::building-block
title: Score
id: bb-score
technology: TypeScript
:::
```

### Find Notes

Returns the notes of a hand, a section or a moment, with start, length, name, finger and syllable. Measures range, leaps
and note lengths.

```arc42
:::interface
title: Find Notes
id: if-find-notes
provider: bb-score
protocol: TypeScript
:::
```

### Build a Score

Builds a score from notes and refuses an impossible one, such as hands of different length in a bar.

```arc42
:::interface
title: Build a Score
id: if-build-score
provider: bb-score
protocol: TypeScript
:::
```

## Repertoire

Holds the pieces: sources, lessons, skills and path. Data only. The format is in [Content format](../content-format.md).

```arc42
:::building-block
title: Repertoire
id: bb-repertoire
technology: ABC, YAML, JSON
implements: concept-skills
:::
```

### Contribute a Piece

Takes a score file and a lesson file per score, and one entry in the path.

```arc42
:::interface
title: Contribute a Piece
id: if-contribute-piece
provider: bb-repertoire
protocol: Files
:::
```

### Publish Checked Scores

Hands out all sources and takes the checked scores that replace the previous ones.

```arc42
:::interface
title: Publish Checked Scores
id: if-publish-scores
provider: bb-repertoire
protocol: Files
:::
```

### Provide Lessons

Provides checked scores, their lessons, the skills and the path.

```arc42
:::interface
title: Provide Lessons
id: if-provide-lessons
provider: bb-repertoire
protocol: JSON import
:::
```

## Score Import

Turns contributed files into checked scores before the build. Never runs in the browser.

```arc42
:::building-block
title: Score Import
id: bb-score-import
technology: TypeScript, Node
requires: if-publish-scores, if-build-score
:::
```

```arc42
:::diagram
id: building-blocks-score-import
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    subgraph bb-score-import["Score Import"]
        bb-piece-check["Piece Check"]
        subgraph bb-notation-readers["Notation Readers"]
            bb-abc-reader["ABC Reader"]
        end
    end
    bb-abc-reader -.->|"if-read-notation"| bb-piece-check
    bb-piece-check -->|"if-choose-reader"| bb-notation-readers
```

### Import Pieces

Checks and imports all pieces. Reports each problem in one line with file and bar, and then publishes nothing.

```arc42
:::interface
title: Import Pieces
id: if-import-pieces
provider: bb-score-import
protocol: Command line
:::
```

### Piece Check

Makes sure that a piece is sound and fits the path: at most one new skill, prerequisites earlier, source named, measured
notes match the lesson.

```arc42
:::building-block
title: Piece Check
id: bb-piece-check
technology: TypeScript
parent: bb-score-import
requires: if-choose-reader
realizes: if-import-pieces
implements: concept-skills
:::
```

#### Read a Notation

Asks for the notes in a text and a list of everything that could not be taken over.

```arc42
:::interface
title: Read a Notation
id: if-read-notation
provider: bb-piece-check
protocol: TypeScript
:::
```

### Notation Readers

Knows the supported formats and creates the reader for a file.

```arc42
:::building-block
title: Notation Readers
id: bb-notation-readers
technology: TypeScript
parent: bb-score-import
implements: concept-adapters
:::
```

#### Choose a Reader

Returns the reader for a file name, or the list of supported formats.

```arc42
:::interface
title: Choose a Reader
id: if-choose-reader
provider: bb-notation-readers
protocol: TypeScript
:::
```

#### ABC Reader

Adapter: reads ABC notation. A MusicXML reader joins it when a piece needs one.

```arc42
:::building-block
title: ABC Reader
id: bb-abc-reader
technology: abcjs
parent: bb-notation-readers
realizes: if-read-notation
:::
```

## Source Folders

Planned; the paths join the model when the code exists.

| Folder | Blocks |
|---|---|
| `src/core/practice`, `src/core/learning-path` | Tutor |
| `src/core/score` | Score |
| `src/ui/app`, `src/ui/progress-store` | App, Progress Store |
| `src/ui/practice-room` | Practice Room and its interfaces |
| `src/ui/instruments`, `src/ui/score-views`, `src/ui/sound` | parents with their adapters |
| `src/data` | Repertoire |
| `tools/score-import` | Score Import |
