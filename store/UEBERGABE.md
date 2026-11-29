# MynaLingua – Übergabe Store-Version

Stand: 29.11.2026 · Repository: amjadm82-cloud/luno · Bundle ID: `com.medisonia.mynalingua` · Anbieter: Medisonia GmbH, Basel

## 1. Was fertig ist

| Bereich | Stand |
|---|---|
| **Stimme in Studio-Qualität (neu)** | Google Chirp 3 HD, Stimme «Aoede» (von euch gewählt, Stimme B), DE und EN. Alle Wörter, Sätze, Laute (per Lautschrift), Buchstabennamen, 195 Länder mit Hauptstädten und alle festen Myna-Sätze liegen als Dateien in der App (`audio/`, ca. 22 MB, gleich laut, ohne Stille am Rand). Das Spiel spielt immer zuerst die Datei; die Gerätestimme nur als Notfall (z. B. für den Vornamen des Kindes), das wird im Log gemeldet. Neue Texte: GitHub → Actions → «Audio» → auftrag «audio» – es wird nur Fehlendes erzeugt. Der Schlüssel liegt nur als GitHub-Secret `GOOGLE_TTS_KEY`. |
| **Abo-Stufen (neu)** | 1 Abo = 2 Kinder. «Familie» 2 Kinderprofile/2 Geräte gleichzeitig (CHF 10/60), «Familie Plus» 4/4 (CHF 16/96), «Familie Max» 6/6 (CHF 22/132), alle 7 Tage gratis. Grenzen technisch durchgesetzt (Profile, gleichzeitige Geräte, Familien-Code zählt mit), Hinweis hinter der Elternsperre, Geräteliste mit «Entfernen». Kaufseite mit 3 Stufen nebeneinander, Wechseln über Apple/Google. Familienfreigabe-Texte entfernt. Webseite (Preise, Konto, Bedingungen) mit den 3 Stufen. |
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
| **Gratis / Abo** | Gratis: Block-Welt mit Läden und Autos, 10 Wörter pro Sprache, bis 2 Kinderprofile. Abo in 3 Stufen (siehe oben). Kauf in der App oder auf mynalingua.com/konto.html. Ein Elternkonto gilt für alles. |
| **Familie** | Elternsperre, Kinderprofile je nach Abo-Stufe, Elternkonto (E-Mail/Apple/Google), Familienraum, Freundes-Familien, Konto löschen. |
| **Mundbild** | Vorbereitet, ausgeblendet, bis die Clips erreichbar sind. |
| **Webseite** | Dateien zum Hochladen in `site-upload/`: Preise, Konto, Datenschutz (inkl. PeerJS/STUN und Stripe), Bedingungen, Konto löschen, Bild. |

## 2. Was getestet wurde (Chromium ohne Bildschirm, simuliert)

**Nächster Bau 4 (29.11.2026):**
- **Stimme:** 1700 Audiodateien erzeugt (DE 866, EN 826, dazu 77 Laute), Lautheit der Proben −18 bis −19 LUFS (gleich laut). In Block-Welt, Länder-Spiel und Wunsch-Stern kommen Wörter, Laute, Länder und Myna-Sätze aus den Dateien; nach dem zweiten Durchlauf fehlen nur noch dynamische Stücke (Vorname des Kindes), die die Gerätestimme spricht (`window.MYNA_TTS_MISSING`).
- **Abo-Stufen (`sAbo.js`):** Familie → 3. Kinderprofil gesperrt mit «Euer Abo gilt für 2 Kinder. Für mehr Kinder auf Familie Plus wechseln.»; 3. Gerät mit Familien-Code abgewiesen; 3. gleichzeitig spielendes Gerät gesperrt mit Hinweis hinter der Elternsperre; Gerät entfernen; Wechsel auf Familie Plus → 4 Profile/4 Geräte frei; kein Familienfreigabe-Text. Webseite: Preise- und Konto-Seite mit 3 Stufen.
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

1. **Webseite:** Inhalt von `mynalingua-webseite-upload.zip` hochladen.
   - HTTPS einschalten.
   - `konto-config.js` ausfüllen.
2. **Firebase:**
   - Projekt anlegen, Analytics aus
   - Firestore in europe-west6, Regeln aus `firebase/firestore.rules`
   - Anmeldung: E-Mail, Apple, Google, Anonym
   - mynalingua.com als erlaubte Domain eintragen
3. **Konten:** Apple Developer Program und Google Play Console für Medisonia GmbH.
4. **Abos (3 Stufen, siehe `store/store-texte.md`):**
   - In App Store Connect eine Abo-Gruppe «MynaLingua Familie» mit 6 Produkten: `mynalingua_family_monthly`/`_yearly` (CHF 10/60, schon da), **neu** `mynalingua_familyplus_monthly`/`_yearly` (CHF 16/96) und `mynalingua_familymax_monthly`/`_yearly` (CHF 22/132), alle mit 7 Tagen gratis. Rangfolge: Max, Plus, Familie.
   - **Familienfreigabe bei allen 6 Abos AUSSCHALTEN.**
   - Google Play: dieselben 6 Produkte.
   - RevenueCat: alle 6 Produkte an die Berechtigung `premium` hängen, Offering `default` mit allen 6 Paketen; Web Billing (Stripe) mit denselben 6 Produkten.
5. **GitHub-Secrets:**
   - `MYNA_CONFIG_JSON`
   - Android-Signatur
   - Firebase-Dateien
   - App-Store-Connect-API-Schlüssel
6. **Audio:** erledigt (GitHub-Secret `GOOGLE_TTS_KEY` = Google-Schlüssel «Luno Stimme»). Bitte die Laute anhören: `store/laute-alle-de.mp3` und `store/laute-alle-en.mp3`, Liste in `store/laute-pruefen.md`. Falsche Laute melden – ich passe die Lautschrift an und erzeuge sie neu.
7. **Prüfen:** Stufen 2–4 durchsehen (`store/Wortliste-Vorschlag-Stufen-2-4.md`) und die Mundbild-Clip-Namen in `config/mundbild.json` bestätigen.
8. **Hochladen:**
   - iOS über Xcode auf dem Mac (oder GitHub Actions → TestFlight)
   - Android: AAB in Google Play «Interner Test»
9. **Einreichen:**
   - Test-Checkliste unten auf echten Geräten durchgehen
   - Datenschutz-Angaben und Texte aus `store/store-texte.md` eintragen
   - Kids-Kategorie wählen (Empfehlung «5 und jünger»)

**Mehrspieler-Server (Vorschlag):** Heute vermittelt der öffentliche PeerJS-Server die Verbindung; die Spieldaten laufen direkt zwischen den Geräten (Spieler 1 als Gastgeber, bis 6 Geräte). Für zuverlässigere Verbindungen, besonders in Schul- oder Firmen-WLANs, empfehle ich einen eigenen kleinen Vermittlungs-Server: PeerJS-Server plus TURN-Relais (coturn) auf einem kleinen Server in der Schweiz (z. B. Infomaniak VPS Lite, ca. CHF 5–10 pro Monat) oder auf dem bestehenden Medisonia-Server. Die App unterstützt das schon (`peer: {host, port, path, secure}` in `MYNA_CONFIG_JSON`), es ist keine Code-Änderung nötig.

## 4. Test-Checkliste für echte Geräte

- [ ] **Stimme:** Wörter, Laute und Myna-Sätze klingen in Studio-Qualität (Stimme B); keine Roboterstimme ausser beim Vornamen.
- [ ] **Abo (Sandbox):** «Familie» → 3. Kinderprofil und 3. Gerät gesperrt mit Hinweis; Wechsel auf «Familie Plus» → 4 frei; Familienfreigabe aus.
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
