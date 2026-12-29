# Runtime View

## Start Practising

The App gets instrument, view and sound from their parents and hands them to the Practice Room. If MIDI is not available,
Instruments says why and offers the screen keys.

```arc42
:::runtime-scenario
id: rs-start-practice
title: Start practising
trigger: The learner opens a piece
involves: bb-app, bb-instruments, bb-midi-keyboard, bb-screen-keys, bb-score-views, bb-staff-view, bb-bar-view, bb-sound, bb-computed-piano, bb-practice-room, bb-platform-runtime, bb-progress-store, bb-score, bb-tutor, bb-repertoire
:::
```

```arc42
:::diagram
id: sequence-start-practice
view: sequence
notation: mermaid-sequence
scenario: rs-start-practice
aliases: app=bb-app, instruments=bb-instruments, views=bb-score-views, sound=bb-sound, room=bb-practice-room
:::
```

```mermaid
sequenceDiagram
    participant app as App
    participant instruments as Instruments
    participant views as Score Views
    participant sound as Sound
    participant room as Practice Room
    app->>instruments: choose MIDI
    instruments->>instruments: create MIDI Keyboard
    instruments-->>app: instrument
    app->>views: choose staves with finger numbers
    views-->>app: view
    app->>sound: start after tap
    sound-->>app: piano
    app->>room: practise score with instrument, view and piano
```

## Play a Note in Time

The note carries the time it was played. So a late screen update does not change the judgement.

```arc42
:::runtime-scenario
id: rs-play-note
title: Play a note in time
trigger: The learner presses a key
involves: bb-midi-keyboard, bb-microphone, bb-practice-room, bb-computed-piano, bb-platform-runtime, bb-tutor, bb-practice, bb-score, bb-staff-view
:::
```

```arc42
:::diagram
id: sequence-play-note
view: sequence
notation: mermaid-sequence
scenario: rs-play-note
aliases: midi=bb-midi-keyboard, room=bb-practice-room, piano=bb-computed-piano, runtime=bb-platform-runtime, practice=bb-practice, view=bb-staff-view
:::
```

```mermaid
sequenceDiagram
    participant midi as MIDI Keyboard
    participant room as Practice Room
    participant piano as Computed Piano
    participant runtime as Platform Runtime
    participant practice as Practice
    participant view as Staff View
    midi->>room: E4 pressed, device time
    room->>piano: which musical time is that?
    piano-->>room: beat 1.02
    room->>runtime: action: played E4 at beat 1.02
    runtime->>practice: judge
    practice-->>runtime: right, next is F4
    runtime-->>room: new state
    room->>view: mark E4 right, F4 next
```

## Unlock a Stage

The learner taps a closed stage. The page lists what was taught before. "Ja, kann ich alles" opens the stage and the App
saves it. "Noch nicht" leads to the piece that practises the first open skill.

```arc42
:::runtime-scenario
id: rs-unlock
title: Unlock a stage
trigger: The learner taps a closed stage
involves: bb-app, bb-learning-path, bb-progress-store
:::
```

## Add a Piece

The author adds two files and one entry in the path and runs the import. The check asks for a reader, builds the score and
compares it with the lesson. On a problem it names file and bar and publishes nothing.

```arc42
:::runtime-scenario
id: rs-add-piece
title: Add a piece
trigger: An author runs the import
involves: bb-repertoire, bb-score-import, bb-piece-check, bb-notation-readers, bb-abc-reader, bb-score
:::
```
