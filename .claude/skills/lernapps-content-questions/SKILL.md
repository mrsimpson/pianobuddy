---
name: lernapps-content-questions
description: Use in Code whenever you write or review questions with options and feedback for a lernapps.net app - the question bank of a quiz, or the quiz-type exercises of an explainer. The fields of the seven question types, and how to write one clear question, options a learner could believe, feedback that explains, further reading, numbers with unit and rounding, and how to check every fact.
license: MIT
---

# Writing questions

- Read [references/question-types.md](references/question-types.md) before you write the first question of a type:
  the fields of each type, the same in a quiz and in an explainer.
- Write all questions of a round, then check every fact against its linked page, then commit.

## Gotchas

- Read every page you link before you commit: the meant article (no "Begriffsklärung"), saying what question and
  options say.
- Never guess an address. Never fill a fact from memory.
- Link resolution is the check's job: no scraper, script or API loop over the links.
- Solvable without the page? Rewrite it (`exercise-needs-the-page`).

## `quiz-bank-valid`: The question bank validates

```rule
id: quiz-bank-valid
scope: [archetype:quiz, archetype:explainer]
severity: error
```

- Valid against the schema. Build also checks: exactly one correct in single choice, at least one in multiple
  choice; unique ids and options.
- Broken bank: one line per problem (position, id); fix in `src/quiz.json`. Explainer exercise: named by file and
  block path.


## `quiz-clear-question`: One clear question at a time

```rule
id: quiz-clear-question
scope: [archetype:quiz, archetype:explainer]
severity: warning
```

- One thing per question, answerable before reading the options.
- Positive; avoid "nicht", never two negations. No trick questions.
- Plain, short sentences in every language (`learner-text-german`).

## `quiz-plausible-options`: Options a learner could believe

```rule
id: quiz-plausible-options
scope: [archetype:quiz, archetype:explainer]
severity: warning
```

- Wrong options are real things of the same kind (a river for a river), with true background.
- The right answer does not stand out: across a page or round it is not mostly the longest, not mostly in one place,
  and the number of right options in `multiple-choice` varies. A `generated` task does not give it away by its
  form, a signal word or its length. Count it in a test when you generate or write many.
- Options alike in length and form. No "Alle genannten", "Keine davon" or jokes. Three or four options; a `generated` choice four or more.

## `quiz-clean-categories`: Categories of one kind, each item in one

```rule
id: quiz-clean-categories
scope: [archetype:quiz, archetype:explainer]
severity: warning
```

- All categories answer the same question, the `criterion`. "Hunger", "Paris" and "1789" are a cause, a place and a
  time: an item fits several, and learners guess labels.
- Try every item in every category, by what the page taught. Fits two: change the item, or make the overlap the topic
  (`alsoAccepted`, and the text says that an item may fit two).
- Where a definition decides, it may allow two categories at once. Where you decide, check each item against a source.
- It holds for a component of your own too: its levels, its features to tick. Try each against each
  item; every answer a learner can defend with the page's own test or definition is accepted, the message never denies
  it, and the page explains each category and level before it asks for one.
- A category is a word or short phrase that fits several items and describes none in particular.
- With two categories a wrong answer tells the right one: rather three that fit, or `true-false`. Never invent a
  category to fill up.

## `quiz-feedback-explains`: Background and explanation say why

```rule
id: quiz-feedback-explains
scope: [archetype:quiz, archetype:explainer]
severity: hint
```

- Every option has an `info` (the schema requires it): one to three sentences on the option itself, true whether
  or not it is the right answer. For a wrong option it also says why it does not fit ("Der Nil fließt durch mehrere
  Länder Afrikas und mündet in Ägypten ins Mittelmeer. Gefragt war ein Fluss in Südamerika."). The page shows the
  `info` of every option after a wrong answer, and none after a right one.
- `explanation`: 1–3 sentences why the answer is right, shown after every answer; it does not repeat an `info`. For
  true-false, number, ordering and matching also the background.
- `number`: typical wrong numbers as `mistakes` (`answer`, `message`). Any question: an optional `hint`, not the
  answer.
- A wrong answer's `message` (and an exercise component's `reason`) says what does not fit and where to look, never
  the solution itself: the solution comes after the answer, with "Lösung" or the tutor.

## `quiz-further-reading`: Further reading only where it adds something

```rule
id: quiz-further-reading
scope: [archetype:quiz, archetype:explainer]
severity: warning
```

- `links` is optional, in a quiz and for a question of an explainer: the schema does not require it. Add a link only
  where a source adds something to exactly this question that the explanation does not say, e.g. the article on the
  very term or event asked about, best the German Wikipedia (`https://de.wikipedia.org/wiki/...`).
- `title` names the page ("Uluru (Wikipedia)").
- Never the learning map of lernapps.net (`https://lernapps.net/apps/map/…`): it is an index of competencies, no
  source on this question, and the build rejects it.
- A general article on the subject adds nothing: leave the links out. No page of its own for a term: leave them out
  too, rather than a page that fits badly.
- HTTP 429 → tell the creator which; mark the facts "not checked" in the plan; go on.

## `quiz-own-words`: Write in your own words

```rule
id: quiz-own-words
scope: archetype:quiz
severity: warning
```

- Take facts, never sentences: Wikipedia is CC BY-SA (copying needs attribution and relicenses).
- `info` and `explanation`: new, shorter, plainer, for the app's school year. Sources in `sources`
  (`third-party-licence`).

## `quiz-number-precision`: Numbers with unit and rounding

```rule
id: quiz-number-precision
scope: [archetype:quiz, archetype:explainer]
severity: warning
```

- The text says how exact the answer must be ("Bis zu 100 m daneben zählt noch als richtig"); `tolerance` matches
  it.
- The unit goes into `unit`, not into the answer.
- Sources differ → the tolerance covers them.

## `quiz-fitting-type`: The type that fits the question

```rule
id: quiz-fitting-type
scope: [archetype:quiz, archetype:explainer]
severity: hint
```

- One fact among things of a kind: `single-choice`; several facts: `multiple-choice`; estimate a size: `number`;
  compare sizes or dates: `ordering`; join each entry with its one partner: `matching`;
  sort several things by one feature: `categorization`, never a `matching` that repeats its right side; judge a statement: `true-false`.
- Mix the types. The type must accept every answer the text allows (`ordering` only for a fixed order).

## `quiz-answers-checked`: Check every fact

```rule
id: quiz-answers-checked
scope: archetype:quiz
severity: hint
```

- Check every marked option, number and `info` against the linked article before you commit.
- A source does not open → say so in the plan, mark it "not checked"; never fill it from memory.
- Learners report errors through `.github/ISSUE_TEMPLATE/inhaltsfehler.yml`.
