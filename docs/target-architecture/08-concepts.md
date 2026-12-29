# Cross-cutting Concepts

## Consumer-Owned Interfaces

The block that needs a capability defines the interface in its own folder and in its own words. An adapter imports that
interface and fulfils it. The parent of the adapters chooses and creates one. No other block imports an adapter.
An adapter says what it cannot do instead of hiding it.

```arc42
:::concept
id: concept-adapters
title: Consumer-owned interfaces and adapters
category: structure
:::
```

## Musical Time

Metronome, accompaniment and judgement share the audio clock. Instruments stamp notes with the device time; the sounding
piano turns it into musical time. The `tick` of the platform is not used, because it counts calls and not time. The delay of
each instrument is measured once by tapping along. Details: [Input and timing](../input-and-timing.md).

```arc42
:::concept
id: concept-music-time
title: Musical time
category: time
:::
```

## Skills

A stage says where a piece stands, a skill says why. Every skill has an "Ich" sentence for the self-test and names the skills
it builds on.

```arc42
:::concept
id: concept-skills
title: Skills
category: didactics
:::
```

## Optional Aids

Bars, colours, note names and finger numbers are switched one by one at any time. The app never changes them by itself.
Colour never stands alone.

```arc42
:::concept
id: concept-optional-aids
title: Optional aids
category: didactics
:::
```
