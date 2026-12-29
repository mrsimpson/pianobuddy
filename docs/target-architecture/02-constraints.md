# Architecture Constraints

## Platform Runtime Stays Unchanged

The app uses the archetype `interactive` of `@lernapps/app-templates`. The runtime owns the state and calls the app's logic.
When it checks that logic during the build, it does not load the app's own Vite plugins.

```arc42
:::constraint
id: con-platform
title: Archetype interactive, runtime unchanged
category: technical
source: lernapps.net
:::
```

## Nothing Leaves the Device

No account, no tracking, no request to other servers. The app's own code may not use `fetch`, so everything is bundled.
Sound from the microphone is analysed in the browser and neither stored nor sent.

```arc42
:::constraint
id: con-privacy
title: No account, no tracking, no network request
category: organizational
source: lernapps.net
:::
```

## Little Storage

The platform allows each app 100 kB in the browser, through its storage wrapper only.

```arc42
:::constraint
id: con-storage
title: At most 100 kB of progress
category: technical
source: @lernapps/tooling
:::
```

## Usable by Everyone

WCAG 2.1 AA and a width of 360 px. Colour is never the only cue.

```arc42
:::constraint
id: con-accessibility
title: WCAG 2.1 AA and 360 px
category: organizational
source: lernapps.net
:::
```

## Browser Limits

Safari on iPhone and iPad has no Web MIDI. Sound and microphone start only after a tap.

```arc42
:::constraint
id: con-browser
title: No Web MIDI on iPhone and iPad
category: technical
source: caniuse.com/midi, checked 2026-12-28
:::
```

## Free Content

Only works in the public domain, in our own arrangements, and only packages with an open licence. Every score names its source.

```arc42
:::constraint
id: con-licence
title: Public domain works, open licences
category: organizational
source: lernapps.net
:::
```

## Language

Architecture, code, file names and data keys are English. Texts for learners are German first. The didactic documents stay German.

```arc42
:::constraint
id: con-language
title: English architecture and code, German learner texts
category: convention
source: operator, 2026-12-28
:::
```
