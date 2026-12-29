# Building Blocks

<!-- From @lernapps/app-templates 0.46.0 (the generic part and the interactive extension): lernapps update replaces this file except the app sections, between <!-- app: begin … --> and <!-- app: end … -->, which hold the app's own architecture. -->

The generic part has three roots that every app shares: the shared runtime of `@lernapps/app-templates`, the tooling
helpers of `@lernapps/tooling` and the skills the app commits.

Each archetype's extension adds the rest of level 1. It defines the runtime `bb-archetype-runtime` with the parts
`bb-build`, `bb-validation`, `bb-render`, `bb-shell`, `bb-e2e` and `bb-runtime-texts`, under exactly these ids. It
also defines the parts the creator writes; one of them provides `if-archetype-content`. Parts that only some
archetypes have are in their extensions. A loading indicator (`dec-no-size-limit`) and a settings dialog
(`dec-no-settings`) are not part of the frame.

Paths are relative to the root of `lernapps/app-templates`. In an app's copy, a template folder's paths lose the
folder prefix. An app's architecture is this part followed by its extension, so the level-1 view of a whole app is in
its extension.

## Level 1: the generic roots

```arc42
:::diagram
id: building-blocks-generic
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    subgraph bb-runtime["Shared runtime (runtime/shared)"]
        bb-blocks["Content blocks (runtime/shared/blocks)"]
    bb-questions["Questions (runtime/shared/questions)"]
    bb-component-rules["Component rules (runtime/shared/vue-code.ts)"]
    end
    bb-tooling["Tooling helpers (@lernapps/tooling)"]
    bb-skills["Skills (.agents/skills)"]
```

## Shared runtime

Built. The code the archetypes' runtimes share. It provides:

- the page trees in every declared language, with the language switch and the 404 page;
- learner texts by language;
- reading content from YAML and reporting its problems by file and line;
- restricted Markdown and formulas;
- the frame of every page, with header, footer, and light and dark colours;
- the examples check, which runs an exercise's examples through the same checker as the page;
- Vue at build, for archetypes with components;
- the content blocks, the questions and the component rules (below).

The app never edits it.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::building-block
id: bb-runtime
title: Shared runtime
technology: TypeScript
implements: concept-languages, concept-readable-without-js
:::
```

### Shared runtime modules

The archetype's runtime uses them at build and in its tests.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-shared-runtime
title: Page trees, languages, examples check, Vue at build
provider: bb-runtime
protocol: TypeScript imports (runtime/shared)
:::
```

### Content blocks

Built, for every archetype that shows content. The blocks are prose, a formula, a figure, a labelled figure, a table,
a quotation and program code, with the credit of an image or quotation. Images come from the app's `src/images/`.
This block owns their schema, their checks, their rendering and their look. The quiz shows them as material of a
question, the explainer as blocks of a page.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::building-block
id: bb-blocks
title: Content blocks
parent: bb-runtime
technology: TypeScript
:::
```

#### Content blocks interface

Validation and rendering of an archetype use their types, checks and renderer.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-blocks
title: The content blocks (checkMaterial, renderMaterial, materialIn)
provider: bb-blocks
protocol: TypeScript imports (runtime/shared/blocks), @lernapps/app-templates/blocks
:::
```

### Questions

Built, for every archetype that has questions. It holds the seven question types and decides what counts as a right
answer. The same decision holds at build, in the browser and in the tests. The quiz asks the questions; the explainer
uses them in its exercises. Neither archetype imports the other.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::building-block
id: bb-questions
title: Questions
parent: bb-runtime
technology: TypeScript
:::
```

#### Questions interface

Validation, rendering, browser code and tests of an archetype use the question types and their checker.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-questions
title: The question types, rendering, engine and checker
provider: bb-questions
protocol: TypeScript imports (runtime/shared/questions), @lernapps/app-templates/questions
:::
```

### Component rules

Built, for every archetype that has Vue components. It checks a component and the app's modules it imports against
the concept "Component rules" (chapter 8). Each archetype sets which modules count as the app's own.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::building-block
id: bb-component-rules
title: Component rules
parent: bb-runtime
technology: TypeScript, Vue SFC compiler
implements: concept-component-rules
:::
```

#### Component rules interface

An archetype's validation runs these checks on its components.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-component-rules
title: The code checks of a component (codeProblems, with the archetype's scope)
provider: bb-component-rules
protocol: TypeScript imports (runtime/shared/vue-code.ts)
:::
```

## Tooling helpers

Built. The parts of `@lernapps/tooling` that every app uses. Rules, helpers and guidance reach the app through
updates, without edits. The block provides:

- the build preset: lint with the lernapps rules, type check, format, unit tests and git hooks;
- lint rules for the platform's rules;
- `lernapps check`, which tests the built app;
- the test browser setup at desktop width and 360 px;
- small device storage, accessibility helpers and translation.

The skills are a block of their own. Large storage (IndexedDB) is left out (`dec-small-storage`).

```arc42
:::ignore H014 @lernapps/tooling is installed in node_modules (node_modules/@lernapps/tooling), which git does not track, and the validator resolves paths only among tracked files (E011)
:::
:::building-block
id: bb-tooling
title: Tooling helpers
technology: TypeScript, vite-plus, Playwright (@lernapps/tooling, an optional peer of this package)
implements: concept-accessibility, concept-component-rules, concept-device-storage, concept-languages, concept-readable-without-js
:::
```

### Preset interface

The app's build configuration uses the preset with its archetype's plugin.

```arc42
:::ignore H014 the interface is in @lernapps/tooling, installed in the untracked node_modules (archetypes/shared/preset.ts)
:::
:::interface
id: if-preset
title: lernapps() preset
provider: bb-tooling
protocol: TypeScript import, @lernapps/tooling/preset
:::
```

### Check command

The creator's assistant, the pre-push hook and CI run `lernapps check`. Its report names each rule that failed.

```arc42
:::ignore H014 the interface is in @lernapps/tooling, installed in the untracked node_modules (check/)
:::
:::interface
id: if-lernapps-check
title: lernapps check command
provider: bb-tooling
protocol: CLI, validation report
:::
```

### Device storage interface

Loads, saves and removes values under the app's prefix. The app keeps working when storage is blocked or full.

```arc42
:::ignore H014 the interface is in @lernapps/tooling, installed in the untracked node_modules (archetypes/shared/storage.ts)
:::
:::interface
id: if-device-storage
title: createStorage(app)
provider: bb-tooling
protocol: TypeScript import, @lernapps/tooling/storage
:::
```

### Accessibility helpers interface

Announces changes to screen readers, moves the focus and tells whether the learner wants less motion.

```arc42
:::ignore H014 the interface is in @lernapps/tooling, installed in the untracked node_modules (archetypes/shared/a11y.ts)
:::
:::interface
id: if-a11y
title: announce, moveFocus, prefersReducedMotion
provider: bb-tooling
protocol: TypeScript import, @lernapps/tooling/a11y
:::
```

### Translator interface

Code gets learner texts from the translator, never as strings in code.

```arc42
:::ignore H014 the interface is in @lernapps/tooling, installed in the untracked node_modules (archetypes/shared/i18n.ts)
:::
:::interface
id: if-translator
title: translator(messages)
provider: bb-tooling
protocol: TypeScript import, @lernapps/tooling/i18n
:::
```

## Skills

Built in the tooling. An app commits its skills under `.agents/skills/`: one for every app, one for its archetype,
some for content and listing, and the app's own content guide. `lernapps update` replaces the platform's skills and
leaves the app's own alone. The skills hold the guidance that no check can give (`dec-skill-interface`).

```arc42
:::ignore H014 the skills are committed in each app under .agents/skills; this repository has none
:::
:::building-block
id: bb-skills
title: Skills
technology: Markdown skills (SKILL.md), from the skills/ folder of @lernapps/tooling
implements: concept-low-stimulation
:::
```

### Skills interface

The creator's assistant loads the skills before it works on the app.

```arc42
:::ignore H014 the skills are committed in each app under .agents/skills; this repository has none
:::
:::interface
id: if-skills
title: Skill texts (lernapps-app, the archetype's skill, the content skills, app-content)
provider: bb-skills
protocol: Markdown (SKILL.md) loaded by the assistant
:::
```


The interactive archetype's extension of the generic architecture (`docs/arc42/` at the root of
`lernapps/app-templates`). In an interactive app, doing is the content.
It has a static start page and one app page. On the app page the shell runs the app's deterministic core and shows its
state with the app's Vue components. Hash routes select modes and levels.

The runtime ships the build step, the pages, the shell and the end-to-end tests.
The creator writes the description, the core, the UI, the data, the messages and the playthroughs, and `src/main.ts`.
The archetype reuses the explainer's component rules. It has no tutor handoff, task numbers, exercise contract or
examples check; its playthroughs take the examples' role. Only the start page reads without JavaScript.

An app gets this architecture as a copy and adds its own blocks below the core, the UI and the data.
It writes its part between the markers `<!-- app: begin … -->` and `<!-- app: end … -->`.
The tooling keeps that part when it replaces the rest.
The creator's assistant follows the skill `lernapps-interactive` (`if-skills`).

## Level 1 (interactive app)

```arc42
:::diagram
id: building-blocks-interactive-level-1
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    subgraph bb-runtime["Shared runtime"]
        bb-component-rules["Component rules"]
    end
    bb-tooling["Tooling helpers"]
    bb-archetype-runtime["Interactive runtime"]
    bb-interactive-description["Description"]
    bb-interactive-core["Core"]
    bb-interactive-ui["UI"]
    bb-interactive-data["Data"]
    bb-interactive-messages["Messages"]
    bb-interactive-playthroughs["Playthroughs"]
    bb-archetype-runtime -->|"if-shared-runtime"| bb-runtime
    bb-archetype-runtime -->|"if-component-rules"| bb-component-rules
    bb-archetype-runtime -->|"if-preset"| bb-tooling
    bb-interactive-core -->|"if-interactive-data"| bb-interactive-data
    bb-interactive-ui -->|"if-messages"| bb-interactive-messages
    bb-interactive-ui -->|"if-a11y"| bb-tooling
    bb-interactive-ui -->|"if-translator"| bb-tooling
```

## Level 2: the interactive runtime

```arc42
:::diagram
id: building-blocks-interactive-runtime
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    subgraph bb-archetype-runtime["Interactive runtime"]
        bb-build["Build step"]
        bb-validation["Description validation"]
        bb-render["Page rendering"]
        bb-shell["Shell"]
        bb-e2e["End-to-end tests"]
        bb-runtime-texts["Runtime texts"]
    end
    bb-interactive-description["Description"]
    bb-interactive-core["Core"]
    bb-interactive-ui["UI"]
    bb-interactive-playthroughs["Playthroughs"]
    bb-tooling["Tooling helpers"]
    bb-build -->|"if-archetype-content"| bb-interactive-description
    bb-build -->|"if-playthrough-format"| bb-interactive-playthroughs
    bb-build -->|"if-core-contract"| bb-interactive-core
    bb-validation -->|"if-archetype-content"| bb-interactive-description
    bb-validation -->|"if-playthrough-format"| bb-interactive-playthroughs
    bb-validation -->|"if-runtime-texts"| bb-runtime-texts
    bb-render -->|"if-archetype-content"| bb-interactive-description
    bb-render -->|"if-runtime-texts"| bb-runtime-texts
    bb-shell -->|"if-core-contract"| bb-interactive-core
    bb-shell -->|"if-root-component"| bb-interactive-ui
    bb-e2e -->|"if-archetype-content"| bb-interactive-description
    bb-e2e -->|"if-playthrough-format"| bb-interactive-playthroughs
    bb-e2e -->|"if-state-property"| bb-shell
    bb-e2e -->|"if-test-clock"| bb-shell
    bb-e2e -->|"if-runtime-texts"| bb-runtime-texts
    bb-e2e -->|"if-a11y"| bb-tooling
```

## Interactive runtime

Built. The runtime of every interactive app; the app does not change it.
It builds and checks the app, starts its core and UI in the browser and brings the end-to-end tests.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::building-block
id: bb-archetype-runtime
title: Interactive runtime
technology: TypeScript, Vite plugin, Vue
requires: if-shared-runtime, if-preset, if-component-rules
implements: concept-archetype-extension
:::
```

### Build step

Built. Reads the description and the playthroughs and runs the component rules on the UI.
It checks that the core has the contract's exports and that every route starts.
It plays every playthrough against the core twice. The build fails when the two plays differ or a state differs from
the expected one. Only then does it write the start page, the app page and the 404 page.
No time passes in a play except the ticks a step names. An app's code has no size limit (`dec-no-size-limit`).

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::building-block
id: bb-build
title: Build step
parent: bb-archetype-runtime
technology: Vite plugin
requires: if-archetype-content, if-playthrough-format, if-core-contract, if-component-rules
implements: concept-playthroughs, concept-determinism
:::
```

#### Build plugin interface

The app's Vite configuration adds the plugin to the tooling preset. That is the only way the app enters the build.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-build-plugin
title: interactive() Vite plugin
provider: bb-build
protocol: TypeScript import, @lernapps/app-templates/interactive/plugin
:::
```

### Description validation

Built. Checks the description and every playthrough against their schemas and what a schema cannot say, such as
complete languages, unique ids and known routes. It reports one line per problem with file and line.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::building-block
id: bb-validation
title: Description validation
parent: bb-archetype-runtime
technology: Ajv, JSON Schema, YAML
requires: if-archetype-content, if-playthrough-format, if-runtime-texts
:::
```

### Page rendering

Built. Renders two pages in each language.
The start page says what the app does, how to play and what it trains, and links into the app and its routes.
It needs no script. The app page holds the title, the route links and the place where the app runs.
Without JavaScript it shows a note and a link back.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::building-block
id: bb-render
title: Page rendering
parent: bb-archetype-runtime
technology: TypeScript, HTML
requires: if-archetype-content, if-runtime-texts
implements: concept-readable-without-js, concept-hash-routes, concept-accessibility
:::
```

#### Pages interface

Learners, teachers and parents read the start page at `lernapps.net/<repo>/` and play at `app/?seed=<n>#<route>`.
The catalog entry's topics link to the routes. Another app can link with more parameters in the address.
The core gets them as data (`dec-address-params`).

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-pages
title: Start page and app page app/?seed=<n>#<route>
provider: bb-render
protocol: HTML pages over HTTPS (query and hash)
:::
```

### Shell

Built. Mounts the app's root component on the app page and holds the core's state.
It starts the core with the seed, the route and the other parameters of the address; without a seed it draws one.
A new route starts the core again with the same seed and parameters.
It passes the learner's inputs to the core (`dec-typed-input`) and lets time pass when the core moves on its own.
The language switch opens the same round in the other language (`dec-address-params`).

The page header holds only the language switch; an app with one language has none.
Beside the title an app may show one small control of its own, such as help or sound off.
An app can set the width of the page.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::building-block
id: bb-shell
title: Shell
parent: bb-archetype-runtime
technology: TypeScript, Vue, DOM events
requires: if-core-contract, if-root-component
implements: concept-core-and-shell, concept-hash-routes, concept-determinism
:::
```

#### Start interface

The app's `src/main.ts` imports the runtime's style, the core and the root component and starts the app with them.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-start
title: startInteractive(core, root, options?)
provider: bb-shell
protocol: TypeScript import, @lernapps/app-templates/interactive
:::
```

#### Test clock

The end-to-end tests control time in the browser through this clock. Then no time passes except the ticks a
playthrough step names, as in the build. Only the tests use it.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-test-clock
title: lernappsClock, the end-to-end tests' clock
provider: bb-shell
protocol: global object with tick(count)
:::
```

#### State property

The shell shows the core's state on the app's element, so that the end-to-end tests can read it.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-state-property
title: lernappsState on the app element
provider: bb-shell
protocol: DOM property
:::
```

### End-to-end tests

Built. Checks both pages without JavaScript in every language.
It plays every playthrough in the browser on the test clock, as a learner's inputs would.
After each step it compares the state and the announcement, on a desktop and on a phone width.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::building-block
id: bb-e2e
title: End-to-end tests
parent: bb-archetype-runtime
technology: Playwright
requires: if-archetype-content, if-playthrough-format, if-state-property, if-test-clock, if-runtime-texts, if-a11y
implements: concept-playthroughs
:::
```

#### Tests interface

The app's end-to-end test file, part of the scaffold, only calls these tests.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-e2e-tests
title: interactiveTests()
provider: bb-e2e
protocol: TypeScript import, @lernapps/app-templates/interactive/e2e
:::
```

### Runtime texts

Built. The runtime's own learner texts in German and English; an app may declare only these languages.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::building-block
id: bb-runtime-texts
title: Runtime texts
parent: bb-archetype-runtime
technology: JSON per language
implements: concept-languages
:::
```

#### Runtime texts interface

The pages, the validation and the tests read the runtime's texts by language.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-runtime-texts
title: Runtime texts by language
provider: bb-runtime-texts
protocol: TypeScript import, JSON
:::
```

## Description

Built in the template: `src/app.yaml` says what the start page shows, the languages and the routes.

```arc42
:::building-block
id: bb-interactive-description
title: Description
technology: YAML
path: src/app.yaml
:::
```

### App description interface

The interactive archetype's content: the build, the validation, the pages and the tests read the app's description
only through this schema.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-archetype-content
title: app.yaml (interactive.v1 schema)
provider: bb-interactive-description
protocol: YAML, JSON Schema
:::
```

## Core

Built in the template. The app's logic in pure TypeScript without DOM. It is deterministic by its seed, and its state
is plain JSON. So it plays the same in Node and in the browser. It reads the app's data.

```arc42
:::building-block
id: bb-interactive-core
title: Core
technology: TypeScript
requires: if-interactive-data
implements: concept-core-and-shell, concept-determinism
path: src/core
:::
```

### Core contract

The core exports three functions:

- `start(seed, route, params)` returns the first state for a seed and a route.
  `params` are the other parameters of the address as text; the core checks them itself.
  A core that needs none keeps `start(seed, route)` (`dec-address-params`).
- `step(state, input)` returns the state after one input of the learner.
- `tick(state, dt)`, only when the app moves on its own, returns the state after some time.

An input is typed and extensible (`dec-typed-input`). A key input names the key as the browser does.
An action input names what the learner does with the pointer or by touch, with an optional value.
A core returns the state unchanged for a kind of input it does not know, so new kinds can come.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-core-contract
title: Core contract start, step, tick
provider: bb-interactive-core
protocol: TypeScript module exports
:::
```

<!-- app: begin core -->

### Tutor

Answers the runtime: the address decides whether the learner sees the path, practises a piece, chooses a song to play freely
or takes the acoustic test. A chosen song comes as an input, since own songs have no address.

```arc42
:::building-block
id: bb-tutor
title: Tutor
technology: TypeScript
parent: bb-interactive-core
path: src/core/index.ts
requires: if-evaluate-run, if-judge-playing, if-provide-lessons, if-offer-songs, if-follow-learner
:::
```

#### Host App Logic

Returns the first state of an address and, for each action, the next state.

```arc42
:::interface
id: if-host-logic
title: Host App Logic
provider: bb-tutor
protocol: TypeScript import
path: src/core/index.ts
:::
```

### Acoustic Test Logic

Leads through the moments of the test and judges what was heard: which shown keys are confirmed, and which other notes
the app wrongly believes to hear. From which strength a note counts, Hearing decides, the same as for practising.

```arc42
:::building-block
id: bb-acoustic-test-logic
title: Acoustic Test Logic
technology: TypeScript
parent: bb-interactive-core
path: src/core/acoustic-test
requires: if-interactive-data, if-confirm-keys
:::
```

#### Evaluate a Run

Returns the moments of the test and, for the results of a run, the counts per part and the median answer time.

```arc42
:::interface
id: if-evaluate-run
title: Evaluate a Run
provider: bb-acoustic-test-logic
protocol: TypeScript import
path: src/core/acoustic-test/index.ts
:::
```

### Hearing

Decides from the strengths of a sound which of the asked keys were played. Holds the only threshold, and
the range of keys the microphone can tell apart.

```arc42
:::building-block
id: bb-hearing
title: Hearing
technology: TypeScript
parent: bb-interactive-core
path: src/core/hearing
:::
```

#### Confirm Keys

Returns the asked keys that sound; none if a key with another name was the strongest. A note an octave too high or too low
counts as right: octaves are too alike to tell apart.

```arc42
:::interface
id: if-confirm-keys
title: Confirm Keys
provider: bb-hearing
protocol: TypeScript import
path: src/core/hearing/index.ts
:::
```

### Score

Owns the model of music that the other blocks share: notes, metre, sharps and flats, and which name a black key has in a piece. Knows no file format, device or drawing library.

```arc42
:::building-block
id: bb-score
title: Score
technology: TypeScript
parent: bb-interactive-core
path: src/core/score
:::
```

#### Find Notes

Returns the notes of hands and bars, and the moments in which notes start together.

```arc42
:::interface
id: if-find-notes
title: Find Notes
provider: bb-score
protocol: TypeScript import
path: src/core/score/index.ts
:::
```

#### Build a Score

Builds a score from notes and refuses one that cannot be played.

```arc42
:::ignore H020 reading and building are two contracts of one small module
:::
:::interface
id: if-build-score
title: Build a Score
provider: bb-score
protocol: TypeScript import
path: src/core/score/index.ts
:::
```

### Repertoire

Holds the checked pieces in the order of the path: score, lesson and stage.

```arc42
:::building-block
id: bb-repertoire
title: Repertoire
technology: TypeScript, JSON
parent: bb-interactive-core
path: src/core/repertoire
requires: if-find-notes, if-interactive-data
:::
```

#### Provide Lessons

Provides all pieces, or one by its id.

```arc42
:::interface
id: if-provide-lessons
title: Provide Lessons
provider: bb-repertoire
protocol: TypeScript import
path: src/core/repertoire/index.ts
:::
```

### Practice

Leads through a passage. Waits until every note of a moment was played, in any order, and says per bar where the learner
hesitated or missed. Is given the score, so it serves any piece. A stumble is a pause much longer than the learner's usual one in the same round.

```arc42
:::building-block
id: bb-practice
title: Practice
technology: TypeScript
parent: bb-interactive-core
path: src/core/practice
requires: if-find-notes, if-confirm-keys, if-interactive-data
:::
```

#### Judge Playing

Takes a played key or the strengths of a sound, with its time. Returns what is next and, after a round, the result per
bar. Names a wrong key only if the instrument named it.

```arc42
:::interface
id: if-judge-playing
title: Judge Playing
provider: bb-practice
protocol: TypeScript import
path: src/core/practice/index.ts
:::
```

### Progress

Owns the observations the app keeps, per bar, hand and day, the passage last practised of each
piece, the learner's own songs, the half of the app used last, and their file. Keeps them small enough for the browser. Never stores a verdict, so that the rules in
Review can change.

```arc42
:::building-block
id: bb-progress
title: Progress
technology: TypeScript
parent: bb-interactive-core
path: src/core/progress
requires: if-judge-playing, if-interactive-data, if-offer-songs
:::
```

#### Record Rounds

Adds a finished round to the observations and returns those of a bar.

```arc42
:::interface
id: if-record-rounds
title: Record Rounds
provider: bb-progress
protocol: TypeScript import
path: src/core/progress/index.ts
:::
```

#### Take Progress Along

Writes and reads progress files and merges two devices. Refuses files of other apps, newer versions and broken ones.

```arc42
:::ignore H020 recording rounds and moving a file are two contracts of one data format
:::
:::interface
id: if-take-progress-along
title: Take Progress Along
provider: bb-progress
protocol: TypeScript import
path: src/core/progress/index.ts
:::
```

### Review

Concludes from the observations what works, what is due again and where it is hardest. The only block with these rules;
their numbers are data. Looks up in which bars a hand has something to play.

```arc42
:::building-block
id: bb-review
title: Review
technology: TypeScript
parent: bb-interactive-core
path: src/core/review
requires: if-record-rounds, if-judge-playing, if-interactive-data, if-provide-lessons, if-find-notes
:::
```

#### Assess Progress

For observations and a day, returns how far a passage is and whether it is due. Bars where the hand rests do not count. Names the hardest bar of a round.

```arc42
:::interface
id: if-assess-progress
title: Assess Progress
provider: bb-review
protocol: TypeScript import
path: src/core/review/index.ts
:::
```

### Learning Path

Knows where to go on with a piece: at the passage the learner left it with. For a new one it decides: first what is due,
then the first passage that does not work yet.

```arc42
:::building-block
id: bb-learning-path
title: Learning Path
technology: TypeScript
parent: bb-interactive-core
path: src/core/learning-path
requires: if-assess-progress, if-record-rounds, if-provide-lessons, if-judge-playing
:::
```

#### Suggest a Passage

For progress, a piece and a day, returns hand and bars to practise, and why. Says how much of a piece works. Also names the passage that follows one played well.

```arc42
:::interface
id: if-suggest-passage
title: Suggest a Passage
provider: bb-learning-path
protocol: TypeScript import
path: src/core/learning-path/index.ts
:::
```

### MusicXML

Reads the notes of other programs into the shared model. It has its own small XML reader, because the import runs without a
browser. What the app cannot show it simplifies and names: ornaments, long notes under others, further parts, uncommon rhythms.

```arc42
:::building-block
id: bb-music-xml
title: MusicXML
technology: TypeScript
parent: bb-interactive-core
path: src/core/music-xml
requires: if-build-score
:::
```

#### Read MusicXML

Returns the score and what was simplified, or why the text cannot be read. Writes repeats out, joins ties and finds the two
hands.

```arc42
:::interface
id: if-read-music-xml
title: Read MusicXML
provider: bb-music-xml
protocol: TypeScript import
path: src/core/music-xml/index.ts
:::
```

### Library

Offers the songs for playing freely: the learner's own, those that come with the app, and the pieces of the path. Keeps a song
as short text, because the browser keeps little.

```arc42
:::building-block
id: bb-library
title: Library
technology: TypeScript, JSON
parent: bb-interactive-core
path: src/core/library
requires: if-provide-lessons, if-build-score, if-interactive-data
:::
```

#### Offer Songs

Returns the collections with their songs, and turns a song into its score and back. A damaged song gives none.

```arc42
:::interface
id: if-offer-songs
title: Offer Songs
provider: bb-library
protocol: TypeScript import
path: src/core/library/index.ts
:::
```

### Free Play

Follows the learner through a whole song without holding them up: after a note left out it goes on at the next one, and a note
the microphone cannot hear does not count. Judges and keeps nothing.

```arc42
:::building-block
id: bb-free-play
title: Free Play
technology: TypeScript
parent: bb-interactive-core
path: src/core/free-play
requires: if-judge-playing, if-confirm-keys, if-find-notes
:::
```

#### Follow the Learner

Takes a played key, the strengths of a sound or a tap on a note, and returns where the song is now.

```arc42
:::interface
id: if-follow-learner
title: Follow the Learner
provider: bb-free-play
protocol: TypeScript import
path: src/core/free-play/index.ts
:::
```

```arc42
:::diagram
id: building-blocks-app-core
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    subgraph bb-interactive-core["Core"]
        bb-tutor["Tutor"]
        bb-acoustic-test-logic["Acoustic Test Logic"]
        bb-hearing["Hearing"]
        bb-score["Score"]
        bb-repertoire["Repertoire"]
        bb-practice["Practice"]
        bb-progress["Progress"]
        bb-review["Review"]
        bb-learning-path["Learning Path"]
        bb-music-xml["MusicXML"]
        bb-library["Library"]
        bb-free-play["Free Play"]
    end
    bb-tutor -->|"if-evaluate-run"| bb-acoustic-test-logic
    bb-tutor -->|"if-judge-playing"| bb-practice
    bb-tutor -->|"if-provide-lessons"| bb-repertoire
    bb-acoustic-test-logic -->|"if-confirm-keys"| bb-hearing
    bb-repertoire -->|"if-find-notes"| bb-score
    bb-practice -->|"if-find-notes"| bb-score
    bb-practice -->|"if-confirm-keys"| bb-hearing
    bb-progress -->|"if-judge-playing"| bb-practice
    bb-review -->|"if-record-rounds"| bb-progress
    bb-review -->|"if-judge-playing"| bb-practice
    bb-review -->|"if-provide-lessons"| bb-repertoire
    bb-review -->|"if-find-notes"| bb-score
    bb-learning-path -->|"if-assess-progress"| bb-review
    bb-learning-path -->|"if-record-rounds"| bb-progress
    bb-learning-path -->|"if-provide-lessons"| bb-repertoire
    bb-learning-path -->|"if-judge-playing"| bb-practice
    bb-tutor -->|"if-offer-songs"| bb-library
    bb-tutor -->|"if-follow-learner"| bb-free-play
    bb-music-xml -->|"if-build-score"| bb-score
    bb-library -->|"if-provide-lessons"| bb-repertoire
    bb-library -->|"if-build-score"| bb-score
    bb-free-play -->|"if-judge-playing"| bb-practice
    bb-free-play -->|"if-confirm-keys"| bb-hearing
    bb-free-play -->|"if-find-notes"| bb-score
    bb-progress -->|"if-offer-songs"| bb-library
```

<!-- app: end core -->

## UI

Built in the template. Vue components show the state and turn the device's input into inputs for the core.
They are free in how they render, for example DOM, SVG or canvas.
They may remember something in the small storage; the template does not.

```arc42
:::building-block
id: bb-interactive-ui
title: UI
technology: Vue single-file components
requires: if-a11y, if-translator, if-messages
implements: concept-component-rules, concept-accessibility
path: src/ui
:::
```

### Root component

The root component gets the state and the language and emits the learner's inputs (an action or a key).

```arc42
:::ignore H014 the contract has no file of its own: its props are set in runtime/interactive/interactive.ts (if-start's file), the component is the app's
:::
:::interface
id: if-root-component
title: Root component (state, lang, input)
provider: bb-interactive-ui
protocol: Vue props and events
:::
```

<!-- app: begin ui -->

The App creates the adapters and hands them to the blocks that defined their interfaces. `test/architecture.test.ts`
keeps this model and the imports in the code the same. What comes later is in the
[target architecture](../target-architecture/05-building-blocks.md).

### App

Puts the parts together: creates instrument, keyboard, view, sound and store and hands them over. Keeps the progress of
a finished round, and per piece the hand and bars chosen last. Opens in the half of the app used last, and makes an open song
a step in the browser's history.

```arc42
:::building-block
id: bb-app
title: App
technology: Vue
parent: bb-interactive-ui
path: src/ui/App.vue
requires: if-host-logic, if-record-rounds, if-suggest-passage, if-provide-lessons, if-messages, if-show-test, if-show-path, if-practise-piece, if-create-microphone, if-press-keys, if-choose-view, if-start-sound, if-remember-progress, if-offer-songs, if-switch-modes, if-show-songs, if-read-note-files, if-play-freely, if-preview-notes
:::
```

### Path Page

Shows what to practise now, lets the learner choose how to see the notes, and loads progress from a file. To save one, it
asks the File Saver.

```arc42
:::building-block
id: bb-path-page
title: Path Page
technology: Vue
parent: bb-interactive-ui
path: src/ui/path
requires: if-record-rounds, if-take-progress-along, if-provide-lessons, if-suggest-passage, if-save-file
:::
```

#### Show the Path

Shows the piece to go on with and all pieces by stage. Shows given progress and reports chosen aids and merged progress.

```arc42
:::interface
id: if-show-path
title: Show the Path
provider: bb-path-page
protocol: Vue
path: src/ui/path/PathPage.vue
:::
```

### Practice Room

Runs the practice of a piece: choosing a passage, playing it, and what came out. After a round it goes on by itself: to the
passage that Learning Path names if it went well, else to the same one. On request it records the playing. A second room plays whole songs freely. Defines what it needs from instrument,
keyboard, view and sound.

```arc42
:::building-block
id: bb-practice-room
title: Practice Room
technology: Vue
parent: bb-interactive-ui
path: src/ui/practice-room
requires: if-judge-playing, if-record-rounds, if-provide-lessons, if-assess-progress, if-find-notes, if-a11y, if-suggest-passage, if-save-file, if-follow-learner
:::
```

#### Practise a Piece

Practises with the instrument, keyboard, view and sound handed over.

```arc42
:::interface
id: if-practise-piece
title: Practise a Piece
provider: bb-practice-room
protocol: Vue
path: src/ui/practice-room/PracticeRoom.vue
:::
```

#### Play Freely

Plays a whole song with the same instrument, keyboard, view and sound; or the app plays it, at the chosen tempo.

```arc42
:::interface
id: if-play-freely
title: Play Freely
provider: bb-practice-room
protocol: Vue
path: src/ui/practice-room/FreeRoom.vue
:::
```

#### Preview Notes

Shows the first bars of a score.

```arc42
:::interface
id: if-preview-notes
title: Preview Notes
provider: bb-practice-room
protocol: Vue
path: src/ui/practice-room/NotesPreview.vue
:::
```

#### Hear Played Notes

Asks an instrument to report each attack with its time and the strength of every note, or to say why it cannot listen.

```arc42
:::interface
id: if-hear-played-notes
title: Hear Played Notes
provider: bb-practice-room
protocol: TypeScript
path: src/ui/practice-room/instrument.ts
:::
```

#### Show a Keyboard

Asks for a keyboard that marks keys and reports a pressed one.

```arc42
:::interface
id: if-show-keyboard
title: Show a Keyboard
provider: bb-practice-room
protocol: TypeScript
path: src/ui/practice-room/keyboard.ts
:::
```

#### Show a Passage

Asks a view to show all bars of the passage, line below line, with the chosen aids, and to mark each note as past, now or
next. Before playing nothing is marked. It names each line, so that the room can slide the current one to the top.

```arc42
:::interface
id: if-show-passage
title: Show a Passage
provider: bb-practice-room
protocol: TypeScript
path: src/ui/practice-room/score-view.ts
:::
```

#### Sound Notes

Asks to sound a key for some seconds.

```arc42
:::interface
id: if-sound-notes
title: Sound Notes
provider: bb-practice-room
protocol: TypeScript
path: src/ui/practice-room/piano-sound.ts
:::
```

### Acoustic Test View

Shows the keys to press, passes on what was heard, and shows the result. Hands the recording to the File Saver only on request.

```arc42
:::building-block
id: bb-acoustic-test-view
title: Acoustic Test View
technology: Vue, SVG
parent: bb-interactive-ui
path: src/ui/acoustic-test
requires: if-evaluate-run, if-a11y, if-translator, if-messages, if-save-file
:::
```

#### Show the Acoustic Test

Shows the state of a run and reports the learner's actions.

```arc42
:::interface
id: if-show-test
title: Show the Acoustic Test
provider: bb-acoustic-test-view
protocol: Vue
path: src/ui/acoustic-test/AcousticTest.vue
:::
```

#### Hear Attacks

Asks an instrument to listen to the quiet room and then to report each attack with the strength of every note. It also
hands out the recording, or says why it cannot listen.

```arc42
:::interface
id: if-hear-attacks
title: Hear Attacks
provider: bb-acoustic-test-view
protocol: TypeScript
path: src/ui/acoustic-test/ear.ts
:::
```

### Microphone

Adapter: notices attacks in the sound of a real piano and explains the increase of the spectrum by notes with their
overtones. Often confuses octaves. For practising it keeps only the last seconds of sound, or three minutes if the learner wants a recording.

```arc42
:::building-block
id: bb-microphone
title: Microphone
technology: Web Audio
parent: bb-interactive-ui
path: src/ui/instruments/microphone
requires: if-hear-attacks, if-hear-played-notes
:::
```

#### Create a Microphone

Creates the microphone for the acoustic test or for practising.

```arc42
:::interface
id: if-create-microphone
title: Create a Microphone
provider: bb-microphone
protocol: TypeScript import
path: src/ui/instruments/microphone/index.ts
:::
```

### Screen Keys

Adapter: a piano keyboard to press by touch, mouse or computer keyboard.

```arc42
:::building-block
id: bb-screen-keys
title: Screen Keys
technology: Vue
parent: bb-interactive-ui
path: src/ui/instruments/screen-keys
requires: if-show-keyboard
:::
```

#### Press Keys

The keyboard as a component.

```arc42
:::interface
id: if-press-keys
title: Press Keys
provider: bb-screen-keys
protocol: Vue
path: src/ui/instruments/screen-keys/ScreenKeys.vue
:::
```

### Score Views

Adapters: the Staff View draws staves with abcjs, the Bar View draws bars whose length is their duration.
Bars with many short notes get more room. Notes longer than one sign or bar are tied.

```arc42
:::building-block
id: bb-score-views
title: Score Views
technology: Vue, SVG, abcjs
parent: bb-interactive-ui
path: src/ui/score-views
requires: if-show-passage, if-find-notes, if-record-rounds
:::
```

#### Choose a View

Returns the view that fits the chosen aids.

```arc42
:::interface
id: if-choose-view
title: Choose a View
provider: bb-score-views
protocol: TypeScript import
path: src/ui/score-views/index.ts
:::
```

### Sound

Adapter: computes piano tones from overtones.

```arc42
:::building-block
id: bb-sound
title: Sound
technology: Web Audio
parent: bb-interactive-ui
path: src/ui/sound
requires: if-sound-notes
:::
```

#### Start Sound

Creates a piano that sounds after the first tap.

```arc42
:::interface
id: if-start-sound
title: Start Sound
provider: bb-sound
protocol: TypeScript import
path: src/ui/sound/computed-piano.ts
:::
```

### Progress Store

Adapter: keeps progress on the device, in the platform's small storage.

```arc42
:::building-block
id: bb-progress-store
title: Progress Store
technology: @lernapps/tooling/storage
parent: bb-interactive-ui
path: src/ui/progress-store
requires: if-record-rounds, if-take-progress-along
:::
```

#### Remember Progress

Returns the saved progress and keeps new progress. Says so if the browser keeps nothing.

```arc42
:::interface
id: if-remember-progress
title: Remember Progress
provider: bb-progress-store
protocol: TypeScript import
path: src/ui/progress-store/index.ts
:::
```

### File Saver

Hands a file to the learner: as a download, or through the share sheet if the app runs from the home screen.

```arc42
:::building-block
id: bb-file-saver
title: File Saver
technology: TypeScript
parent: bb-interactive-ui
path: src/ui/file-saver
:::
```

#### Save a File

Takes a name and a text, and turns a recording into text.

```arc42
:::interface
id: if-save-file
title: Save a File
provider: bb-file-saver
protocol: TypeScript import
path: src/ui/file-saver/index.ts
:::
```

### Mode Switch

Switches between learning and playing freely.

```arc42
:::building-block
id: bb-mode-switch
title: Mode Switch
technology: Vue
parent: bb-interactive-ui
path: src/ui/mode-switch
requires: if-record-rounds
:::
```

#### Switch Modes

Shows both halves of the app and which one is open.

```arc42
:::interface
id: if-switch-modes
title: Switch Modes
provider: bb-mode-switch
protocol: Vue
path: src/ui/mode-switch/ModeSwitch.vue
:::
```

### Library Page

Lists the songs by collection. Loads the learner's own notes, shows their first bars before it keeps them, and lets the
learner rename or delete them.

```arc42
:::building-block
id: bb-library-page
title: Library Page
technology: Vue
parent: bb-interactive-ui
path: src/ui/library
requires: if-offer-songs, if-read-music-xml, if-record-rounds, if-find-notes, if-a11y
:::
```

#### Show the Songs

Shows the songs and reports the one to play, and the progress with changed own songs.

```arc42
:::interface
id: if-show-songs
title: Show the Songs
provider: bb-library-page
protocol: Vue
path: src/ui/library/LibraryPage.vue
:::
```

#### Load Notes

Asks an adapter to read a file the learner chose, or to say why it cannot.

```arc42
:::interface
id: if-load-notes
title: Load Notes
provider: bb-library-page
protocol: TypeScript
path: src/ui/library/read-notes.ts
:::
```

### Note Files

Adapter: opens MusicXML files, plain or packed. Unpacks with the means of the browser; nothing leaves the device.

```arc42
:::building-block
id: bb-note-files
title: Note Files
technology: TypeScript
parent: bb-interactive-ui
path: src/ui/note-files
requires: if-load-notes, if-read-music-xml
:::
```

#### Read Note Files

The reader as a function.

```arc42
:::interface
id: if-read-note-files
title: Read Note Files
provider: bb-note-files
protocol: TypeScript import
path: src/ui/note-files/index.ts
:::
```

```arc42
:::diagram
id: building-blocks-app-ui
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    subgraph bb-interactive-ui["UI"]
        bb-app["App"]
        bb-path-page["Path Page"]
        bb-practice-room["Practice Room"]
        bb-acoustic-test-view["Acoustic Test View"]
        bb-microphone["Microphone"]
        bb-screen-keys["Screen Keys"]
        bb-score-views["Score Views"]
        bb-sound["Sound"]
        bb-progress-store["Progress Store"]
        bb-file-saver["File Saver"]
        bb-mode-switch["Mode Switch"]
        bb-library-page["Library Page"]
        bb-note-files["Note Files"]
    end
    bb-app -->|"if-show-test"| bb-acoustic-test-view
    bb-app -->|"if-show-path"| bb-path-page
    bb-app -->|"if-practise-piece"| bb-practice-room
    bb-app -->|"if-create-microphone"| bb-microphone
    bb-app -->|"if-press-keys"| bb-screen-keys
    bb-app -->|"if-choose-view"| bb-score-views
    bb-app -->|"if-start-sound"| bb-sound
    bb-app -->|"if-remember-progress"| bb-progress-store
    bb-microphone -->|"if-hear-attacks"| bb-acoustic-test-view
    bb-microphone -->|"if-hear-played-notes"| bb-practice-room
    bb-screen-keys -->|"if-show-keyboard"| bb-practice-room
    bb-score-views -->|"if-show-passage"| bb-practice-room
    bb-sound -->|"if-sound-notes"| bb-practice-room
    bb-path-page -->|"if-save-file"| bb-file-saver
    bb-practice-room -->|"if-save-file"| bb-file-saver
    bb-acoustic-test-view -->|"if-save-file"| bb-file-saver
    bb-app -->|"if-play-freely"| bb-practice-room
    bb-app -->|"if-preview-notes"| bb-practice-room
    bb-app -->|"if-switch-modes"| bb-mode-switch
    bb-app -->|"if-show-songs"| bb-library-page
    bb-app -->|"if-read-note-files"| bb-note-files
    bb-note-files -->|"if-load-notes"| bb-library-page
```

<!-- app: end ui -->

## Data

Built in the template. The app's content as data in its own format (lessons, texts with their faulty versions).

```arc42
:::building-block
id: bb-interactive-data
title: Data
technology: JSON
path: src/data
:::
```

### App data

The core imports the data files as JSON modules, so they are bundled and checked with the core.

```arc42
:::interface
id: if-interactive-data
title: Data files (JSON imports)
provider: bb-interactive-data
protocol: JSON module import
path: src/data
:::
```

<!-- app: begin data -->
<!-- app: end data -->

## Messages

Built in the template. The app's learner texts by language, read through the translator.

```arc42
:::building-block
id: bb-interactive-messages
title: Messages
technology: JSON
implements: concept-languages
path: src/messages
:::
```

### Message files

The UI imports one message file per language and hands it to the translator.

```arc42
:::interface
id: if-messages
title: Message files by language
provider: bb-interactive-messages
protocol: JSON module import
path: src/messages
:::
```

## Playthroughs

Built in the template. A playthrough is data: a seed, a route, the parameters of the address if any, and steps.
Each step gives inputs and lets ticks pass, then names the state or announcement it expects.

```arc42
:::building-block
id: bb-interactive-playthroughs
title: Playthroughs
technology: YAML
implements: concept-playthroughs
path: src/playthroughs
:::
```

### Playthrough format

The build and the end-to-end tests read playthroughs in this format.

```arc42
:::ignore H014 installed package @lernapps/app-templates (arc42 cannot resolve untracked paths, docToolchain/arc42-language#128)
:::
:::interface
id: if-playthrough-format
title: Playthrough (playthrough.v1 schema)
provider: bb-interactive-playthroughs
protocol: YAML, JSON Schema
:::
```

<!-- app: begin -->

## Score Import

Turns the files of a piece in `src/data/pieces/` into checked data before the build. Takes its title, stage and place in
the order from the path in `src/app.yaml`. Never runs in the browser. Knows each
notation through an adapter. Packs the songs in `src/data/songs/` for the library as well.

```arc42
:::ignore H022 a tool for whoever adds a piece; learners never meet it
:::
:::building-block
id: bb-score-import
title: Score Import
technology: TypeScript, Node, abcjs
path: src/score-import
requires: if-build-score, if-provide-lessons, if-confirm-keys, if-offer-songs, if-read-music-xml
:::
```

### Import Pieces

Checks and imports all pieces and songs. Reports each problem in one line with its file, and then writes nothing.

```arc42
:::interface
id: if-import-pieces
title: Import Pieces
provider: bb-score-import
protocol: Command line
path: src/score-import/index.ts
:::
```

## How the app's blocks meet

The view reaches the logic only through these interfaces; the import shares only the model and the form of a piece.

```arc42
:::ignore H018 shows on purpose how blocks of the UI, the core and the import meet
:::
:::diagram
id: building-blocks-app-crossing
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    subgraph bb-interactive-ui["UI"]
        bb-app["App"]
        bb-path-page["Path Page"]
        bb-progress-store["Progress Store"]
    end
    subgraph bb-interactive-core["Core"]
        bb-tutor["Tutor"]
        bb-learning-path["Learning Path"]
        bb-progress["Progress"]
        bb-score["Score"]
        bb-repertoire["Repertoire"]
        bb-music-xml["MusicXML"]
    end
    bb-score-import["Score Import"]
    bb-app -->|"if-host-logic"| bb-tutor
    bb-app -->|"if-suggest-passage"| bb-learning-path
    bb-path-page -->|"if-suggest-passage"| bb-learning-path
    bb-path-page -->|"if-take-progress-along"| bb-progress
    bb-progress-store -->|"if-take-progress-along"| bb-progress
    bb-score-import -->|"if-build-score"| bb-score
    bb-score-import -->|"if-provide-lessons"| bb-repertoire
    bb-score-import -->|"if-read-music-xml"| bb-music-xml
```

<!-- app: end -->
