# Myna-Vermittler (Cloudflare Worker) – Myna spricht live

Der Worker hält alle Schlüssel. Die App bekommt nie einen Schlüssel, nur ein kurzes Ticket (1 Minute gültig).
Anbieter per Variable `ANBIETER`:

| Wert | Wofür | Wie |
|---|---|---|
| `azure` (Standard) | **Store-Version** | Azure OpenAI `gpt-realtime-mini`, Region Schweden (EU). Der Worker leitet die Verbindung weiter (Relay): Schlüssel und Sitzung (Kinder-Systemtext, Werkzeuge) bleiben im Worker, Änderungsversuche der App werden verworfen, der Worker zählt Minuten/Tokens selbst und legt beim Tageslimit auf. |
| `openai` | Reserve | OpenAI Realtime direkt mit Einmal-Schlüssel. Nur mit genehmigter Zero Data Retention einsetzen. |
| `gemini-test` | nur Test zuhause (Web) | Zusätzlich `GEMINI_TEST` = `1`. Die App bekommt **nie** Gemini (Worker gibt ihr Azure, die App lehnt Gemini ab, Store-Builds enthalten keinen Gemini-Code). |

## Einrichten (Azure, ca. 20 Minuten)
1. **Azure AI Foundry** → Projekt `mynalingua-live` (swedencentral) → Modell `gpt-realtime-mini` bereitstellen (Deployment-Name merken).
2. Im Deployment: **Inhaltsfilter** (Guardrails) neu anlegen: alle Kategorien (Hass, Sexuell, Gewalt, Selbstverletzung) für Eingabe **und** Ausgabe auf **«Niedrig»** (= am strengsten), Prompt-Shields an → dem Deployment zuweisen.
3. **Azure AI Content Safety**-Ressource (ebenfalls swedencentral) anlegen → Endpunkt + Schlüssel (für die Prüfung vor jeder Wiedergabe).
4. Cloudflare → Workers & Pages → Worker `myna` → Code aus `worker.js` einfügen → Bereitstellen.
5. Cloudflare → Workers KV → Namespace `myna-verbrauch` anlegen → im Worker unter Bindungen als **`VERBRAUCH`** verbinden.
6. Worker → Einstellungen → Variablen und Geheimnisse:
   - Geheimnis `AZURE_API_KEY` (Schlüssel der Foundry-Ressource)
   - Geheimnis `CONTENT_SAFETY_KEY`
   - Geheimnis `TICKET_GEHEIMNIS` (lange Zufallszeichenfolge, z. B. aus dem Passwort-Manager)
   - Text `AZURE_ENDPOINT` (z. B. `https://<ressource>.openai.azure.com`), `AZURE_DEPLOYMENT` (Deployment-Name), `CONTENT_SAFETY_ENDPOINT`
   - optional `STATS_SCHLUESSEL` (eigenes Passwort für die Kosten-Übersicht), `MAX_MIN_TAG` (Obergrenze, Standard 60)
7. Worker-Adresse in `config/myna-ki.json` → `vermittler` eintragen (oder mir schicken).
8. Cloudflare-Plan: Für das Relay (lange WebSocket-Verbindungen) **Workers Paid** (USD 5/Monat) empfohlen.

## Kosten ansehen
`https://<worker>/verbrauch?s=<STATS_SCHLUESSEL>` → pro Tag: Kinder, Minuten, USD-Schätzung, pro anonymer Kind-Kennung (keine Inhalte). `&tag=2026-12` für einen Monat.

## Sparen
- Ton geht nur, wenn das Kind spricht (Erkennung im Gerät). Stille wird nicht gesendet.
- Antworten 1–2 Sätze (Systemtext + `MAX_TOKENS` 300).
- Auflegen nach 25 s Stille, max. 8 Minuten pro Gespräch, Tageslimit pro Kind (Eltern-Schalter, Standard 30 Min.).
