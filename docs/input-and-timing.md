# Input and timing

Confirmed on 2026-12-28. The blocks behind it: [architecture](target-architecture/05-building-blocks.md).

## What each instrument can tell
Every instrument reports notes in the same way: pitch, pressed or released, time. It also states what it can recognise.

| | Screen | MIDI | Microphone |
|---|---|---|---|
| right note | yes | yes | yes, octaves uncertain |
| which wrong key | yes | yes | no |
| mode "Warten" (wait) | yes | yes | yes |
| mode "Im Takt" (in time) | yes | yes | open, see the trial |
| both hands | needs a tablet | yes | yes |
| iPhone and iPad | yes | no, Safari lacks it | yes, to be checked |

No instrument reports which hand played. The app concludes it from the note the score expects.

## Two modes
- **Wait:** the app waits until all notes of the moment have sounded, in any order. Time does not count.
- **In time:** a metronome counts in and runs along. Each note is right, early, late or missed.

When one hand practises, the app can play the other. Releasing a key is not judged in the first version.

## Time
- The audio clock of the browser drives metronome, accompaniment and judgement.
- The instrument stamps the note with the device time at once. The sounding piano turns it into musical time.
- The practice logic gets time only as part of an action. So the build can replay it with fixed times.
- The platform's `tick` is not used: it comes every 20 ms through `setInterval` and counts calls, not time.

## Delay
Speakers, Bluetooth and microphones lag. Before the first round in time the learner taps along for eight beats. The app keeps the median
distance per instrument on the device and subtracts it.

## What counts as right
Starting values, estimated, to be tried with learners:
- In time: up to 150 ms off is right; for short notes at most a quarter of their length, but never below 60 ms.
- When something counts as learned: [content format](content-format.md#what-the-app-concludes).
