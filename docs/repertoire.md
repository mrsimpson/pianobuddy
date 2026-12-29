# Repertoire: vom ersten Ton zum flüssigen Spiel

Entwurf vom 28. Dezember 2026. Der Lehrplan steckt in den Stücken. Es gibt keinen Kurs daneben.

## Regeln
- Jedes Stück bringt höchstens eine große neue Sache.
- Auf jeder Etappe stehen mehrere Stücke zur Wahl. Zwei reichen, um weiterzugehen; niemand muss alle spielen.
- Die nächste Etappe öffnet man selbst: Eine Seite listet, was bisher dran kam, und man bestätigt „Ja, kann ich alles“ (`content-format.md`).
- Kinder und Erwachsene gehen denselben Weg, aber mit eigenen Stücken. Kein Stück ist einem Alter vorbehalten.
- Stücke kommen wieder, schwerer gesetzt: Der Kanon steht in Etappe 2 und in Etappe 6.
- Nur gemeinfreie Werke. Die Sätze im Kurs sind eigene; die Lieder zum freien Spielen stammen aus `mrsimpson/pianobuddy`.

## Die Etappen
Alle 20 Stücke stehen in der App. „Eigen“ heißt: für diesen Übungsschritt komponiert.

| Etappe | Stück | Neu |
|---|---|---|
| 1 Fünf Töne | „Ode an die Freude“, Hauptteil (Beethoven) | fünf Töne unter fünf Fingern |
| | „Hänschen klein“ (Volksweise) | kurze und lange Töne |
| | „Frage und Antwort“ (eigen) | die Hände wechseln sich ab |
| 2 Die Hand wird weiter | „Alle meine Entchen“ (Volksweise) | sechster Ton, der Daumen rückt |
| | „Morgen kommt der Weihnachtsmann“ (Volksweise) | Sprung vom C zum G |
| | „Regen am Fenster“ (eigen) | neue Lage, Moll |
| | Kanon, Kern (Pachelbel) | links springt die Hand |
| 3 Neue Rhythmen | „Ode an die Freude“, ganz | Punktierung, Achtel |
| | Largo „Aus der Neuen Welt“ (Dvořák) | ruhiger Atem, größerer Umfang |
| | „Greensleeves“ (überliefert) | Dreiertakt, Auftakt, erste schwarze Tasten |
| | „Kleiner Walzer“ (eigen) | links Ton und Zweiklang |
| 4 Die Hände werden selbstständig | „Bruder Jakob“ (Volksweise) | Kanon zwischen den Händen |
| | Menuett G-Dur (Petzold), erster Teil | zwei eigene Stimmen, Vorzeichen |
| | „Boogie um vier“ (eigen) | links laufende Viertel, Blues-Schema |
| 5 Die Hand wandert | „Für Elise“, Anfang (Beethoven) | Hände lösen sich ab |
| | „Echo im Tal“ (eigen) | Sprung um eine Oktave |
| 6 Flüssig spielen | Kanon, ausgebaut (Pachelbel) | gebrochene Akkorde, schnelle Läufe |
| | Präludium C-Dur (Bach), gekürzt | gleichmäßiger Fluss |
| | Gymnopédie Nr. 1 (Satie), erster Abschnitt | Bass und Akkord, viel Ruhe |
| | „Stadtlichter“ (eigen) | vier Akkorde, Töne zwischen den Schlägen |

- Tonraum A2 bis C6, denn nur den hört das Mikrofon. Deshalb liegen manche Bässe eine Oktave höher als im Original.
- Tonart meist C-Dur oder a-Moll. Der ABC-Import kennt Kreuze und B-Vorzeichen, aber noch keine Triolen und Haltebögen.
- Melodien abgeglichen am 29. Dezember 2026 mit freien Notendaten: Mutopia (Largo, Greensleeves, Menuett, Für Elise, Kanon, Gymnopédie),
  Wikipedia (Weihnachtsmann, Bruder Jakob), Essener Volksliedsammlung (Entchen) und dem Korpus von `music21` (Präludium).
- Die linke Hand und die Fingersätze sind eigene. Niemand hat sie bisher am Klavier geprüft.

Alle genannten Komponisten starben vor mehr als 70 Jahren. Zu jedem Satz nennen wir trotzdem die Quelle der Melodie.

Neuere Musik ist geschützt. Dafür stehen eigene Stücke mit Boogie- und Popmustern im Repertoire, bekannte Titel nicht. Lernende können eigene Noten als MusicXML laden; sie bleiben auf ihrem Gerät.

## Lieder zum freien Spielen
Neben dem Kurs stehen Lieder, die man ohne Lektion spielt: fünf Kinderlieder und vier Weihnachtslieder, dazu alle Stücke des Kurses.
Hier urteilt die App nicht. Die Dateien liegen in `src/data/songs/`, die Liste in `collections.yaml`. Einige haben nur eine Stimme für rechts.

## Das erste Stück: „Ode an die Freude“
4/4-Takt, C-Dur, rechte Hand auf C bis G. Ein Strich `–` hält den Ton einen Schlag weiter.

| Takte | Rechts | Links, lange Töne |
|---|---|---|
| 1–4 | E E F G · G F E D · C C D E · E D D – | C · G · C · G |
| 5–8 | E E F G · G F E D · C C D E · D C C – | C · G · C · G und C, je zwei Schläge |

- In Takt 4 und 8 steht im Original eine Punktierung: der erste Ton länger, der zweite kürzer. Etappe 1 zeigt sie vereinfacht mit
  gleich langen Tönen. Wer sie nach Gehör richtig spielt, spielt nicht falsch: Die App nimmt beides an.
- Der Mittelteil braucht Achtel und ein tiefes G. Er folgt in Etappe 3.
- Der Ablauf ist der aus `lied-haenschen-klein.md`: hören, Hand hinlegen, Echo, zusammensetzen, im Takt, linke Hand, Noten, verändern.

## Die Ansicht ist frei wählbar
Balken und Farben sind Hilfen, keine Pflicht. Am Anfang fragt die App einmal: „Noten oder Balken?“

| Ansicht | Balken | Farbe | Tonnamen | Gedacht für |
|---|---|---|---|---|
| Bunte Balken | ja | ja | ja | kleine Kinder |
| Balken und Noten | ja | ja, abschaltbar | ja, abschaltbar | Kinder, die Noten lernen |
| Noten mit Namen | nein | nein | ja | Erwachsene, die Noten erst lernen |
| Noten | nein | nein | nein | alle, die Noten kennen |

- Balken, Farbe, Tonnamen und Fingerzahlen lassen sich auch einzeln schalten, jederzeit, mitten im Stück.
- Die App stellt nie von allein um. Sie schlägt höchstens vor, eine Hilfe wegzulassen.
- Wer mit Noten beginnt, überspringt Schritt 7 „In Noten finden“, denn man spielt ja schon danach.
- Die Ansicht hängt nicht am Alter und nicht am Stück: „Hänschen klein“ gibt es als Noten, die Ode als bunte Balken.

## Noch zu prüfen
- Die Stufung beruht auf den Stücken, nicht auf Versuchen mit Lernenden.
- Reichen zwei bis vier Stücke je Etappe? Etappe 5 ist dünn, vor allem für Kinder.
- Eignen sich „Für Elise“ und das Präludium für die Tasten auf dem Bildschirm? Vermutlich nicht mit beiden Händen.
