# Myna-Vermittler (Cloudflare Worker) – Myna spricht frei mit Google Gemini Live

Damit Myna frei und natürlich antworten kann, ohne dass der Google-Schlüssel in der App oder auf der Webseite steht.
Der Schlüssel liegt nur bei Cloudflare. Die App bekommt pro Gespräch ein Einmal-Ticket (1 Gespräch, höchstens 10 Minuten).
Der Kinderschutz-Text steht in `worker.js` und ist im Ticket fest eingetragen.

## Einrichten (einmal, ca. 10 Minuten)
1. https://dash.cloudflare.com (gleiches Konto wie der Rayan-Vermittler von Infinite World).
2. **Workers & Pages → Erstellen → Worker** → Name `myna` → **Bereitstellen**.
3. **Code bearbeiten** → alles löschen → Inhalt von `worker.js` einfügen → **Bereitstellen**.
4. **Einstellungen → Variablen und Geheimnisse**:
   - Geheimnis `GEMINI_KEY_GRATIS` = Google-KI-Schlüssel (Gratis-Stufe, nur zum Testen zuhause)
   - Geheimnis `GEMINI_KEY_BEZAHLT` = Google-KI-Schlüssel aus einem Google-Projekt **mit Abrechnung** (bezahlte Stufe: Google nutzt die Gespräche nicht zum Trainieren). Pflicht für die Store-Version.
   - Text `STUFE` = `gratis` zum Testen, `bezahlt` für die Store-Version (Standard: `bezahlt`)
   - optional: `MODELL` (Standard `gemini-3.8-live`), `STIMME` (Standard `Aoede`, wie Mynas Stimme), `ERLAUBE_LOKAL` = `1` nur für lokale Tests
5. Adresse des Workers (z. B. `https://myna.<name>.workers.dev`) in `config/myna-ki.json` bei `vermittler` eintragen.

## Sicherheit
- Nur mynalingua.com, die App (capacitor://localhost, https://localhost) und die Test-Seite dürfen Tickets holen.
- Höchstens 40 Tickets pro Stunde und Gerät/Netz.
- Die Store-App benutzt die KI nur, wenn der Vermittler `bezahlt` meldet. Mit `gratis` geht es nur in der Web-Version (Testen zuhause).
- In der App ist das freie KI-Gespräch nur an, wenn die Eltern es im Elternbereich einschalten. Ohne Internet: feste Sätze wie bisher.
