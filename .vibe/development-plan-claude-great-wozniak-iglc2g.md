# Development Plan: piano (claude/great-wozniak-iglc2g branch)

*Generated on 2026-12-28 by Vibe Feature MCP*
*Workflow: [greenfield](https://codemcp.github.io/workflows/workflows/greenfield)*

## Goal
Eine interaktive App, mit der absolute Anfänger jeden Alters Klavier lernen: vom ersten Ton bis zum flüssigen
beidhändigen Spiel einfacher Stücke. Die App hört zu und sagt bei jedem Ton, was stimmt und was nicht.

## Key Decisions
Von der Person, die den Auftrag gab, entschieden (2026-12-28):

- KD-1 Zielgruppe: alle, die noch nicht Klavier spielen, Kinder und Erwachsene.
- KD-2 Eingabe: Tasten auf dem Bildschirm, E-Piano per MIDI, echtes Klavier per Mikrofon.
- KD-3 Ziel der ersten Version: beidhändig spielen.
- KD-4 Eigenes Repo `mrsimpson/Piano`, nicht unter `lernapps`. Der Katalog bekommt später nur einen Eintrag, wie bei
  „Intervall-Garten“ (`mrsimpson/intervalle-wiese`).
- KD-5 (2026-12-28) Wir beginnen im neuen Repo. Später zieht das Ergebnis nach `mrsimpson/pianobuddy` um und ersetzt den
  heutigen Stand. Der bunte Einstieg für kleine Kinder kann als Modus weiterleben.
- KD-6 (2026-12-28) Im Zentrum steht das bekannte Lied. Leitsatz: „Ich hole ein Lied, das ich kenne, aus dem Klavier.“
  Das Lied ist die Lektion, das Spiel ist die Musik. Grundlage: `docs/klavierdidaktik.md`.
- KD-7 (2026-12-28) Lieder spielen hat Vorrang vor Noten lesen. Noten kommen in jedem Lied vor, halten aber niemanden auf.
- KD-8 (2026-12-28) Jugendliche und Erwachsene beginnen mit der „Ode an die Freude“, denn „Hänschen klein“ ist ihnen zu
  kindlich. Kanon, Largo und „Für Elise“ gehören dazu. Wir brauchen Vielfalt: `docs/repertoire.md`.
- KD-9 (2026-12-28) Balken und Farben sind abschaltbar. Erwachsene können direkt mit Noten beginnen.
- KD-10 (2026-12-28) Die App heißt „Piano Buddy“. Das Repertoire ist bestätigt.

- KD-11 (2026-12-28) Die Optik der Mockups passt. Offen ist, wie weit das Konzept trägt. Darum zählen Erweiterbarkeit und
  Änderbarkeit bei jedem Schritt der Umsetzung.
- KD-12 (2026-12-28) Keine Unit-Tests. Getestet werden nur Bausteine über ihre modellierten Schnittstellen (`contract.test.ts`,
  `e2e/contracts.e2e.ts`).
- KD-13 (2026-12-28) Ein allgemeiner Test hält Architekturmodell und Importe gleich (`test/architecture.test.ts`). Der Linter verbietet
  `require` und dynamische Importe. Preis: `abcjs` lädt immer mit (rund 150 kB komprimiert).
- KD-14 (2026-12-28) Vor jedem Commit laufen alle Tests und der Linter.

Architektur (`docs/content-format.md`, `docs/input-and-timing.md`, `docs/target-architecture/`), bestätigt am 2026-12-28:

- A-1 Satz, Lektion (YAML), Weg (`src/app.yaml`) und Lernstand (nur im Browser) liegen getrennt.
- A-5 (Wunsch der Person, die den Auftrag gab, 2026-12-28) Stück und Notation sind getrennt: Die App kennt nur ihr eigenes Modell,
  Formate und Notenbild hängen als Adapter daran. Zuerst ABC und `abcjs`, MusicXML bei Bedarf.
- A-2 Die acht Schritte stehen einmal; eine Lektion nennt nur Abweichungen.
- A-3 (Wunsch der Person, die den Auftrag gab, 2026-12-28) Etappen schaltet man ausdrücklich über einen Selbsttest frei. In der
  ersten Version ist er eine Seite: Sie listet, was zuvor gelehrt wurde; „Ja, kann ich alles“ öffnet die nächste Etappe.
- A-6 Bildschirm, MIDI und Mikrofon sind Adapter mit eigenem Können; die Audio-Uhr ist die einzige Uhr (`docs/input-and-timing.md`).
- A-7 (Vorgabe, 2026-12-28) Der Consumer definiert die Schnittstelle, der Adapter erfüllt sie, der Parent der Adapter erzeugt ihn.
  Blöcke folgen der Verantwortung; Schnittstellen sagen, was sie anbieten.
- A-8 (Vorgabe, 2026-12-28) Architektur, Code, Dateinamen und Schlüssel sind Englisch; Texte für Lernende und die didaktischen
  Dokumente Deutsch. Beim Anlegen der App ziehen die eigenen Blöcke in die App-Abschnitte der Plattform-Vorlage um.
- A-9 (2026-12-28) Das Mikrofon ist der kritische Pfad und kommt zuerst (`dec-order`). Erstes Inkrement ist ein Akustik-Test in der
  echten App: Sie zeigt Tasten und Akkorde, man spielt sie, sie wertet aus. Klavierkenntnisse braucht er nicht.
- A-10 (2026-12-28) Veröffentlicht wird über den festen Branch `gh-pages`, damit jeder Pull Request eine Vorschau bekommt
  (`pr-preview/pr-<Nummer>/`). Die Workflows kommen aus `lernapps create`.
- Ohne Einwand übernommen: `dec-import` (Import vor dem Bauen), `dec-sound` (berechneter Klang zuerst).
- A-4 Das Mikrofon prüft nur, ob die erwarteten Töne klingen. Erst „Warten“, „Im Takt“ nach einem Versuch auf echten Geräten.

Vorschläge, noch nicht bestätigt; V-2 folgt den Etappen in `docs/repertoire.md`:

- V-1 Archetyp `interactive`: Die Lernenden handeln in Echtzeit; ein Trainer ist nie ein `explainer` (Skill `lernapps-app`).
- V-2 Sechs Etappen, jede mit mehreren Stücken zur Wahl. Gebaut wird zuerst ein Stück durch alle Schichten, dann Etappe für Etappe.
- V-3 Zwei Spielweisen je Stück: „Warten“ (die App wartet auf den richtigen Ton) und „Im Takt“ (Metronom, Tempo wählbar).
- V-4 (bestätigt am 2026-12-28) Aussehen: ruhig und erwachsen, ohne Figuren und Punktejagd, damit es Kindern und Erwachsenen passt.
- V-6 `pianobuddy` bleibt online, bis der Modus „Bunt“ alles kann, was Kinder dort heute tun. Sein Code ist Vorlage, nicht
  Grundlage (siehe Notes).
- V-7 Die drei Eingänge sind keine getrennten Modi, sondern Voreinstellungen aus Ansicht und erstem Stück. Jede Ansicht geht mit
  jedem Stück. Die App stellt nie von allein um.
- V-8 (bestätigt am 2026-12-28) Gespeichert werden Beobachtungen je Takt und Hand mit Datum, nicht das Urteil. So kann Gelerntes altern
  und zur Wiederholung kommen, und die Regeln bleiben änderbar. Format: `docs/content-format.md`.
- V-9 (vorläufig angenommen am 2026-12-28: „ja, das passt so. bau es“) „klappt“, „sitzt“ (an zwei verschiedenen Tagen), „im Takt“, dazu „fällig“ und „schwerste Stelle“. Alle Grenzwerte sind
  Annahmen und stehen in einer Datei.
- V-10 (Wunsch vom 2026-12-28) Allgemeiner Export und Import: eine Hülle, die nichts vom Klavier weiß, damit andere Apps sie nutzen können.
  Safari löscht nach sieben Tagen Nutzung ohne Tippen in der App; ausgenommen ist nur der Home-Bildschirm, und der hat einen eigenen
  Speicher. Am iPhone zu prüfen.
- V-5 Entschieden am 2026-12-28: Deutsch und Englisch, von Anfang an vollständig.

## Notes
### Einordnung in Plattform-Design und Architektur
- Erlebnis: `x-child-struggles` („Understand a topic at one's own pace“). Das Plattform-Design denkt an Schule; Erwachsene
  ohne Schulbezug sind dort keine eigene Rolle. Der Eintrag verlangt `grades` (1 bis 13), „Erwachsene“ kann er nicht sagen.
- Baustein: App im Repo ihres Autors, gebaut mit `@lernapps/app-templates` und `@lernapps/tooling`. Der Katalog liefert
  eine Kopie aus (KD-21).
- Regeln: kein Konto, kein Tracking, nichts verlässt das Gerät, bedienbar bei 360 px, WCAG 2.1 AA, Abweichungen in `limits`.
- Lernlandkarte Musik, passende Bausteine: `klaviatur-tasten`, `oktave`, `notensystem`, `noten-benennen`, `bassschluessel`,
  `vorzeichen-lesen`, `melodie-lesen`, `notenwerte-erkennen`, `rhythmus-lesen`, `spieltechnik-instrument`, `ueben-strategien`,
  `dreiklang`. Beidhändiges Spiel und Fingersatz kennt die Karte nicht.

### Abgrenzung
- Keine App im Katalog lehrt das Klavierspielen. „Musik erleben“, „Intervall-Garten“ und zwei Apps zur Notenlehre behandeln
  Hören, Noten, Rhythmus und Intervalle.
- Aus `lernapps/musik` (MIT-Lizenz) lassen sich Klavierklang, Notenzeile, Klaviatur, Tonhöhenerkennung
  und die Tonfreigabe auf dem iPhone als Vorlage nutzen.

### Bestandsaufnahme `mrsimpson/pianobuddy` (geprüft 2026-12-28)
- Ziel damals: bunter, einfacher Einstieg für kleine Kinder. Didaktik fehlt (Angabe der Person, die den Auftrag gab).
- Zustand: MIT, Vue 3, rund 7100 Zeilen in `src` mit Tests. Typprüfung und Build laufen; 129 Tests grün, 34 übersprungen.
- Gut: farbige Noten im Klaviersystem (OpenSheetMusicDisplay), farbige Balken nach Tonlänge, Import von MusicXML, Druck.
- Es fehlt die Grundlage für den Kurs: Noten sind je System eine einfache Liste ohne Startzeit. Akkorde klingen nacheinander,
  Haltebögen und gleichzeitige Stimmen gehen verloren, abgespielt wird nur ein System. Keine Eingabe über MIDI oder Mikrofon.
- Fehler: Die Tondauer rechnet fest mit 4 Einheiten je Viertel (`src/utils/durationUtils.ts`). Dateien mit 1 oder 2
  Einheiten spielen vier- oder zweimal zu schnell. Punktierung fehlt in der Balkenlänge.
- Eigenes Gerüst mit Dexie statt `@lernapps/app-templates`; der Umbau berührt fast jede Schicht.
- Übernehmen: Farbzuordnung, Balkenansicht, Druck, Entpacken von MXL; als Vorlage, nicht als Kopie.
- Rechte: „Alle meine Entchen“ nennt einen Arrangeur, eine Rechteinhaberin und MuseScore als Quelle, „Alle Jahre wieder“ MuseScore.
  Eine Lizenz steht nicht dabei. Nicht übernehmen, eigene Sätze schreiben.

### Erfahrung mit `pianobuddy` (Angabe der Person, die den Auftrag gab, 2026-12-28)
- Spaß machte es, überhaupt bekannte Melodien aus einem Instrument zu bekommen, ohne Noten kennen zu müssen.
- Den Jüngsten halfen die Balken: Notenlinien sind schon recht eng, und Tonlängen sind darin schwer zu erkennen.

### Zentrum der App (KD-6; Leitsatz bestätigt, Einzelheiten im Entwurf)
An einem Lied ausgearbeitet: `docs/lied-haenschen-klein.md`.
Leitsatz: „Ich hole ein Lied, das ich kenne, aus dem Klavier.“ Das Lied ist die Lektion; es gibt keinen Kurs neben den Liedern.
- Ablauf je Lied: hören und mitsingen, nachspielen, im Takt spielen, in Noten wiederfinden, verändern.
- Jedes Lied bringt eine neue Sache. Auf jeder Stufe stehen mehrere Lieder zur Wahl.
- Vom Balken zur Note, am selben Lied: (1) große farbige Balken, Länge ist Dauer; (2) Balken steigen und fallen mit der Tonhöhe auf
  wenigen, weiten Linien; (3) Notenkopf am Anfang des Balkens; (4) Balken und Farbe verblassen; (5) übliches Notenbild.
  Regelmäßig ein kurzer Blick ohne Hilfe, sonst bleibt die Hilfe eine Krücke. Annahme, durch keine Studie belegt.
- Spiel heißt Musik machen: Echo, Begleitband, Verändern, Erfinden. Keine Punkte, keine Strafe für verpasste Tage.
- Zwei Hände früh: links ein gehaltener Ton, später Quinte, Dreiklang, eigene Bewegung.
- Drei Eingänge, ein Kern: „Bunt“ für Kleine, Lied für Lied für Schulkinder, mehr Begleitung und Akkorde für Ältere.
- Eine Landkarte zeigt, was man schon kann und was als Nächstes passt.
Offen: Welcher der drei Eingänge kommt zuerst?

### Lernweg
Sechs Etappen als Stückfolge: `docs/repertoire.md`. Haltung, Fingerzahlen und das C kommen beim ersten Stück dazu.
„Flüssig“ heißt: ein einfaches Stück beidhändig, ohne Stocken, im Zieltempo.

### Grenzen der Eingaben
- Bildschirm: Zwei Hände brauchen ein Tablet oder einen Touch-Monitor. Auf dem Handy übt man eine Hand, die App spielt die andere.
  Fingertechnik und Anschlag lernt man dort nicht.
- MIDI: Safari kann es weder auf dem iPhone noch auf dem iPad (geprüft 2026-12-28, caniuse.com/midi, WebKit-Fehler 107250 offen).
- Mikrofon: Die App kennt die erwarteten Töne und muss sie nur bestätigen, nicht frei erkennen. Ob das für beide Hände zugleich
  reicht, ist UNGEPRÜFT und das größte Risiko. Kandidat: `@spotify/basic-pitch` (Apache-2.0), Verzögerung ungeprüft.
- Haltung und Fingersatz kann keine der drei Eingaben prüfen; die App zeigt sie nur.

### Nicht in der ersten Version
Pedal, Dynamik als Bewertung, eigene Noten hochladen, Konto, Rangliste, geschützte Lieder.

### Quellen für Stücke
Nur gemeinfreie Lieder und Stücke, eigene Sätze; Quelle je Stück nennen.

### Verfahren
Der Plan begann in `lernapps/apps` und liegt seit 2026-12-28 hier. Ab dem Bauen gilt zusätzlich der Plan von `@lernapps/tooling`.

## Ideation
### Tasks
*Abgeschlossen am 2026-12-28.*

### Completed
- [x] Created development plan file
- [x] Zielgruppe, Eingabe, Lernziel und Ort erfragt
- [x] Katalog, Lernlandkarte, Plattformregeln und Archetypen geprüft
- [x] Namen des Repos festgelegt: `mrsimpson/Piano`
- [x] `pianobuddy` geprüft: ersetzen, Idee als Modus behalten (V-6)
- [x] Recherche der Methoden, Belege und Apps: `docs/klavierdidaktik.md`, tragende Belege nachgeprüft
- [x] Repertoire bestätigt, Name festgelegt (KD-10)
- [x] Lernweg als Stückfolge geschnitten, Ansichten beschrieben (KD-8, KD-9)
- [x] Zentrum entschieden (KD-6, KD-7)
- [x] Ein Lied Schritt für Schritt entworfen
- [x] Erfahrung mit `pianobuddy` erfragt
- [x] Lernweg, Umfang und Grenzen entworfen

## Architecture
### Entrance Criteria
- [x] Ziel, Zielgruppe, Lernweg und Umfang der ersten Version sind von der Person, die den Auftrag gab, bestätigt
- [x] Einordnung in Plattform-Design und Lernlandkarte ist beschrieben
- [x] Entschieden ist, was im Zentrum steht (KD-6)
- [x] Offene Fragen der Ideation sind entschieden

### Tasks
*Abgeschlossen am 2026-12-28. Der Mikrofon-Versuch am echten Klavier ist Schritt M1 in „Code“.*

### Completed
- [x] Laufzeit geprüft: geeignet; lädt den Kern ohne Plugins der App, `tick` zählt nur Aufrufe, `fetch` ist verboten
- [x] Architektur in arc42 beschrieben, `arc42 validate` ohne Fehler
- [x] Ablage entworfen und an Ode und Kanon erprobt, bestätigt
- [x] Mikrofon-Versuch mit Klavieraufnahmen

## Plan
### Entrance Criteria
- [x] Eingabe, Taktmessung und Lernstand sind entworfen, mit Begründung der Entscheidungen
- [x] Ein Versuch zeigt, was das Mikrofon beim beidhändigen Spiel leistet (mit Aufnahmen; echtes Klavier steht aus)
- [x] Repo `mrsimpson/Piano` existiert

### Tasks
- [ ] Umfang der ersten Version bestätigen lassen: Etappen 1 und 2, fünf Sätze
- [ ] Plan bestätigen lassen

### Vorgehen
- Jeder Meilenstein endet mit etwas, das man ausprobieren kann. Nach M1 und M2 wird neu entschieden.
- Kern, Import und Mikrofon entstehen testgetrieben. Bekannte Aufnahmen sind die Testfälle des Mikrofons.
- `lernapps create` verlangt einen leeren Ordner und einen eigenen Plan. Die App entsteht daher daneben und zieht dann ins Repo um;
  `docs/arc42` geht in die App-Abschnitte der Vorlage über.
- Zum Ausprobieren auf Geräten braucht es HTTPS, sonst gibt es kein Mikrofon. GitHub Actions veröffentlicht auf den festen Branch
  `gh-pages`; jeder Pull Request bekommt dort eine Vorschau. Die Workflows bringt `lernapps create` mit. In den Einstellungen steht
  Pages auf „Deploy from a branch“, `gh-pages`, `/ (root)`. Das kann nur die Person einstellen, der das Repo gehört.
- Aufnahmen kommen nicht ins öffentliche Repo, außer die aufnehmende Person will es ausdrücklich.

### Completed
- [x] Meilensteine geschnitten, Mikrofon zuerst; Kriterien der Versuche in `docs/microphone-trial.md`

## Code
### Entrance Criteria
- [x] Aufgaben sind in lauffähige Schritte geschnitten; der kritische Pfad kommt zuerst, dann ein Stück durch alle Schichten
- [ ] Lieder und Quellen (gemeinfrei) der ersten Version stehen fest
- [ ] Plan ist bestätigt

### Tasks
**Stand 2026-12-28:** Die App ist mit `lernapps create` angelegt; ihr Plan ist `.vibe/plans/01-piano.md`. Alle Prüfungen der Plattform
bestehen. Zwei Prüfungen mit frischem Blick (lernende Person, Klavierlehrkraft) sind eingearbeitet. Der erste Lauf am echten Klavier (Handy) erkannte
26 von 28 Aufgaben; danach kam die Prüfung des Grundtons dazu (`docs/microphone-trial.md`).

**M1 Akustik-Test in der App** Ergebnis: Die App zeigt Tasten und Akkorde, man spielt sie am Klavier, sie sagt, was sie gehört hat
Ablauf und Kriterien: `docs/microphone-trial.md`, Trial 2.
- [x] App mit `lernapps create` anlegen (Archetyp `interactive`), Prüfungen in GitHub Actions, Architektur umziehen
- [x] Schnittstelle `Hear Played Notes` für das Üben (der Akustik-Test hat vorerst seine eigene, `Ear`)
- [x] Adapter `Microphone` mit dem Vorher-Nachher-Spektrum; getestet mit gemischten Klaviertönen
- [x] Seite „Akustik-Test“: Klaviatur mit markierten Tasten, sechs Teile, „Verspielt, noch mal“, Ergebnis, Aufnahme auf Wunsch speichern
- [x] Ganzer Ablauf im Browser geprüft, mit einer Klangdatei anstelle des Mikrofons; 360 px und Tablet
- [x] Pull Request mit Vorschau öffnen
- [x] Vorschau erreichbar; Pages auf `gh-pages` stellen (nur die Person, der das Repo gehört)
- [x] Test am echten Klavier auf dem Handy
- [ ] Test am echten Klavier auf Tablet und Laptop (nur ein Mensch kann das)
- [ ] Verfahren an den gespeicherten Dateien vergleichen und das beste einbauen
- [ ] **Entscheidung 1:** Kriterien erfüllt? Sonst Ausweichweg wählen

**M2 Die Ode mit Mikrofon, Spielweise „Warten“** Ergebnis: Man spielt die Ode am Klavier, beide Hände
- [x] Mockups der eigentlichen App: Ansicht wählen, Weg, Stück, Hand hinlegen, Zusammensetzen (bedienbar, mit Noten und mit Balken), Im Takt, Selbsttest, beide Hände auf dem Tablet
- [x] Rückmeldung zu den Mockups einholen, bevor der Bau beginnt (KD-11)
- [x] `Score`: Modell mit Noten finden und bauen, Zeiten als Brüche (umgesetzt als ganze Ticks, 48 je Viertel)
- [x] `Score Import` mit ABC-Leser und Prüfungen; veraltete Sätze lassen GitHub Actions scheitern
- [x] `Repertoire`: `ode-1` mit Lektion, Können und Weg
- [x] `Practice`: „Warten“, je Hand und beidhändig, mit Durchspielen der Plattform geprüft
- [x] `Bar View` und `Staff View` mit einzeln schaltbaren Hilfen; Noten bei 360 px prüfen
- [x] `Progress Store` mit datierten Beobachtungen; `Review` mit den Regeln an einer Stelle
- [x] Lernstand als Datei sichern und laden, mit Zusammenführen
- [x] Architekturtest: Modell und Importe stimmen in beide Richtungen überein; Linter verbietet `require` und dynamische Importe
- [x] Noten der gewählten Takte schon vor dem Spielen zeigen, Ansicht dort umschaltbar (Rückmeldung vom 2026-12-28)
- [x] Taktauswahl als eine Zeile: zurück, Liste, weiter (Rückmeldung vom 2026-12-28)
- [x] Startknöpfe fest am unteren Rand der Auswahl (Rückmeldung vom 2026-12-29)
- [x] Quelle hinter (i) am Titel; Mikrofon-Hinweis und Fußzeile nur auf der Startseite der App (Rückmeldung vom 2026-12-29)
- [x] Klavier oder Bildschirm in den Einstellungen wählen, nur noch ein Startknopf (Rückmeldung vom 2026-12-29)
- [x] Nach einer Runde von allein weiter: ohne Hänger zur nächsten Stelle, sonst noch einmal; schwerster Takt nur als Nebenweg (Rückmeldung vom 2026-12-29)
- [x] Beidhändig zuverlässiger hören: spätere zweite Hand, leiser Bass, kein Hängenbleiben an einem überhörten Ton (Rückmeldung vom 2026-12-29; Messung in `docs/microphone-trial.md`)
- [x] Gespieltes auf Wunsch aufnehmen und als Datei speichern (Rückmeldung vom 2026-12-29)
- [x] Beidhändiges Hören am echten Klavier bestätigt (Rückmeldung vom 2026-12-29)
- [x] Ruhiger üben: keine Fingertexte, Ergebnis als Toast mit Restzeit, nichts springt (Rückmeldung vom 2026-12-29)
- [x] Notenzeilen rutschen mit, die aktuelle ist immer ganz zu sehen; am Klavier schrumpfen die Tasten bis 24 px und behalten ihre Tonnamen (Rückmeldung vom 2026-12-29)
- [ ] Sichern und Laden am iPhone in Safari und vom Home-Bildschirm prüfen
- [x] `Practice Room` und `App` fügen alles zusammen
- [ ] Mit je einem Kind und einem Erwachsenen ausprobieren (nur ein Mensch kann das); **Entscheidung 2:** was sich ändern muss

**M3 Ohne Klavier spielen, mit Klang** Ergebnis: Die Ode geht auch auf dem Tablet und am E-Piano
- [ ] `Sound` mit `Computed Piano`: anhören, Begleitung der anderen Hand
- [ ] `Screen Keys` und `MIDI Keyboard`; `Instruments` nennt, was auf dem Gerät geht
- [ ] Prüfen, ob der eigene Klang das Mikrofon stört; sonst Kopfhörer oder Stille beim Zuhören

**M4 Alle acht Schritte und „Im Takt“** Ergebnis: Die Ode ist eine vollständige Lektion
- [ ] Metronom, musikalische Zeit, Verzögerung durch Mittippen messen
- [ ] Streuung der Zeitstempel mit Mikrofon messen; „Im Takt“ mit Mikrofon nur bei höchstens 50 ms
- [ ] „Im Takt“ urteilen, auch bei angehaltener Oberfläche (`qs-load`)
- [ ] Schritte aus `steps.yaml`: hören, Hand hinlegen, Echo, zusammensetzen, im Takt, linke Hand, Noten, verändern

**M5 Der Weg** Ergebnis: Man lernt mehrere Stücke und schaltet eine Etappe frei
- [ ] `Learning Path`, Selbsttest-Seite, Vorschlag für das nächste Stück
- [x] Weg mit sechs Etappen und 20 Stücken: 14 aus dem Repertoire, 6 eigene
- [x] Je Stück Hand und Takte merken (`last`); der Weg zeigt das letzte Stück zuerst
- [x] Import: Kreuze und Auflösungszeichen, Reihenfolge aus `src/app.yaml`, Tonraum A2 bis C6
- [ ] Linke Hand und Fingersätze am Klavier prüfen (nur ein Mensch kann das); Melodien sind mit freien Notendaten abgeglichen
- [ ] Hören in „Kanon, ausgebaut“ und „Stadtlichter“ verbessern: simuliert fehlen dort rund 5 % der Töne

**M5b Frei spielen** Ergebnis: Lieder ohne Lektion spielen, auch eigene
- [x] Mockups; entschieden: Umschalter „Lernen | Frei spielen“, die App öffnet den zuletzt benutzten Bereich (2026-12-29)
- [x] Lieder aus dem Pianobuddy übernehmen, nicht neu setzen; sie gelten als gemeinfrei (2026-12-29)
- [x] MusicXML lesen, auch gepackt; b-Vorzeichen, Triolen und Haltebögen zeichnen; eigene Lieder laden, umbenennen, löschen
- [x] Eigene Lieder liegen knapp gepackt beim Lernstand und wandern in dessen Datei mit
- [x] Ganzes Lied spielen: Noten folgen, Vorspielen mit Tempo, Hände einzeln, kein Urteil
- [x] Wenig Text: nichts beschreiben, was man sieht; je Stück nur ein Satz „In diesem Stück lernst du …“ (2026-12-29)
- [ ] Am echten Klavier und mit eigenen MusicXML-Dateien ausprobieren (nur ein Mensch kann das)

**M6 Erste Version** Ergebnis: veröffentlicht
- [ ] WCAG 2.1 AA, 360 px, Tablet, Desktop; Texte nach Plattformregeln; `limits` ehrlich
- [x] Umzug nach `mrsimpson/pianobuddy` (2026-12-29); die App läuft unter `mrsimpson.github.io/pianobuddy`
- [x] Speichername `pianobuddy` statt `piano`, ohne Migration: Bisher nutzt nur eine Person die App (Entscheidung vom 2026-12-29)
- [x] Prinzipien in den Skill `app-content` und nach `docs/arc42` übertragen, nicht in `AGENTS.md` (Entscheidung vom 2026-12-29)
- [x] Pages in `pianobuddy` auf `gh-pages` stellen, eigene Domain klären (nur die Person, der das Repo gehört)
- [x] Renovate: Einstellungen von `lernapps/tooling` statt der alten (Zustimmung vom 2026-12-29)
- [ ] `mrsimpson/piano` archivieren (nur die Person, der das Repo gehört); eine Weiterleitung braucht es nicht
- [ ] Eintrag im Katalog (erst nach ausdrücklicher Zustimmung)

Etappen 3 bis 6 kamen auf Wunsch schon in M5 dazu.

### Completed
*None yet*

## Finalize
### Entrance Criteria
- [ ] `lernapps check` und alle Tests laufen ohne Fehler
- [ ] Jeder Bildschirm ist bei 360 px, auf dem Tablet und am Desktop geprüft
- [ ] MIDI und Mikrofon sind an echten Instrumenten geprüft; das kann nur ein Mensch

### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
