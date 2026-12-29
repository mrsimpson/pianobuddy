# Deployment View

The app consists of static files. No server runs logic. Development happens in `mrsimpson/pianobuddy`.

## GitHub Actions

Imports, builds, checks and tests every commit.

```arc42
:::deployment-node
id: dn-actions
title: GitHub Actions
type: environment
hosts: bb-piece-check, bb-abc-reader
:::
```

## GitHub Pages

Serves the branch `gh-pages` from its root; previews of pull requests are below `pr-preview/`.

Serves the files. The catalog later keeps a reviewed copy.

```arc42
:::deployment-node
id: dn-pages
title: GitHub Pages
type: server
hosts: bb-repertoire
:::
```

## Browser

Runs the app on a phone, tablet or computer.

```arc42
:::deployment-node
id: dn-browser
title: Learner's browser
type: device
hosts: bb-platform-runtime, bb-app, bb-progress-store, bb-practice-room, bb-screen-keys, bb-midi-keyboard, bb-microphone, bb-bar-view, bb-staff-view, bb-computed-piano, bb-practice, bb-learning-path, bb-score
:::
```
