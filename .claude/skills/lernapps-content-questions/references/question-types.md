# Question types

<!-- schema: question-types (written by scripts/schema-refs.ts) -->

```ts
type Address = string /* https://... */ | Record<string, string /* https://... */>
type Link = { title: Text; url: Address }
type ExampleAnswer = unknown
type Examples = { accepted?: ExampleAnswer[] /* 1+ */; rejected?: ExampleAnswer[] /* 1+ */ }
type MaterialBlock = TextBlock | Formula | Figure | LabelledFigure | Table | Quote | Code
type QuestionBase = {
  id: string /* id */
  type: "single-choice" | "multiple-choice" | "true-false" | "number" | "ordering" | "matching" | "categorization"
  text: Text
  material?: MaterialBlock[] /* 1+ */
  explanation: Text
  links?: Link[]
  hint?: Text
  examples?: Examples
}
type Choice = QuestionBase & {
  type: "single-choice" | "multiple-choice"
  options: { text: Text; correct: boolean; info: Text; alt?: Text; link?: Link }[] /* 2..8 */
}
type TrueFalse = QuestionBase & { type: "true-false"; answer: boolean }
type NumberQuestion = QuestionBase & {
  type: "number"
  answer: number
  tolerance: number /* >=0 */
  unit?: Text
  mistakes?: { answer: number; message: Text }[] /* 1+ */
}
type Ordering = QuestionBase & { type: "ordering"; items: Text[] /* 2..8 */ }
type Matching = QuestionBase & { type: "matching"; pairsFrom?: "material"; distractors?: Text[] /* 1..4 */; pairs?: { left: Text; right: Text }[] /* 2..8 */ }
type Categorization = QuestionBase & {
  type: "categorization"
  criterion: Text
  categories: Text[] /* 2..5 */
  items: ({ text: Text; category: string; hint: Text; reason: Text; alsoAccepted?: { category: string; reason: Text }[] /* 1..4 */ })[] /* 3..10 */
}
```

<!-- end of schema: question-types -->

- `single-choice`: exactly one `correct: true`; `multiple-choice`: at least one. `info` each, `link` where useful.
- `number`: `tolerance` (`0` = exact); the learner may type a comma or a point.
- `ordering`: `items` in the right order; the page mixes them.
- `matching`: `pairs` as they belong (page mixes the right side); `distractors` (1–4 wrong right entries); or
  `pairsFrom: material` from a `labelled-figure` in `material` (`legend: false`, marker left, text right).
- `categorization`: sort `items` into `categories` by one `criterion`, which learners read ("Merkmal: Kontinent"). An
  item names its category by its German name; `hint` shows when the item is wrong and names no category, `reason` once
  it is right. `alsoAccepted`: a second defensible category with its reason. How to choose categories: rule
  `quiz-clean-categories`.
- `links` is optional: only where a source adds something to this question (`quiz-further-reading`). Types without
  options carry their background in `explanation`.
- Optional `material`: shown between text and answers. A `figure` image (`images/<name>.svg|png|jpg|webp`, in
  `src/images/`) needs `alt`, `caption`, `source` and `licence` (`third-party-licence`). Use only where the question
  needs it, not as decoration.
- Optional `examples: { accepted, rejected }`: options/items by index from 0 or German text; numbers as number or typed
  (`"12,5"`; point = decimal mark: `8900`, never `8.900`). Checked by build, never shown; mistakes and wrong options'
  `info` already count as rejected.

```json
{
  "id": "ring",
  "type": "single-choice",
  "text": "Welche Form zeigt das Bild?",
  "material": [
    {
      "type": "figure",
      "image": "images/kreis.svg",
      "alt": "Ein blauer Kreis mit einem weißen Kreis in der Mitte",
      "caption": "Zwei Kreise mit demselben Mittelpunkt.",
      "source": "eigene Zeichnung",
      "licence": "CC0-1.0"
    }
  ],
  "options": [
    {
      "text": "Ein Ring",
      "correct": true,
      "info": "Ein Ring liegt zwischen zwei Kreisen mit demselben Mittelpunkt.",
      "link": { "title": "Kreisring (Wikipedia)", "url": "https://de.wikipedia.org/wiki/Kreisring" }
    },
    { "text": "Eine Ellipse", "correct": false, "info": "Eine Ellipse hat zwei Brennpunkte." }
  ],
  "explanation": "Die weiße Fläche in der Mitte macht aus der Kreisscheibe einen Ring.",
  "links": [{ "title": "Kreisring (Wikipedia)", "url": "https://de.wikipedia.org/wiki/Kreisring" }]
}
```
