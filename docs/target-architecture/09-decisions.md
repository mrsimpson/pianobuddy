# Architecture Decisions

## Consumers Define Interfaces

The consumer defines the interface, the adapter fulfils it, the parent of the adapters creates it. So teaching never depends on
a device or library. Rejected: interfaces owned by the adapters, because each new device would shape the practice room.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-consumer-interfaces
title: Consumer defines, adapter fulfils, parent creates
addresses: qg-understandable, qg-extensible
:::
```

## Own Score Model

All blocks share our own model of music. Rejected: ABC throughout the code, because every piece would hang on one format and
one library. The price: what the model does not know is lost, so the reader reports it.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-score-model
title: Own score model instead of a notation format
addresses: qg-extensible, qg-understandable
:::
```

## ABC First

We write our scores in ABC: short, readable in a diff, read and drawn by `abcjs` (MIT). Rejected as the first format:
MusicXML, too long to review; MIDI, without fingering and note spelling.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-abc
title: ABC as the first notation
addresses: qg-extensible, con-licence
:::
```

## Import Before the Build

The runtime checks the logic without the app's plugins. So a command writes the scores as JSON, and CI fails when they are
out of date. Rejected: a Vite plugin, because the logic would not find its scores during the check.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-import
title: Scores are imported by a command before the build
addresses: con-platform
:::
```

## Path in app.yaml

Stages are groups, scores are routes. The platform needs this file anyway. Rejected: a second file for the path, because it
would say the same twice.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-path
title: Stages and order in src/app.yaml
addresses: qg-extensible, con-platform
:::
```

## Unlock by Confirmation

A page lists what was taught before, and "Ja, kann ich alles" opens the stage. Nothing is checked. Rejected: everything open,
because unlocking was missed; test passages, too much for the first version. A link to a piece always works.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-self-test
title: The self-test is one page
:::
```

## Audio Clock Instead of Tick

The platform's `tick` counts calls of an interval and falls behind the music under load. So time comes with each action.
Playthroughs still work, because their inputs can carry values.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-clock
title: Time comes from the audio clock
addresses: qg-timing
:::
```

## Microphone Only Confirms

In the [trial](../microphone-trial.md) the judgement on expected notes was right in 81 of 85 cases, the exact list of sounding
notes in only 38. So with the microphone the app never names a wrong key. Whether it can judge playing in time is open.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-microphone
title: The microphone only confirms expected notes
addresses: qg-honest, risk-microphone
:::
```

## Microphone First

The microphone is the critical path: whether an acoustic piano can be heard decides what the app is. So it comes before every
other instrument, as an acoustic test in the app itself. Rejected: screen and MIDI first, because the largest risk would show
last. The price: the first playable version comes later. If the trial fails, the operator decides on the fallback.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-order
title: The microphone is built before the other instruments
addresses: risk-microphone
:::
```

## Computed Piano First

The method of `lernapps/musik` needs no files and no `fetch`. Recordings would sound richer but weigh about 200 kB per note.
They can be added as another adapter.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-sound
title: Computed piano sound in the first version
addresses: con-privacy, risk-sound
:::
```

## Progress on the Device

Saved per bar and hand: what was observed on the last three days of practice, plus confirmed skills and settings. Verdicts are
derived, so their rules can change without losing progress. A file carries progress to another device.

Safari deletes what a page stored after seven days of use without a tap on the site. Web apps on the home screen are exempt, but
have their own storage. Nothing a static page can do in the browser is documented as a safe way around it: a cookie set by a
server would be, but there is no server. So the app recommends the home screen, and the file covers the rest. Sources:
[WebKit, tracking prevention](https://webkit.org/tracking-prevention/), read 2026-12-28.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-progress
title: Dated observations on the device, and a file to take along
addresses: con-storage, con-privacy
:::
```

## Aids Instead of Modes

Who reads music starts with staves, who does not starts with bars. Rejected: separate modes for children and adults, because
everything would exist twice.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-aids
title: Free choice of aids instead of modes
addresses: con-accessibility
:::
```

## English Architecture and Code

Texts for learners and the didactic documents stay German.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-language
title: English for architecture, code and data keys
addresses: con-language
:::
```
