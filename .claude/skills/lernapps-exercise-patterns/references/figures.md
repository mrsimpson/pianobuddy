# Figures

- Shows what the text next to it says; caption: what to look at; `alt`: what it shows (`explainer-representation-explained`).
- Drawn from the given, never the answer (`explainer-figure-hides-answer`).
- Bundled; nothing from other servers before a click (`no-request-before-click`); others' images with source and
  licence (`third-party-licence`).
- Works at 360 px: trees top to bottom; too wide → table, or split by stage.
- A labelling task asks what the page taught (a part's name, what it does), never what the picture shows ("What does
  picture A show?"). The answer is not in the picture, its caption or the task's text.
- Check each figure in its own image, not in the page image.
- [coding-agent] Make the images with `npx --no -- lernapps screenshots`.
- Same conventions (colours, labels, units, orientation) across the app; write them into the guide, "Figures".
- An interactive component is introduced at its first use with a small scene, then what learners see, then what they operate. Later uses name only the task.
- A component looks and works the same on every page: controls, terms, labels, line kinds. One row per component in
  the guide: name, scene and page of its introduction, controls, terms, labels.
- Show nothing the app never uses: no legend entry, slider, quantity or term the page does not need.
- The same figures work in a quiz question (`material`, skill `lernapps-content-questions`): an image of `src/images/` with
  `alt`, `caption`, `source` and `licence`.

## Story scenes (younger learners)

- Only where the story has drawn children. Start from `story-characters.svg` in this folder (two children): copy it,
  keep the style, change the children's looks to your own, change the scene. Write names, looks and style into the guide, "Figures". One scene per page, the characters
  in the same places, the words they say in the page's text.
