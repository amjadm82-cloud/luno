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
