# System Scope and Context

The app runs entirely in the browser. Outside it are people, the instrument and the catalog of lernapps.net.

## Context Diagram

```arc42
:::diagram
id: system-context
view: context
notation: mermaid
:::
```

```mermaid
flowchart LR
    actor-learner["Learner"]
    actor-instrument["Instrument"]
    actor-author["Author of pieces"]
    actor-catalog["lernapps.net catalog"]
    subgraph system["Piano Buddy"]
        bb-app["App"]
        bb-instruments["Instruments"]
        bb-repertoire["Repertoire"]
        bb-score-import["Score Import"]
        bb-platform-runtime["Platform Runtime"]
    end
    actor-learner -->|"if-learn-pieces: practises, chooses, unlocks"| system
    actor-instrument -->|"if-connect-instrument: sends MIDI or sound"| system
    actor-author -->|"if-contribute-piece, if-import-pieces: adds and checks pieces"| system
    actor-catalog -->|"if-open-by-address: links the app and single pieces"| system
```

## Learner

A child or an adult without experience. Practises one hand on a phone, both hands on a tablet or an instrument.

```arc42
:::actor
id: actor-learner
title: Learner
type: person
requires: if-learn-pieces
:::
```

## Author of Pieces

A person, often with an assistant, who writes scores and lessons.

```arc42
:::actor
id: actor-author
title: Author of pieces
type: person
requires: if-contribute-piece, if-import-pieces
:::
```

## Instrument

A MIDI keyboard, or an acoustic piano that reaches the app only as sound.

```arc42
:::actor
id: actor-instrument
title: Instrument
type: system
requires: if-connect-instrument
:::
```

## Catalog

Links the app and single pieces.

```arc42
:::actor
id: actor-catalog
title: lernapps.net catalog
type: system
requires: if-open-by-address
:::
```
