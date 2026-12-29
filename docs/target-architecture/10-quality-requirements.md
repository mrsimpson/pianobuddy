# Quality Requirements

## Honest Feedback

Learners who play right and are told "wrong" lose trust. In doubt the app stays silent.

```arc42
:::quality-goal
title: Honest Feedback
id: qg-honest
priority: high
:::
```

## Exact Timing

The judgement on early and late holds even when the device is busy.

```arc42
:::quality-goal
title: Exact Timing
id: qg-timing
priority: high
:::
```

## Repertoire Cheap to Extend

Variety only comes about if a new piece costs little.

```arc42
:::quality-goal
title: Repertoire Cheap to Extend
id: qg-extensible
priority: high
:::
```

## Understandable Code

Another person or assistant finds their way quickly.

```arc42
:::quality-goal
title: Understandable Code
id: qg-understandable
priority: medium
:::
```

## Right Notes Are Confirmed

Target value, still to be measured on real devices.

```arc42
:::quality-scenario
title: Right Notes Are Confirmed
id: qs-microphone
quality: qg-honest
stimulus: Both hands play the expected notes on an acoustic piano
response: The app confirms them
metric: at least 95 of 100 right moments confirmed
:::
```

## Judgement Under Load

The test blocks the view on purpose.

```arc42
:::quality-scenario
title: Judgement Under Load
id: qs-load
quality: qg-timing
stimulus: The view stands still for 200 ms while a MIDI note arrives
response: The judgement uses the time stamp of the note
metric: deviation of at most 10 ms
:::
```

## New Piece Without Code

Change scenario.

```arc42
:::quality-scenario
title: New Piece Without Code
id: qs-new-piece
quality: qg-extensible
stimulus: A piece in the public domain is added
response: It appears in the path, playable in every view
metric: two new files, one entry, no line of code
:::
```

## New Instrument

Change scenario.

```arc42
:::quality-scenario
title: New Instrument
id: qs-new-instrument
quality: qg-understandable
stimulus: Another way to play is added
response: It fulfils "Hear Played Notes"
metric: changes only in the folder of Instruments
:::
```
