# Runtime View

<!-- From @lernapps/app-templates 0.46.0 (the generic part and the interactive extension): lernapps update replaces this file except the app sections, between <!-- app: begin … --> and <!-- app: end … -->, which hold the app's own architecture. -->

Six scenarios that every app shares. Each extension adds its archetype's own scenarios.

## Opening the pages

A learner, teacher or parent opens the app's address. The host serves static pages that the build rendered. What a
page shows without JavaScript depends on the archetype. The language switch is a plain link to the same page in the
other language. An unknown address gets the 404 page, which leads to the start page.

```arc42
:::runtime-scenario
id: scenario-pages
title: Opening the pages
trigger: A learner, teacher or parent opens the app's address
involves: bb-render, bb-runtime
:::
```

## Learning in the browser

The page starts the archetype's code. Where the archetype draws at random, it takes the seed from the address. The
code shows the learner's progress and announces changes to screen readers. Its texts are in the page's language.

```arc42
:::runtime-scenario
id: scenario-learn
title: Learning in the browser
trigger: The learner opens a page with JavaScript and answers, practises or plays
involves: bb-shell, bb-tooling
:::
```

## Remembering on the device, storage blocked or full

The app loads and saves values through the storage wrapper. When storage is blocked or full, loading gives nothing
and saving fails. The app keeps working and remembers nothing.

```arc42
:::runtime-scenario
id: scenario-device-storage
title: Remembering on the device, storage blocked or full
trigger: The archetype's code loads or saves a value
involves: bb-shell, bb-tooling
:::
```

## Working with the skills

The creator's assistant loads the app's skills. It writes what the archetype allows and runs `lernapps check`.
`lernapps update` brings new versions of the platform's skills.

```arc42
:::runtime-scenario
id: scenario-skills
title: Working with the skills
trigger: The creator's assistant starts work on the app
involves: bb-skills, bb-tooling
:::
```

## Building with the checks

The build first validates what the creator wrote and runs the archetype's checks. Only then does it write every page
in every language. Any problem fails the build with one line per problem.

```arc42
:::runtime-scenario
id: scenario-build
title: Building with the checks
trigger: The creator, a git hook or CI runs the build
involves: bb-tooling, bb-archetype-runtime, bb-build, bb-validation, bb-render, bb-runtime-texts, bb-runtime
:::
```

## End-to-end tests before a push

The pre-push hook and CI serve the built app and run the archetype's tests in a browser, at desktop width and at
360 px. The test cases come from what the creator wrote. `lernapps check` also tests accessibility, width and requests
on every page it visits.

```arc42
:::runtime-scenario
id: scenario-e2e
title: End-to-end tests before a push
trigger: The pre-push hook or CI runs lernapps check --pre-push
involves: bb-tooling, bb-e2e, bb-render, bb-shell, bb-runtime-texts
:::
```


The interactive archetype's own scenarios, besides the generic ones.

## Playing on the app page

The learner opens the app page, possibly with a seed, a route or data from another app in the address.
The app starts in that round and route; without a seed it starts a random round.
The learner plays with keys, pointer or touch. Each input changes the state, and the app shows the new state.
When the app moves on its own, its state changes with time too.
A route link starts the same round in another mode or level.
The language switch opens the same round in the other language.
Texts follow the page's language, and screen readers announce changes.

```arc42
:::runtime-scenario
id: scenario-play
title: Playing on the app page (input, ticks, route change)
trigger: The learner opens the app page, gives an input, or follows a route link
involves: bb-render, bb-shell, bb-interactive-core, bb-interactive-data, bb-interactive-ui, bb-interactive-messages, bb-tooling
:::
```

## Building with the playthroughs

The creator, a git hook or CI runs the build. It checks the description, the playthroughs and the UI.
It checks that the core keeps its contract and that every route starts.
It plays every playthrough twice and compares both plays with each other and with the expected states.
Only when all of this passes does it write the pages.

```arc42
:::runtime-scenario
id: scenario-interactive-build
title: Building with the playthroughs
trigger: The creator, a git hook or CI runs the build
involves: bb-build, bb-validation, bb-component-rules, bb-interactive-description, bb-interactive-core, bb-interactive-playthroughs, bb-render, bb-runtime-texts
:::
```

## Browser playthroughs

Before a push and in CI, the end-to-end tests check both pages without JavaScript in every language.
Then they play each playthrough in the browser at its address, with no time passing but its ticks.
After each step they compare the state and the announcement with the expected ones.
They also check that a route change and back gives the starting state again.
In an app with more languages they check that the other language shows the same state.

```arc42
:::runtime-scenario
id: scenario-browser-playthroughs
title: Browser playthroughs in the end-to-end tests
trigger: The pre-push hook or CI runs lernapps check --pre-push
involves: bb-e2e, bb-interactive-description, bb-interactive-playthroughs, bb-shell, bb-interactive-core, bb-interactive-ui, bb-runtime-texts, bb-tooling
:::
```

<!-- app: begin -->

## Taking the acoustic test

The Tutor starts the test at its address, and the App creates the microphone. It listens to the quiet room for three seconds. Then the view shows the keys of a moment. After an attack the
microphone waits about 200 ms for enough sound and reports the strength of each note. The logic asks Hearing which keys sound and moves on, whether
or not it recognised the keys. If the microphone is blocked, the view says so and stays at the introduction.

```arc42
:::runtime-scenario
id: scenario-acoustic-test
title: Taking the acoustic test
trigger: The learner turns on the microphone and presses the shown keys
involves: bb-app, bb-tutor, bb-acoustic-test-view, bb-microphone, bb-acoustic-test-logic, bb-hearing
:::
```

## Practising a passage

The App opens the piece where the learner left it, as Learning Path says; a new piece opens at its first passage. The Practice Room starts the microphone, listens to the quiet
room for two seconds and shows the first notes. The microphone reports each attack; Practice confirms the asked notes and
goes on, or stays and says so. After the last note, Practice names per bar where the learner hesitated. The App adds the
round to the progress and stores it. The result lies over the page for
three seconds, while the page already shows what comes next. After that, or as soon as the learner plays on, the next round begins: the passage that follows, or the same one after a stumble. The microphone
stays open meanwhile. If one of several notes was not heard and the learner plays on, the app passes that note, but only once in a row. While the app
itself sounds, the Practice Room ignores the microphone. If the microphone
is blocked, the learner can play on the screen.

```arc42
:::runtime-scenario
id: scenario-practise-passage
title: Practising a passage
trigger: The learner chooses "Play on the piano"
involves: bb-path-page, bb-app, bb-tutor, bb-repertoire, bb-score, bb-screen-keys, bb-sound, bb-learning-path, bb-practice-room, bb-microphone, bb-practice, bb-hearing, bb-score-views, bb-progress, bb-review, bb-progress-store
:::
```

## Playing a song freely

The Library Page shows the songs that the Library offers. The learner taps one, or loads a file: Note Files unpacks it, MusicXML
reads it, and the page shows its first bars before Progress keeps it. The App hands the song to the Tutor, which starts Free Play
with the whole piece. The room follows each key or sound, or plays the song itself. The browser's back button leads to the list.

```arc42
:::runtime-scenario
id: scenario-play-freely
title: Playing a song freely
trigger: The learner switches to "Play freely" and taps a song or loads notes
involves: bb-app, bb-mode-switch, bb-library-page, bb-note-files, bb-music-xml, bb-library, bb-tutor, bb-free-play, bb-practice, bb-practice-room, bb-progress, bb-progress-store
:::
```

## Saving a recording of the playing

The learner turns on recording in the settings. The Practice Room opens the microphone anew and asks it to keep the last three
minutes. For every attack it notes the strengths and what Practice made of them. On request the File Saver hands out sound and
notes as one file. Turning recording off or leaving the piece drops both. Nothing is stored or sent.

```arc42
:::runtime-scenario
id: scenario-save-recording
title: Saving a recording of the playing
trigger: The app does not recognise notes, and the learner wants to show how it sounded
involves: bb-practice-room, bb-microphone, bb-practice, bb-file-saver
:::
```

## Adding a piece

The import reads the notation, lists what it could not take over and builds the score, which refuses what cannot be played.
Only if every piece is sound does it write the data that the repertoire provides. A test fails while that data is out of date.

```arc42
:::runtime-scenario
id: scenario-add-piece
title: Adding a piece
trigger: Someone adds a score and its lesson and runs the import
involves: bb-score-import, bb-score, bb-repertoire
:::
```

<!-- app: end -->
