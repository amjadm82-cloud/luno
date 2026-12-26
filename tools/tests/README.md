# Tests (Playwright, Chromium ohne Bildschirm)
Vorbereitung: `npm i playwright peerjs peer three@0.128` im Test-Ordner, Web-Server auf Port 8805 (`python3 -m http.server 8805` im Repo), PeerServer `node peer-srv.js` (Port 9000).

| Datei | Prüft |
|---|---|
| final.js (`node run.js final.js mp tab`) | Block-Welt komplett, 2 Spieler: Runden, Mikrofon, Bonus, Autos, Laden, Schlaf, Sätze, Nacht, Einkaufspause |
| sC.js | Autohaus, neue Autos, Mond-Markt (Gesundes gibt Stern), Auto mieten und Rückgabe |
| sF.js | Englisch: alle Spiele ohne deutsche Reste |
| sG.js | Store-App: Elternsperre, Elternbereich, Kinderprofile, Sperre der Bezahl-Spiele, Kaufseite |
| sH.js | Familienraum: 2 Geräte verbinden sich, fremde Familie nicht |
| sI.js | App-Brücke: Spracherkennung/Sprachausgabe des Geräts, Tippen statt Sprechen |
| sJ.js (+ mockfb_srv.js) | Elternkonto: anlegen, 2 Kinder, Synchronisierung, Familien-Code, falscher Code, Kauf, Konto löschen, Links |
| sK2.js | App offline (app/www), Mikrofon verweigert → Hilfe → Tippen statt Sprechen |
| sP3.js | Faire Punkte: kein «Ich hab es gesagt», ohne Mikrofon Prüf-Aufgabe (Bild/Buchstabe/Reihenfolge), Taler nur bei richtiger Lösung |
| store_shots.js + compose.js | Store-Screenshots |
| sFig.js | «Meine Figur»: Startbild, Dialog, Figur wechseln, Frisur, Extra mit Talern kaufen |
| sGame.js | Block-Welt mit neuer Figur (stehen, laufen, von vorn) – Bilder in /tmp/fg |
| fig2.js (`node run.js fig2.js mp tab`) | Mehrspieler: jedes Kind sieht die Figur des anderen |
| sSuch.js | Suchwort: ganzes Wort sichtbar, Laut hervorgehoben, Wiederholung nach 8 s höchstens 3-mal, «Nochmal hören» |
| sSuch2.js | Laut-Gruppen (Sch) als ein Laut, am Schluss «Sag das ganze Wort» |
| sNacht.js | Teil A: Fangen statt Schlagen, Stolpern (1 Stern, sofort weiter), Snack-Pause ohne Verlust, Sternen-Nacht mit Buchstaben-Dieben, Fangen gibt Buchstaben zurück |
| sRace.js | Autorennen: Schild «Rennen», Auto wählen, Countdown, Lenken, Buchstaben-Tor, Turbo nur nach Prüfung, Ziel, Podest, Taler, zurück an dieselbe Stelle |
| race2.js (`node run.js race2.js mp tab`) | Rennen zu zweit im Familienraum: Einladung, Mitfahren, jeder sieht das andere Auto |
| sTracks.js [strecken] | Alle 5 Strecken (Mond-Stadt, Wüste, Schnee-Berge, Küste, Nacht-Stadt) und neue Autos starten ohne Fehler |
| sLauf.js | Myna-Lauf 3D: Start, Spurwechsel, Buchstaben-Tor, Jetpack, Ende mit Taler |
| sAbo.js (+ mockfb_srv.js) | Abo: EIN Abo «MynaLingua Familie» (Monat/Jahr), 3. Profil und 3. Gerät gesperrt mit Hinweis, gleichzeitige Geräte, Geräteliste, kein «Plus»/«Max» |
| sLaender.js | Teil C: Länder-Spiel im Flugmodus (nur localhost), 8 Stufen, Flaggen, eigene Karte, Freischalten; keine KI-Spiele, keine Schlüssel-Felder mehr |
| sMulti.js (`node run.js sMulti.js mp tab`) | Teil B: 4 Spieler in der Block-Welt (jeder sieht 3 Figuren), Rennen zu viert (echte Autos statt Computer-Gegner) |
| sVoll.js (`MAXP=3 node run.js sVoll.js mp tab`) | Teil B: Raum voll → weiterer Spieler wird freundlich abgewiesen |
| sFreunde.js (+ mockfb_srv.js) | Teil B: Freundes-Familien – Code 24 h/einmalig, erst nach Bestätigung sichtbar, fremder Code abgewiesen, Einladung, Entfernen wirkt sofort (neuer Raum) |
| sWunsch.js | Teil D: Wunsch-Stern – Wort richtig gesprochen → Wunsch, «Helm» sagen → Ja → Helm gratis (Taler gleich), «UFO» beim kleinen Wunsch → Hinweis, «alles» → eine Sache, Später/Meine Wünsche, Paket → grosser Wunsch, ohne Mikrofon 3 Karten, Eltern-Schalter |
| sStuck.js | Teil 0 (Release): jeder Boost/Wunsch/Laden-Gewinn/Essen 10×, kombiniert, Wunsch-Dialog, Auto/UFO, Hintergrund – danach immer springen, landen, laufen (59 Durchläufe) |
| sSkateReal.js (`DEV=ipad node run.js sSkateReal.js x ipad`, auch `phone`) | Skate-Strasse + Skateshop realistisch (Adam 18.12.): Bilder Strasse Tag/Abend, Ollie, Skateshop (Wand, Kasse, Karte) in /tmp/nachher, Zeichenaufrufe, Kaufen im Skateshop, Board-Teile (Rollen drehen, Kicktails), Rückkehr in die Welt |
| sMynaLive.js (`node run.js sMynaLive.js`) | Myna spricht frei (22.12.): Schalter aus/offline → feste Sätze ohne Ticket; Ticket + Live-Verbindung (nachgebildet), «Was willst du?», Mikrofon 16 kHz, Antwort mit Ton, Ort per Werkzeug, Wortfilter vor der Wiedergabe, Sprache nur mit Eltern-Schalter (neues Ticket mit Lernsprache), Spiel starten, Infinite World hinter Elternsperre, Eltern-Schalter, «Myna» rufen |
| sMynaKosten.js (`node run.js sMynaKosten.js`) | Nachtrag 3: Stille wird nicht gesendet, kurze Frage = ca. 2 s Ton + Ende-Signal, Verbrauch (Minuten/Tokens, ohne Inhalte), Tageslimit 30 Min. (nur Verbindungszeit), Eltern-Schalter 0/45 Min., Limit-Satz, danach feste Sätze, Limit vom Vermittler |
| sMynaAzure.js (`node run.js sMynaAzure.js`) | Nachtrag 4/5: Azure-Relay, Begrüssung, VAD + commit/response.create, Ton erst nach Inhaltsprüfung (Kind + Myna), gesperrte Antwort nie abgespielt, Kind-Risiko → «Hol Mama/Papa», Begleiter-Sätze gesperrt, Worker-Limit, Store-App lehnt Gemini ab |
| worker-test.mjs (`node tools/tests/worker-test.mjs`) | Vermittler ohne Netz: Azure-Ticket (kein Schlüssel in der Antwort), App bekommt nie Gemini, OpenAI-Reserve mit Safety-Identifier, Content Safety streng, Verbrauch/Limit/Übersicht, Relay: Sitzung nur vom Worker, session.update/Anweisungen der App verworfen, Tokens verbucht |
| sAboPlattform.js (`node mockfb_srv.js &` dann `node sAboPlattform.js`) | Abo iOS + Android (22.12.): Android-IDs «abo:basisabo», Preise Monat/Jahr, Kauf Jahr, «Aktiv · Jährlich/Monatlich», Wechsel, Wiederherstellen, Premium nur über Entitlement «premium» |
| spieltest.js (seit 1.0.4 erweitert) | zusätzlich je Gerät: neue Figur + Hund mit Skelett aktiv, gesuchter Buchstabe im Bild, falscher Buchstabe kostet nichts und bleibt da, Tagesziel-Anzeige, Musik läuft; Überlappung mit der Turbo-Anzeige; Startbildschirm (Sprechblase vollständig lesbar, Figur passt in den Platz, «Meine Figur»/Album/Mikrofon antippbar); Knopf nach dem Aussteigen aus dem Auto heisst «Fangen» |
| figur/galerie.html (`http://127.0.0.1:8805/tools/tests/figur/galerie.html?modus=posen` · `alle` · `nah` · `extras` · `hund` · `hundnah`; `&neu=1` = Figur mit Skelett) | Sicht-Prüfung der Figuren (alle 12, Posen: stehen, laufen, jubeln, sitzen, winken, tanzen, stolpern, greifen, blinzeln), Extras (Helm, Krone, Brille, Umhang) und des Hundes (laufen, sitzen, freuen); `window.__schritt(n,dt)` rechnet n Bilder weiter. `modus=alt` zeigt die bisherige Figur zum Vergleich (`&alt=1` an jedem Modus ebenso) |
| sMikro.js (`node sMikro.js`, seit 1.0.5 auch im Release-Tor) | Mikrofon – «Knopf geht nach 1 Sekunde wieder aus» (Adam). 33 Prüfungen mit nachgebildeter Spracherkennung: **A Browser** (wie Chrome, nur eine Sitzung: Abriss am Anfang → stiller zweiter Versuch, «Myna» rufen im Hintergrund nimmt dem Knopf das Mikrofon nicht mehr weg, gesperrt → Eltern-Hilfe, kein Internet → Meldung, nochmal antippen = fertig, Ruhe fürs Mikrofon, Myna redet nicht dazwischen und spricht danach die Antwort); **B App** (Plugin-Verhalten von @capgo/capacitor-speech-recognition: «already running» nach Stopp, «nicht auf dem Gerät» → normale Erkennung, früher Abriss, keine Erlaubnis, Dienst aus, keine Ereignisse); **C freies Gespräch** (Mikrofon gesperrt/belegt, Verbindung/Ticket klappt nicht, Limit, nochmal antippen = beenden). `BASIS=http://127.0.0.1:8811 node sMikro.js` prüft einen anderen Stand (1.0.4: 20 von 23 Prüfungen schlagen dort fehl). `NUR=A` / `B` / `C` für einen Teil. Ersetzt kein echtes Gerät (Ton-Sitzung iPad/iPhone, echte Erlaubnis-Dialoge). |
| spieltest.js (seit 1.0.5 erweitert) | zusätzlich je Gerät: **Kamera in jedem Laden** (Mitte und mit der Wand im Rücken: Kamera im Raum, Figur ganz im Bild, 12–48 % der Bildhöhe, nicht senkrecht von oben), **keine unsichtbaren Hindernisse rund ums Zuhause** (feste Zellen der Gegenden lagen früher am Welt-Ursprung), runde Figur aus 1.0.3 aktiv, Mikrofon-Wächter geladen. |

Hinweise 1.0.5:
- `figur/galerie.html`: Standard ist wieder die runde Figur aus 1.0.3; `&neu=1` zeigt zum Vergleich die Figur mit Skelett (1.0.4), `&ruhig=1` lässt alle still stehen (Bildvergleich). Die Figur ist Bildpunkt für Bildpunkt gleich wie in 1.0.3 (5 Ansichten verglichen).
- Knöpfe «Sprechen» und «Myna» lösen beim Antippen aus (`pointerdown`), in Safari auf iPad/iPhone (Web) beim Loslassen (`click`). Tests mit iPad-/iPhone-Kennung müssen dort klicken statt `pointerdown` zu schicken (oder `window.__tippSofort=true` setzen, bevor die Block-Welt startet).
- Die alten Einzeltests `sI.js`, `sK2.js`, `sP3.js`, `sWunsch.js` laufen schon seit vor 1.0.4 nicht mehr durch (gleiches Ergebnis auf dem Stand 1.0.4).
- Kamera in Räumen (index.html, «Raum-Kamera (1.0.5) – Federarm»): Messwerte über `__rg.dbg.kam` (`raumKamera`, `wandFrei`, `raumArm`, `raumHindernisse`, `durch`); `__rg.camOff` ist der seitliche Schwenk der Kamera (die Blickrichtung `__rg.yaw` ändert die Kamera nie). Was zwischen Kamera und Figur steht oder näher als 1,3 m an der Linse ist, wird durchsichtig (`userData.dz`); Wände, Boden und Decke der Räume tragen `userData.huelle`, Verkäufer-Figuren `userData.figur`.
- Tür-Blende (`js/welt2.js` → `fade`): der Kamera-Wechsel passiert erst, wenn die Blende wirklich dunkel ist – Tests, die nach `Welt2.enter()`/`leave()` feste Zeiten warten, brauchen auf langsamen Rechnern etwa 0,5 s mehr als früher.
- Gegenden (`js/gegenden.js`): die festen Zellen liegen jetzt am Ort der Gegend (vorher alle am Welt-Ursprung: unsichtbarer Berg rund ums Zuhause, Start-Platz verschoben, Haus-Bauplan nicht baubar). Der Start-Platz der Figur ist deshalb wieder (0, 11) statt (3, 23).

Hinweise 1.0.4:
- `sStuck.js`: Buchstaben sind im Test nicht einsammelbar (sonst wird beim Test-Laufen ein Wort fertig, weil der gesuchte Buchstabe jetzt vor dem Kind erscheint).
- `sNacht.js`: «falscher Buchstabe = 1 Stern weg» gilt nur noch mit `config/spiel.json → spass.an=false`; Standard ist: der Buchstabe hüpft weg, nichts geht verloren.
- `sRace.js` startet noch über die alte Spieler-Auswahl (`[data-c="solo"]`) und läuft so nicht mehr durch – Rennen wurde für 1.0.4 von Hand geprüft (Start über `__rg.startRace()`).

