# Piano Buddy

Eine interaktive App, mit der Anfänger jeden Alters Klavier lernen: kostenlos, ohne Konto, im Browser.

- **Lernen:** 20 Stücke in sechs Etappen, vom ersten Ton bis zum flüssigen Spiel mit beiden Händen
- **Frei spielen:** Kinderlieder, Weihnachtslieder und eigene Noten als MusicXML
- Du spielst auf deinem Klavier, das Mikrofon hört zu. Oder du tippst auf die Tasten am Bildschirm.
- Noten, bunte Balken oder beides
- Klang, Lernstand und eigene Lieder bleiben auf deinem Gerät.

Die App ersetzt den ersten Piano Buddy von 2025. Sein Code steht in der Geschichte dieses Repos bis Commit `c88d9ef`, die
Entwicklung der neuen App bis zum Umzug in [mrsimpson/piano](https://github.com/mrsimpson/piano).

## Mitbauen

- `npm ci`, dann `npm run dev`
- `npx --no -- lernapps check` prüft alles, was auch GitHub Actions prüft.
- Architektur: [gebaut](docs/arc42), [geplant](docs/target-architecture). Inhalte: `.agents/skills/app-content/SKILL.md`.
