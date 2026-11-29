# Stimmproben (Teil A1)

Hier landen die Hörproben für die Stimmenwahl: `Stimme-A-de.mp3`, `Stimme-B-de.mp3`, `Stimme-C-de.mp3` (und `-en`).
Jede Probe: dieselben 10 Wörter, 3 Myna-Sätze, 4 Laute – warm, fröhlich, langsam, deutlich.

- **A** = Google Chirp 3 HD · **B** = ElevenLabs · **C** = OpenAI (Zuordnung erst nach dem Anhören in `zuordnung.md` ansehen)

Erzeugen auf dem Mac (Ordner `tools/audio`): `npm install` und dann `npm run stimmproben`.
Die Schlüssel werden verdeckt abgefragt und nur in `~/.mynalingua-keys` auf dem Mac gemerkt – nie im Repository, nie in der App.
Anbieter ohne Schlüssel werden übersprungen.
