# Sprach-Audiodateien (Google Chirp 3 HD, Stimme «Aoede»)

- Läuft automatisch auf GitHub (Actions → «Audio»), sobald sich Texte oder Code ändern: es werden nur **fehlende** Dateien erzeugt und ins Repository übernommen.
- Manuell: GitHub → Actions → «Audio» → Run workflow → `audio` (oder `stimmproben` für neue Hörproben).
- Schlüssel: nur als GitHub-Secret `GOOGLE_TTS_KEY` (Google-Projekt «Luno», Schlüssel «Luno Stimme», nur Text-to-Speech, auf amjadm82-cloud.github.io beschränkt). Nie in der App, nie im Code.
- Lokal (optional): `npm install` und `npm run audio` in diesem Ordner; der Schlüssel wird verdeckt abgefragt und nur in `~/.mynalingua-keys` gemerkt.
- Was fehlt, zeigt `npm run audio:pruefen`. Im Spiel meldet die Konsole «[Myna-Stimme] fehlt …», falls doch einmal die Gerätestimme einspringt (`window.MYNA_TTS_MISSING`).
- Laute prüfen: `store/laute-pruefen.md`, `store/laute-alle-de.mp3`, `store/laute-alle-en.mp3`.
