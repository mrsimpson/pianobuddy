# Trial: does the microphone hear both hands?

2026-12-28. **Yes, with two limits.** The trial used mixed recordings of single piano notes, not a real piano in a room.

## Setup
One note per hand, 17 pairs from Ode and Kanon, low and higher noise. Played were: the right notes, a wrong right-hand note, a wrong
left-hand note, only the right hand, only the left hand. The question: do both expected notes sound?

## Result
| Method | Judgement correct |
|---|---|
| `@spotify/basic-pitch` (Apache-2.0), neural network | 81 of 85 cases in a sample |
| own search for overtones, simple version (threshold 0.3) | 434 of 510 |

- **Octaves mislead.** In all four errors of the network the left hand played C or G alone, and it also heard the octave above.
- **Extra notes are uncertain.** The network named exactly the sounding notes in only 38 of 85 cases.
- **Speed is open.** One pass took about three seconds here without a graphics card. Nothing was measured on real devices.

## Consequences
- With the microphone the app only asks whether the expected notes sound. It never names a wrong key.
- If both hands play an octave, the upper note is not judged.
- Waiting comes first. Playing in time needs an exact time stamp, not a fast answer: the judgement may appear a little later.
- The microphone is the critical path. It is built first, in the trial below.

## Trial 2: the acoustic test in the app
The first increment of the app. It shows keys on a keyboard, someone plays them on a real piano, and the app says what it heard.
It needs no piano skills: single keys and chords, one at a time, without a beat.

| Part | Shown | What it tells |
|---|---|---|
| 1 Silence | nothing, three seconds | noise of the room |
| 2 Single keys | eight keys from low C to upper G | does the microphone hear the range of the first pieces? |
| 3 Two hands | eight pairs from Ode and Kanon | does it hear both hands at once? |
| 4 Chords | C, F and G major, then each with a melody note above | how many notes at once? |
| 5 Octaves | low and middle C together, then the low C alone | the known weakness |
| 6 Hold and tap | hold the low C, play three keys above it | does a ringing note disturb? |

- **Flow:** the app shows the keys, waits for the attack, listens briefly and moves on. It moves on whether or not it recognised the notes.
  "Vorige Aufgabe wiederholen" repeats a moment.
- **Wrong notes need no wrong playing:** for each moment the app also asks itself whether other notes, which were not shown, sound.
  A yes is a false confirmation.
- **Result:** per part how many moments were confirmed, how many false confirmations, the time from attack to answer, and the device.
- **Recording:** audio stays in the browser. On request the app saves it with the shown notes as a file. With such files methods can be
  compared later without playing again.
- The browser's echo and noise suppression is switched off, because it is made for speech and may distort music.

**Methods to compare on the saved files:** `basic-pitch`; a search for the expected notes that compares the spectrum before and after each
attack; the same, calibrated with the single keys of part 2.

**Passed if** at least 95 of 100 shown moments are confirmed, at most 5 of 100 questions for other notes are answered with yes (octaves counted
apart), half of all answers arrive within 300 ms, and the analysis keeps up with the sound. One run has about 30 moments, so it takes
several runs on phone, tablet and laptop.

### First check, without a real piano
2026-12-28, mixed recordings of piano notes. This says nothing yet about a real piano in a room.

| Check | Shown moments confirmed | Other notes wrongly confirmed | Octaves wrongly confirmed |
|---|---|---|---|
| 336 mixed moments, two noise levels | 324 (96 %) | 147 of 4692 (3 %) | 248 of 1032 |
| one whole run in Chromium, sound file as microphone | 28 of 28 | 13 of 385 (3 %) | 21 of 92 |

- The method compares the spectrum before and after each attack and explains the increase by notes with their overtones.
- The threshold 0.2 was chosen with the same recordings, so real results will probably be worse.
- Weakest are chords with a melody note above: 11 of 36 were missed among the mixed moments.
- Half of the answers arrived within 220 ms of the attack. The delay of the microphone itself is not included.

### First run on a real piano
2026-12-28, a piano, a phone with Safari, one run by a person who does not play. The recording is not in the repository.

- The app confirmed 26 of 28 moments, with 12 false alarms in 385, and answered after 204 ms (median).
- The spectrum shows what was really pressed. In two moments it was not the shown keys: once the app noticed, once (two Ds instead
  of G and D) it confirmed a G that nobody played.
- So 25 of the 26 rightly played moments were confirmed. The missed one was a G major chord with the B an octave above its own B.

**Change:** a note now counts only if its fundamental is there, at most 24 dB below the strongest partial. The threshold went from
0.2 to 0.15. The limit of 24 dB was chosen with this run; the mixed recordings check it independently.

| Same sound, evaluated again | Before | After |
|---|---|---|
| Real piano: rightly played moments confirmed | 25 of 26 | 25 of 26 |
| Real piano: wrongly played moments noticed | 1 of 2 | 2 of 2 |
| Real piano: false alarms | 12 of 385 | 6 of 385 |
| Real piano: octaves wrongly confirmed | 21 of 92 | 14 of 92 |
| Mixed recordings: moments confirmed | 324 of 336 | 330 of 336 |
| Mixed recordings: false alarms | 147 of 4692 | 149 of 4692 |
| Mixed recordings: octaves wrongly confirmed | 248 of 1032 | 184 of 1032 |

One run on one device is not enough for the criteria above. Tablet, laptop and another piano are still open.

**Later use:** the test can stay in the app as the page that sets up the microphone for the learner's own piano.

**Not covered:** playing in time and the app's own sound from the speaker. Both are tried once there is sound and a metronome.

### Attacks the app missed

2026-12-28, the same recording, played again to the listener. The threshold for an attack hung on how quiet the seconds
before the first note were: the limit was 1.5 times the level that 90 % of the silence stays below. One short noise in the silence
raised it, and softer attacks were lost.

| Learning the room from | Before: moments with an attack | After |
| --- | --- | --- |
| 3 s of silence | 28 of 28 | 28 of 28 |
| the last 2 s of it | 21 of 28 | 28 of 28 |
| the first 2 s of it | 21 of 28 | 28 of 28 |

**Change:** the limit is now 4 times the median of the silence. The listener then also notices 16 sounds between the logged
ones. 12 of them hold the shown keys, so they are most likely tries the app had missed; 4 are faint noises, of which one was taken for a
right note. This is one recording, and the numbers were chosen with it.

### The whole Ode, played by the computer

2026-12-28, single recorded piano notes mixed to the whole Ode at 40, 60, 80, 100 and 120 beats per minute, through the microphone's
listener and the practice logic. Right hand and left hand: every note confirmed. Both hands got stuck at 60 and 80 on the second C of bar 3:
while the lower C sounds on, the new C partly cancels out and only its octave is heard. **Change:** the strongest note now counts for the asked
key with the same name. So the app accepts a right note in a wrong octave.

### Both hands, played like a human

2026-12-29. A learner reported that with both hands the bass and the melody above it were often not recognised. The computer's Ode
had been too perfect: both hands together and equally loud. So the Ode was mixed again in 17 ways: hands up to 0.25 s apart, bass or
melody softer, low notes weakened as by a phone, an echoing room, and all of that together. Four rounds each, 2652 notes.

| | Before | After |
| --- | --- | --- |
| Notes not confirmed at the first try | 100 | 3 |
| Rounds that got stuck if the learner played on | 32 of 68 | 1 of 68 |
| Left hand left out: bass wrongly confirmed | 12 of 36 moments | 12 of 36 moments |
| Real recording: moments confirmed, false alarms | 26 of 28, 0 of 300 | 26 of 28, 0 of 300 |

Three causes, three **changes**:

- A second hand 0.14 to 0.3 s after the first was ignored. Now it counts as an attack of its own, and a smaller rise is enough.
- A soft low note was dropped because its fundamental was too weak. Now the second and third partial together also prove it.
- One missed note stopped everything after it. Now the app goes on if the learner does, but only once in a row.

The wrongly confirmed bass is the known weakness with octaves: low C under middle C. The numbers were chosen with these mixtures, so a real
piano will do worse.

## If it fails
The operator decides. Options: hear only the melody hand while the other plays silently along; ask for a MIDI keyboard for two hands;
or offer the microphone as a rough check without judging single notes.
