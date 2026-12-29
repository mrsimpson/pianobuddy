---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks: never change a key or a value by hand.
archetype: interactive
phase: code
prePushFailures: 0
failedChecks: { checks-pass: 10 }
---

# Plan: piano, first version

<!--
For you, the assistant. The process is in AGENTS.md; this plan holds the method.
- You write only below Goal, Key decisions, Notes, Answers, Entry draft, Content method and Retrospective, in the
  creator's language. Delete the comment of a section once the section is filled.
- Work on the branch `work`, locally: push nothing before Commit.
-->

*Started 2026-12-28. Explore, Plan, Code, Commit.*

## Goal

Piano Buddy führt Menschen jeden Alters zum beidhändigen Klavierspiel. Dieses erste Inkrement ist ein Akustik-Test: Die App zeigt
Tasten und Akkorde, man spielt sie am echten Klavier, und sie sagt, was das Mikrofon gehört hat.

## Key decisions

- Archetyp `interactive`: Man handelt in Echtzeit auf einer Seite. `quiz` passt nicht, denn es gibt keine Fragen mit Antworten;
  `explainer` passt nicht, denn vor dem Spielen ist nichts auf Seiten zu erklären.
- Der Plan über alle Meilensteine steht in `.vibe/development-plan-claude-great-wozniak-iglc2g.md`. Dieser Plan gilt nur für den
  Akustik-Test.
- Mikrofon zuerst: „Mikrofon ist der kritische Pfad, daher das zuerst.“
- Architektur und Code auf Englisch: „Architektur und Code in Englisch“.
- Veröffentlicht wird über `gh-pages` mit Vorschau je Pull Request: „Du solltest nach GH Pages per festem Branch deployen.“
- Der Branch heißt `claude/great-wozniak-iglc2g` statt `work`; die Umgebung schreibt ihn vor.
- Abweichung vom Ablauf: Kern, Mikrofon und Oberfläche entstanden am 2026-12-28 vor `create`, nach dem Auftrag „Ja. Bau den
  Akustik-Test“. Sie ziehen in die angelegte App ein.

## Notes

### Lernlandkarte
- Karte Musik gelesen (`https://lernapps.net/apps/map/musik.json`, Entwurf). `strand: none`: Beidhändiges Spiel und Fingersatz kennt
  die Karte nicht, und die passenden Bausteine liegen in zwei Strängen.
- Der Akustik-Test berührt zwei Bausteine, übt sie aber nicht gezielt:
  - `klaviatur-tasten` (Strang `tonhoehe-harmonik`): „Ich kann die Tasten der Klaviatur benennen und das C finden.“ Lücke, öffnet 38.
  - `spieltechnik-instrument` (Strang `gesang-instrumentalspiel`): „Ich kann ein Instrument sachgerecht behandeln und mit passender
    Spieltechnik spielen.“ Lücke, öffnet 2.

### Wie man übt
- Muster zeigen, tun, Rückmeldung. Für Musik gibt es keine eigene Musterliste. Am nächsten kommen „assign, name, recognise“ und
  das Handeln in einem eigenen Modell; beides führt zu `interactive`.
- `klaviatur-tasten`: Die App nennt den Ton und markiert die Taste; man sucht sie auf dem eigenen Klavier. Die Einleitung zeigt, wie
  man das mittlere C an den zwei schwarzen Tasten findet. Verwechslung, die hier auffällt: falsche Oktave, falsches C.
- `spieltechnik-instrument`: Zwei Hände und Akkorde drückt man wirklich, mehr verlangt der Test nicht. Haltung und Fingersatz lehrt
  erst der spätere Weg. Verwechslung: Töne nacheinander statt zusammen.
- Der Test benotet niemanden. Er sagt, was das Mikrofon erkannt hat, nicht, ob richtig gespielt wurde.

### Quellen
- Lernlandkarte Musik, geöffnet am 2026-12-28.
- Didaktik: `docs/klavierdidaktik.md`; dort steht je Aussage, ob sie nachgeprüft ist. Für den Akustik-Test stützt nichts darauf.
- Was das Mikrofon hört: eigene Messung, `docs/microphone-trial.md`, mit gemischten Aufnahmen, nicht am echten Klavier.
- Kein Lehrplan geprüft: Der Test lehrt nichts, und die Zielgruppe ist nicht an eine Klasse gebunden.

### Umfang
- Drin: 28 Stellen in fünf Teilen nach drei Sekunden Stille; 15 weiße Tasten von C3 bis G5; Ergebnis; Aufnahme auf Wunsch als Datei.
- Nicht drin: Stücke, Takt, eigener Klang, Bildschirmtasten, MIDI, schwarze Tasten. Sie folgen in eigenen Inkrementen.
- Sprachen: Deutsch und Englisch.
- Grenzen: braucht ein Klavier und ein Mikrofon. Oktaven verwechselt die App oft.

### Prüfungen mit frischem Blick, 2026-12-28
- Als lernende Person geprüft, mit Klangdatei statt Klavier. Geändert: Der Test beginnt beim mittleren C; das Bild ist als Ausschnitt
  erklärt; „Aufgabe“ statt „Stelle“; Hinweise zum Loslassen; ein Urteil in einem Satz, Zahlen in den Einzelheiten.
- Als Klavierlehrkraft geprüft. Geändert: Hände genannt, „tief, mittel, hoch“ erklärt, Finger erst auflegen, ein Akkord mit einem
  Melodieton, der keine Oktave ist.
- Bleibt so: „So geht's“ und „Abbrechen“ beenden den Lauf ohne Rückfrage. Sprache oder Lärm im Raum kann die App weiterschalten.

## Explore

<!--
- Find out what the app teaches, for whom, how much and how it looks. Ask; write no code, run no `create`.
- An answer counts only in the creator's words under "Answers". At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Check the start: the folder `.agents/skills/lernapps-app` exists (else stop and tell the creator that the folder
      was not started with `init`), and `git branch --show-current` prints `work` (else `git switch -c work`).
- [x] Load skill `lernapps-app`. Tell the creator in two sentences what a lernapps app is and where it will live,
      and that you do the technical part (GitHub) at the end.
- [x] Interview: ask the topics "Goal" and "Learners" of "Answers".
- [x] Load skill `lernapps-map-assignment` and do what it says: the map's competencies under "Notes", or its
      assignment. A subject without a map: skip this task and say so.
- [x] Load skill `lernapps-exercise-patterns` and read its reference for the subject. Note under "Notes" how learners
      will practise what the goal names.
- [x] Choose the archetype as skill `lernapps-app` says. Write it and its reason under "Key decisions".
- [x] Run `npx --no -- lernapps skills --archetype <name>` with the chosen archetype. It installs the archetype's
      skills and adds the archetype's tasks to this plan.
- [x] Load skill `lernapps-interactive-design`.
- [x] Interview: ask every other topic of "Answers", in order. Leave out only a topic that an answer of the creator
      already covers, and note which answer. A topic nobody answered is asked once before you write an assumption
      with "(guess)".
- [x] Load skill `lernapps-content-research` and research as it says. Write under "Notes": the strand or subject, the
      competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes", one line per competency: how learners get there (they derive it, they do not only read it
      off), and which misconception the feedback catches.
- [x] Write under "Notes" the scope: what is in, what is out and why, the data range (for example "all main-group
      elements", never a silent "1–20"), the languages.
- [x] **Checkpoint:** research. Show in plain words: the strand or why none, the competencies by chapter, the didactic
      approach, the scope, every "(guess)", the sources and what is unchecked, the archetype and its reason. Stop and
      wait. Changes: change them, then ask again.
      Creator: Ja, passt

### Answers

Wörtlich aus dem Gespräch vom 2026-12-28. Wo nichts steht, ist die Antwort offen.

- Goal: „eine richtig gute interaktive App zum lernen von Klavierspielen“; für dieses Inkrement: „der Akustik Test, bei dem du mit
  der echten Anwendung ein paar definierte Töne anhand von Tasten einspielen und analysieren lässt.“
- Learners: „Absolute Anfänger bis hinzu und flüssigen Spielen mehr händig. Zielgruppe sind nicht nur Kinder, sondern auch andere,
  die noch nicht Klavier spielen können.“
- Model and focus: „Es hat Spaß gemacht, überhaupt bekannte Melodien aus einem Instrument zu bekommen, ohne Noten kennen zu müssen.“
  „Ja, Leitsatz passt, Lieder spielen hat Vorrang“
- Hurdles: „weil die Notenlinien schon ganz schön eng und die Tonlängen nicht leicht erkennbar sind“
- Content: „Repertoire passt“ (`docs/repertoire.md`); für den Akustik-Test: „einzelne Akkorde spielen, die müsstest Du mir nur
  anzeigen“
- Amount: „Aber vielleicht ist genau das ein gutes erstes Inkrement: der Akustik Test“; später: „wir brauchen ohnehin eine größere
  Vielfalt“
- Languages: „Deutsch und Englisch“ (Auswahl im Fragedialog)
- Look and feel: „Ruhig und erwachsen“ (Auswahl im Fragedialog)
- Terms: „Piano Buddy“; „Lektionen und Progressionen“; „Selbsttest“
- Finding the app: noch nicht gefragt. Es geht um den Katalogeintrag, und den gibt es erst mit der ersten Version.

## Plan

<!--
- Map the confirmed content onto the archetype. No new content questions: a gap in the content goes back to Explore.
- The creator confirms the plan in one read.
-->

### Tasks

- [x] Map the content as "Map the content" of skill `lernapps-interactive-design` says, and write the result under
      "Content method".
- [x] Choose a pattern per competency as skill `lernapps-exercise-patterns` says, and add it to "Content method".
- [x] Add to "Content method" one line per part, as "Parts" of skill `lernapps-interactive-design` says: core, user
      interface, data, playthroughs, routes.
- [x] Add the tasks of Code, each one a piece of work that ends in a commit. First the pattern: one complete page or
      screen, `npx --no -- lernapps plan add --at pattern "<task>"`. Then the others, one call each:
      `npx --no -- lernapps plan add --at pages "<task>"`. Each task says what it builds and what it shows.
- [x] Draw a sketch of each screen, component or interactive exercise: a static SVG or image, or the steps with what
      learners see after each. Keep the files in `.vibe/sketches/`.
- [x] Show the creator, short: goal, competencies by chapter, the Code tasks, the sketches, and the content method in
      plain words (what learners see and do, what the app cannot do). At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Ja, bestätigt

### Content method

- Muster „zeigen, tun, Rückmeldung“ für beide Bausteine: fest sind Ablauf und Klaviatur, verschieden sind die Tasten. Beispiel:
  „Linke Hand: tiefes C. Rechte Hand: mittleres E.“, danach „Vorige Aufgabe: erkannt.“
- Rückmeldung: „erkannt“, „nicht ganz erkannt“, „übersprungen“. Die App nennt nie eine falsche Taste, denn das kann sie nicht.
- Core: Ablauf als Zustand (Einleitung, Stille, Stelle für Stelle, Ergebnis) und das Urteil über fertige Messungen. Kein Zufall.
- User interface: Klaviatur mit markierten Tasten, Text zu jeder Stelle, Knöpfe „Aufgabe überspringen“, „Vorige Aufgabe
  wiederholen“, „Abbrechen“; Ergebnis je Teil. Das Mikrofon ist ein Adapter der Oberfläche und liefert Messungen als Aktionen.
- Data: `src/data/acoustic-test.json` mit Teilen und Stellen. Eine neue Stelle ist eine Änderung an den Daten.
- Playthroughs: Stelle gehört und verfehlt; Stelle übersprungen und wiederholt; Abbruch.
- Routes: `akustik-test`.
- Inputs: das Klavier über das Mikrofon; alle Knöpfe gehen auch mit der Tastatur.
- Storage: nichts. Die Aufnahme liegt im Arbeitsspeicher, bis man sie als Datei speichert.
- Accessibility: Jede Stelle steht auch als Text da; Farbe steht nie allein.

## Code

<!--
- Build the app, locally on `work`, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
-->

### Tasks

- [x] Load skill `lernapps-cli`. Create the app as its section "Create" says:
      `npx --no -- lernapps create --archetype interactive`.
- [x] Fill the content guide `.agents/skills/app-content/SKILL.md` from "Notes" and "Content method": every heading,
      no "FILL IN" left. Commit it before any content.
- [x] Load skill `lernapps-interactive`.
- [x] Set up the acoustic test in the created app: core, data, microphone adapter and user interface, with its unit tests and playthroughs
- [x] Complete the texts in German and English, the start page in src/app.yaml, and the app sections of docs/arc42
<!-- tasks: pattern (2 added): the one page or screen that is the pattern for the others -->
- [x] Load skill `lernapps-learner-check` and do its learner check on the pattern page. Fix what it finds.
- [x] Do the subject check of skill `lernapps-learner-check` on the pattern page. Fix what it finds.
- [ ] **Checkpoint:** the pattern page. Show the creator the page and ask whether the others may follow it. Stop
      and wait. A change: change the pattern first.
<!-- tasks: pages: the other pages or screens, after the pattern -->
- [ ] Update the content guide so that it describes the app as built (`app-content-matches`).
- [ ] Run `npx --no -- lernapps check` until it passes.
- [ ] Look at every screen and state, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.
      Compare each with its sketch.
- [ ] Do the whole-app check of skill `lernapps-learner-check`. Fix what it finds; write under "Notes" what.
- [ ] Do the subject check of skill `lernapps-learner-check` on all pages. Fix what it finds; write under "Notes" what.

## Commit

<!--
- Put the app on GitHub, publish it with the creator's yes, then list it. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
- The creator asked to stop before publishing (a trial): stop here and say so.
-->

### Tasks

- [ ] Load skill `lernapps-github`. Set up the repository and Pages as it says.
- [ ] Push `work`, open the preview pull request and see its checks to green, as skill `lernapps-github` says.
- [ ] **Checkpoint:** publish. Show what the app does and the preview link from the comment "Vorschau der App". Ask
      whether it may go online. Stop and wait for the yes.
- [ ] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says, and confirm at the address it names that
      the app shows.
- [ ] Load skill `lernapps-listing`. Write the entry under "Entry draft" as it says, with the creator's answer to
      "Finding the app".
- [ ] Fill the retrospective.
- [ ] Commit this plan on `main` and push it: the listing check and the review read it there.
- [ ] **Checkpoint:** list. Open the listing pull request as skill `lernapps-listing` says, without asking first: the
      pull request is the review. See it to "bestanden", then show the creator the pull request and its result.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

### Entry draft

<!-- YAML valid against the entry schema the listing skill names. Only known values, never invented. -->

```yaml
```

## Retrospective

<!-- At the end of Commit, before the listing pull request. Facts, short, no names. Read by review and evals. -->

### Phases reached

<!-- Last phase completed, checkpoints passed. E.g. "commit; confirmed, published". -->

### Creator turns after the plan

<!-- Number of creator messages after the confirmation, topic of each. Target: at most 3. -->

### Where I had to guess

<!-- Each gap in plan, skills, messages or answers, and your choice. "None" if none. -->
