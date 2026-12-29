# Risks and Technical Debt

## Microphone in a Real Room

Tested only with mixed recordings. Reverb, detuned pianos and phone microphones are missing. One pass took about three
seconds without a graphics card. Octaves mislead the method.

```arc42
:::risk
id: risk-microphone
title: Microphone untested on real devices
severity: high
mitigation: Built first, as an acoustic test in the app; try it on phone, tablet and laptop, then decide
:::
```

## The App Hears Itself

Accompaniment and metronome from the speaker reach the microphone. The app could take its own notes for the learner's.

```arc42
:::risk
id: risk-own-sound
title: Own sound confuses the microphone
severity: medium
mitigation: Try it as soon as the app makes sound; else headphones, or silence while the microphone listens
:::
```

## Didactics Untested

Order of pieces, tolerances and aids rest on reasoning and literature, not on trials with learners.

```arc42
:::risk
id: risk-didactics
title: Path not tried with learners
severity: high
mitigation: Let one child and one adult try the Ode early
:::
```

## Staves on a Phone

Two staves at 360 px may be too small. Not checked.

```arc42
:::risk
id: risk-small-staves
title: Readability of staves at 360 px
severity: medium
mitigation: Check with the first piece; show two bars per line
:::
```

## Computed Sound

It may sound thin and spoil the joy.

```arc42
:::risk
id: risk-sound
title: Sound not pleasant enough
severity: medium
mitigation: Ask learners in the first trial; add recordings as another adapter
:::
```
