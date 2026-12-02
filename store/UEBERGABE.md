# MynaLingua – Übergabe Store-Version

Stand: 02.12.2026 · Repository: amjadm82-cloud/luno · Bundle ID: `com.medisonia.mynalingua` · Anbieter: Medisonia GmbH, Basel

## 1. Was fertig ist

| Bereich | Stand |
|---|---|
| **Stimme in Studio-Qualität (neu)** | Google Chirp 3 HD, Stimme «Aoede» (von euch gewählt, Stimme B), DE und EN. Alle Wörter, Sätze, Laute (per Lautschrift), Buchstabennamen, 195 Länder mit Hauptstädten und alle festen Myna-Sätze liegen als Dateien in der App (`audio/`, ca. 27 MB, gleich laut, ohne Stille am Rand). Das Spiel spielt immer zuerst die Datei; die Gerätestimme nur als Notfall (z. B. für den Vornamen des Kindes), das wird im Log gemeldet. Neue Texte: GitHub → Actions → «Audio» → auftrag «audio» – es wird nur Fehlendes erzeugt. Der Schlüssel liegt nur als GitHub-Secret `GOOGLE_TTS_KEY`. |
| **Bugfix «Figur bleibt stecken» (neu)** | Ursache gefunden: Wunsch-Effekte und Wort-Ringe teilten eine Liste, dadurch stürzte der Spiel-Loop ab und die Figur hing in der Luft. Behoben; zusätzlich: Spiel-Loop fängt jeden Fehler ab, Super-Sprung läuft nach 1 Min. ab, Reset nach Wunsch-Dialog, Laden, Auto/UFO, Hintergrund. Sicherheitsnetz: > 2 s in der Luft oder kann am Boden nicht springen → automatischer Reset. Knopf «🆘 Ich stecke fest». Gilt für alle Spieler. |
| **Ein Abo (neu)** | Nur noch «MynaLingua Familie»: CHF 10/Monat oder CHF 60/Jahr, 7 Tage gratis, 2 Kinderprofile und 2 Geräte gleichzeitig. 3. Profil/Gerät: «Euer Konto gilt für 2 Kinder. Für ein weiteres Kind bitte ein weiteres Konto anlegen und mit eurem Konto verbinden.» Plus/Max überall entfernt (App, Webseite, Texte). Kaufseite: eine Karte, Monat/Jahr umschaltbar. |
| **Neues Logo (neu)** | Aus `logo/mynalingua-icon.svg` / `-logo.svg`: iOS-Symbol 1024 ohne Transparenz + alle Grössen, Android adaptive (Vordergrund/Hintergrund), Splash hell/dunkel, Play-Symbol 512, Feature-Grafik 1024×500 DE/EN, Favicon, Logo oben links im Spiel, Webseite. Myna im Spiel in Logo-Farben. Neu erzeugen: `node tools/logo/make.mjs`, dann `cd app && npx capacitor-assets generate`. |
| **1-Knopf-Release (neu)** | GitHub → Actions → «Release» → Run workflow (Versionsnummer oder leer = +0.0.1). Baut iPhone → TestFlight, Android → Google Play «Interner Test», Webseite (falls geändert), Tag + GitHub-Release, Zusammenfassung. Fehlende Secrets = Test-Build mit Warnung. Anleitung: `store/RELEASE.md`. Firebase-Projekt `mynalingua-eeba3` ist Standard; Zugangsdaten nur aus Secrets. |
| **Store-Bilder (neu)** | Screenshots aus der echten App, DE und EN, für iPhone 6.9″/6.5″, iPad 13″, Android Telefon/7″/10″ (`store/screenshots/`), Kaufseite separat (`store/screens/`). Texte in `store/store-texte.md` (1 Abo, Kids «5 und jünger», Google «Familien» bis 5 und 6–8, Datenschutz Firebase/RevenueCat/PeerJS). |
| **Spiele aufgeräumt (neu)** | Warum-Fragen, Mitmach-Geschichte, freier KI-Chat, Bildersuche und alle Schlüssel-Einstellungen sind aus App und Web gelöscht (gespeicherte Schlüssel werden vom Gerät entfernt). Tier-Rätsel, Farben, Zählen, Reim-Rakete ausgeblendet – Vorschlag ohne KI: `store/spiele-ohne-ki-vorschlag.md`. Länder-Spiel neu: alle 195 Länder mit Flaggen, eigene Offline-Weltkarte, 8 Stufen (Schweiz und Nachbarn → bekannte Länder → Kontinente). Reihenfolge: Block-Welt, Länder, Buchstaben-Spiele. |
| **Mehrspieler bis 6 (neu)** | Bis 6 Spieler pro Raum (`config/spiel.json` → `mehrspieler.maxSpieler`). Spieler 1 ist Gastgeber und verteilt alles. Jeder sieht alle Figuren; Rennen mit bis zu 5 echten Mitspieler-Autos. **Freundes-Familien:** Einladungs-Code im Elternbereich (24 h, einmalig), die andere Familie gibt ihn ein, du bestätigst – erst dann sehen sich die Kinder (nur Vorname/Spitzname + Figur) und können sich einladen oder mitspielen. Verbindung jederzeit entfernen (wirkt sofort, neuer Raum). Kein Chat, keine Texteingabe, keine Lobby. |
| **Wunsch-Stern (neu, Ryans Idee)** | Nach jedem fertigen, richtig gesprochenen Wort: «Du hast einen Wunsch frei!» – Wunsch sagen (z. B. «Ich will den Helm»), Myna fragt nach, Ja → gratis. Erkennung nur gegen feste Liste, nichts wird gespeichert. Ohne Mikrofon 3 Wunsch-Karten. Laden-Sachen bis 250 Taler; nach 10 Wörtern oder neuer Stufe ein grosser Wunsch (auch UFO, Mond-Truck, Haus-Upgrade, Mond-Hase für immer). «Später» und «Meine Wünsche» (max. 10). Eltern-Schalter. Alles in `config/wuensche.json`. |
| **Sanft ab 4** | Kein Schlagen, Kämpfen oder Schiessen mehr. Statt Monster gibt es freundliche Buchstaben-Diebe (Kicher-Geist, Mond-Drachi): Sie schnappen höchstens einen Buchstaben, man holt ihn durch Einholen, Antippen, «Fangen» oder ein richtig gesprochenes Wort zurück. Die Sternen-Nacht ist sanft, die Buchstaben leuchten. Ist der Ess- oder Trinkbalken leer, gibt es eine Snack-Pause ohne Verlust. Mond-Sterne gehen nur beim Stolpern verloren, mit sofortiger zweiter Chance. Lautstärke für Geräusche und Myna-Stimme im Elternbereich. |
| **Figuren (neu)** | Standard ist wieder Luno (stachelige braune Haare, türkises Trikot mit orangem Streifen, Fussball), jetzt in 3D. Es gibt je 6 Jungen- und Mädchenfiguren mit eigenen Gesichtern, sichtbaren Frisuren, sportlichem Körperbau, längeren Armen und Beinen, Händen mit Fingern und Torjubel. In «Meine Figur» wählt das Kind zuerst Junge oder Mädchen, beim ersten Start ebenso. Die Figur ist pro Kind gespeichert und im Mehrspieler sichtbar. |
| **Autorennen (neu)** | 5 Strecken: Mond-Stadt, Wüste, Schnee-Berge, Küste, Nacht-Stadt. Einstieg über das Schild «Rennen» oder im Autohaus. Ablauf: Auto wählen, Countdown, 2 Runden gegen 3 Gegner. Unterwegs gibt es Buchstaben-Tore, Turbo nur bei richtig erkanntem Wort, Taler auf der Strecke, weiches Abprallen ohne Schaden. Am Ende Podest mit Pokal und Taler je Platz (30/20/10/5), danach zurück an dieselbe Stelle. Zu zweit im Familienraum möglich. Neu im Autohaus: Lackierung und Felgen sowie 3 neue Autos. |
| **Myna-Lauf 3D (neu)** | Endlos-Läufer mit der eigenen Figur: Buchstaben-Tore, Taler, Jetpack. Hindernisse lassen nur stolpern. |
| **Sprache** | Deutsch ist immer Standard, auch auf einem englischen Gerät. Knopf DE \| EN, Sprache pro Kinderprofil. |
| **Faire Punkte** | Den Knopf «Ich hab es gesagt» gibt es nicht mehr. Punkte, Taler, Bonuszeit und Boost gibt es nur bei erkannter richtiger Aussprache. Ohne Mikrofon kommt eine Prüf-Aufgabe: richtiges Bild, richtigen Buchstaben oder die richtige Reihenfolge antippen. |
| **Suchwort** | Bild und ganzes Wort stehen immer oben, der gesuchte Laut ist farbig. Myna sagt «Schwester … sch». Wiederholung nach 8 s, höchstens 3-mal. Myna-Knopf «Nochmal hören». Am Schluss das ganze Wort sprechen. |
| **Laute** | «mmm», «sss» statt Buchstabennamen. Laut-Gruppen Sch, Ch, Ei, Au, Eu, Äu, Ie, Pf, Qu, Sp/St (EN: sh, ch, th …). Eltern-Schalter «Buchstabennamen zusätzlich zeigen». |
| **Lernplan** | Stufe 0 Laute, Stufe 1 mit 10 Themen à 10 Wörtern + 10 Sätzen (DE/EN). Ziehen wie Karten. «Sitzt» nach 3× richtig an 2 Tagen. Nächste Stufe ab 80 %. Stufen 2–4 als Vorschlag. |
| **Taler, UFO, Fliegen** | 5 Taler pro Wort, 15 pro Satz, 15 pro fertigem Wort. UFO kostet 600. Alles, was fliegt, hebt wirklich ab. Beträge in `config/spiel.json`. |
| **Gratis / Abo** | Gratis: Block-Welt mit Läden und Autos, 10 Wörter pro Sprache, bis 2 Kinderprofile. Abo «MynaLingua Familie» (siehe oben). Kauf in der App oder auf mynalingua.com/konto.html. Ein Elternkonto gilt für alles. |
| **Familie** | Elternsperre, 2 Kinderprofile pro Konto, Elternkonto (E-Mail/Apple/Google), Familienraum, Freundes-Familien, Konto löschen. |
| **Mundbild** | Vorbereitet, ausgeblendet, bis die Clips erreichbar sind. |
| **Webseite** | `site-upload/` (Preise, Konto, Datenschutz inkl. PeerJS/STUN und Stripe, Bedingungen, Konto löschen, Bilder) – wird beim Release automatisch auf mynalingua.com gestellt (Secret `MYNA_SITE_TOKEN`). |

## 2. Was getestet wurde (Chromium ohne Bildschirm, simuliert)

**Store-Release (02.12.2026):**
- **Steckenbleiben (`sStuck.js`):** 59 Durchläufe ohne Fehler – Super-Sprung 3×, jeder Wunsch, Sprung + Boost, Essen, grosse Wünsche, Laden-Sachen, Wunsch-Dialog, Auto/UFO ein/aus, App im Hintergrund; Knopf «Ich stecke fest» da; nach dem neuen Logo erneut grün.
- **Ein Abo (`sAbo.js`):** eine Karte, Hinweis bei 3. Profil, 3. Gerät abgewiesen, aktueller Plan markiert, Kauf Monat/Jahr, nirgends «Plus»/«Max» (App, Webseite, Texte).
- **Secrets:** mit Test-Werten zusammengeführt; fehlt etwas → Test-Build mit Warnung. Release-Workflow mit actionlint geprüft.
- **Logo:** Symbole ohne Transparenz geprüft, Spiel startet ohne Fehler mit Logo.

**Nächster Bau 4 (29.11.2026):**
- **Stimme:** rund 2000 Audiodateien erzeugt (DE 1045, EN 998 inkl. 77 Laute, 27 MB), gleich laut (Hörproben −18 bis −19 LUFS). Block-Welt mit Wunsch-Stern: Gerätestimme nur noch für den Vornamen «Ryan»; Länder-Spiel DE und EN: Gerätestimme gar nicht (Log `window.MYNA_TTS_MISSING` leer). Neue Texte werden auf GitHub automatisch nachproduziert.
- **Spiele (`sLaender.js`):** im Flugmodus (alle Internet-Anfragen blockiert) keine einzige externe Anfrage; Länder-Spiel mit Flaggen und eigener Karte, Stufe 2 öffnet sich; entfernte Spiele, Chat-Feld und Schlüssel-Felder sind weg; alte Schlüssel werden vom Gerät gelöscht.
- **Mehrspieler (`sMulti.js`, `sVoll.js`, `sFreunde.js`):** 4 Spieler: jeder sieht 3 Figuren; Rennen zu viert mit 3 echten Mitspieler-Autos; bei voller Gruppe wird der nächste freundlich abgewiesen; Freundes-Familie erst nach Bestätigung sichtbar, fremder (schon benutzter) Code abgewiesen, Einladung kommt an, Entfernen wirkt sofort.
- **Wunsch-Stern (`sWunsch.js`):** Wort richtig gesprochen → Wunsch; «Helm» → Ja → Helm gehört dir, Taler unverändert; «UFO» beim kleinen Wunsch → «Dafür brauchst du einen grossen Wunsch!»; «alles» → «Such dir eine Sache aus!»; 10. Wort → grosser Wunsch → UFO; ohne Mikrofon 3 Karten; «Später» und «Meine Wünsche»; Eltern-Schalter aus → kein Wunsch.
- **Bisheriges:** `final.js` (Block-Welt komplett, 2 Spieler), `fig2.js`, `race2.js`, `sJ.js` weiterhin ohne Fehler.

- **Block-Welt komplett:** 2 Spieler mit neuer Figur, ohne Fehler (`final.js`).
- **Mehrspieler:** Jeder sieht die Figur des anderen (Fussballer ↔ Astronautin).
- **Meine Figur:**
  - Startbild zeigt die eigene Figur
  - Figur und Frisur wechseln
  - Helm für 220 Taler kaufen: Taler 400 → 180, Helm an
- **Faire Punkte, ohne Mikrofon:**
  - Kein «Ich hab es gesagt»
  - Richtiges Bild: +5 Taler
  - 2× falsch: 0 Taler
  - Buchstaben-Aufgabe: Laut hören und Buchstaben antippen
- **Suchwort:**
  - Ganzes Wort sichtbar
  - Wiederholung nach 8,5 / 17 / 25,5 s, danach still
  - «Nochmal hören» funktioniert
  - «Schwester»: S, C, H werden gemeinsam als «sch» gesucht
  - Am Schluss «Sag das ganze Wort»
- **Laute:** Zerlegung geprüft (Schwester, Stuhl, Pferd, Qualle, Bauch, Eule; EN ship, three, moon, queen).
- **Früher getestet und weiterhin gültig:**
  - Elternkonto, Familien-Code, Kauf und Wiederherstellen (Attrappen)
  - Web-Kauf (Attrappe)
  - Offline
  - Mikrofon verweigert

**Nicht getestet** (geht nur mit echten Konten/Geräten):
- echte Anmeldung mit Firebase, Apple und Google
- echter Kauf (App und Web)
- echte Spracherkennung auf iPhone und Android, auch bei Spieler 2
- Laut-Audiodateien (brauchen deinen TTS-Schlüssel)

## 3. Deine Schritte (der Reihe nach)

1. **GitHub-Secrets eintragen** (Liste mit Herkunft: `store/RELEASE.md`): `MYNA_FIREBASE_JSON`, `MYNA_REVENUECAT_JSON`, `GOOGLE_SERVICE_INFO_PLIST`, `GOOGLE_SERVICES_JSON`, `ASC_API_KEY_P8`/`ASC_KEY_ID`/`ASC_ISSUER_ID`, `ANDROID_KEYSTORE_BASE64`/`_PASSWORD`/`ANDROID_KEY_ALIAS`/`ANDROID_KEY_PASSWORD`, `PLAY_SERVICE_ACCOUNT_JSON`, `MYNA_SITE_TOKEN`.
2. **RevenueCat:** 2 Produkte (`mynalingua_family_monthly`, `_yearly`) an Berechtigung `premium`, Offering `default` mit Monat und Jahr; Web Billing gleich.
3. **Google Play:** dieselben 2 Abos anlegen; erstes AAB einmal von Hand in «Interner Test» hochladen (Google-Regel).
4. **Release:** Actions → «Release» → Run workflow (Play-Status `draft`).
5. **Store-Einträge:** Texte, Datenschutz-Angaben, Kategorie und Bilder aus `store/store-texte.md`, `store/screenshots/`, `store/icons/`, `store/feature-graphic-*.png`; Kaufseiten-Bild `store/screens/paywall-*` für die Abo-Prüfung. Test-Elternkonto in die Review Notes.
6. **Einreichen:** Test-Checkliste unten auf echten Geräten, dann zur Prüfung senden (Klicks: `store/RELEASE.md`).
7. **Audio:** Laute anhören (`store/laute-alle-de.mp3`, `-en.mp3`), falsche melden.

**Mehrspieler-Server (Vorschlag):** Heute vermittelt der öffentliche PeerJS-Server die Verbindung; die Spieldaten laufen direkt zwischen den Geräten (Spieler 1 als Gastgeber, bis 6 Geräte). Für zuverlässigere Verbindungen, besonders in Schul- oder Firmen-WLANs, empfehle ich einen eigenen kleinen Vermittlungs-Server: PeerJS-Server plus TURN-Relais (coturn) auf einem kleinen Server in der Schweiz (z. B. Infomaniak VPS Lite, ca. CHF 5–10 pro Monat) oder auf dem bestehenden Medisonia-Server. Die App unterstützt das schon (`peer: {host, port, path, secure}` in `MYNA_CONFIG_JSON`), es ist keine Code-Änderung nötig.

## 4. Test-Checkliste für echte Geräte

- [ ] **Stimme:** Wörter, Laute und Myna-Sätze klingen in Studio-Qualität (Stimme B); keine Roboterstimme ausser beim Vornamen.
- [ ] **Abo (Sandbox):** «MynaLingua Familie» Monat und Jahr kaufen; 3. Kinderprofil und 3. Gerät gesperrt mit Hinweis; Familienfreigabe aus.
- [ ] **Steckenbleiben:** Super-Sprung, Wünsche, Auto/UFO, App kurz in den Hintergrund – Figur läuft und springt immer; «Ich stecke fest» hilft.
- [ ] **Mehrspieler:** 3–6 Geräte gleichzeitig in der Block-Welt und im Rennen; eine Freundes-Familie (z. B. Cousins) verbinden, einladen, wieder entfernen.
- [ ] **Länder-Spiel im Flugmodus:** Flaggen und Karte erscheinen.
- [ ] **Wunsch-Stern:** Wort sagen → «Ich will den Helm» → Ja → Helm da, Taler gleich.

- [ ] **Sanft:** Kein Schlagen, keine Grusel-Effekte. Die Buchstaben-Diebe sind freundlich, ein leerer Balken bringt eine Snack-Pause.
- [ ] **Figuren:** Luno sieht aus wie früher, nur in 3D. Die Kinder erkennen sofort Junge und Mädchen.
- [ ] **Rennen:**
  - [ ] Einstieg aus der Welt, Countdown, 2 Runden
  - [ ] Tore, Turbo nur bei richtigem Sprechen
  - [ ] Podest, Rückkehr in die Welt
  - [ ] Zu zweit im Familienraum
  - [ ] Flüssig auf iPhone und Tablet
- [ ] **Myna-Lauf 3D:** Flüssig auf iPhone und Tablet, Taler kommen in der Block-Welt an.
- [ ] **Erststart auf einem englischen Gerät:** Alles ist auf Deutsch. Der DE|EN-Knopf wechselt Texte, Wörter und Stimme.
- [ ] **Meine Figur:** Figur wählen und anpassen. Sie bleibt pro Kind gespeichert und erscheint im Mehrspieler beim anderen Kind.
- [ ] **Spieler 1 und Spieler 2:**
  - [ ] Punkte gibt es nur bei richtig erkannter Aussprache.
  - [ ] Den Knopf «Ich hab es gesagt» gibt es nicht.
  - [ ] Das Mikrofon funktioniert bei Spieler 2.
- [ ] **Ohne Mikrofon:** Die Prüf-Aufgabe erscheint. Punkte gibt es nur bei richtiger Lösung.
- [ ] **Suchwort:**
  - [ ] Bleibt sichtbar
  - [ ] Wiederholung nach 8 s, höchstens 3-mal
  - [ ] «Nochmal hören» funktioniert
- [ ] **Laute:** Myna sagt «mmm», «sss», «sch» statt Buchstabennamen. Der Eltern-Schalter für Buchstabennamen funktioniert.
- [ ] **Lernplan:** Wörter kommen in der richtigen Reihenfolge, ohne Wiederholung in einer Runde. Die Stufen-Freischaltung funktioniert.
- [ ] **Taler:** 5 pro Wort, 15 pro Satz.
- [ ] **UFO:** Für 600 kaufen und fliegen.
- [ ] **Myna:** Sitzt auf der Schulter.
- [ ] **Konto und Abo:**
  - [ ] Abo auf der Webseite kaufen, in der App mit derselben E-Mail anmelden: alles ist offen
  - [ ] Abo in der App kaufen (Sandbox), Wiederherstellen
- [ ] **Konto löschen**, **Offline (Flugmodus)**, **iPad quer, iPhone hoch und quer**.

## 5. Hinweise

- **Samsung Galaxy Store:** RevenueCat und Google-Abos laufen dort nicht (Samsung verlangt eigenes Bezahlsystem). Auf Samsung-Geräten Google Play nutzen.
- **Store-Texte:** Die App und die Store-Texte dürfen den Web-Kauf nicht erwähnen (Apple/Google-Regeln). Erlaubt ist nur «Mit Elternkonto anmelden».
- **Rechtliches:** Datenschutz und Nutzungsbedingungen vor dem Einreichen kurz juristisch prüfen lassen.
