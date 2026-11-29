# MynaLingua – Übergabe Store-Version

Stand: 29.11.2026 · Repository: amjadm82-cloud/luno · Bundle ID: `com.medisonia.mynalingua` · Anbieter: Medisonia GmbH, Basel

## 1. Was fertig ist

| Bereich | Stand |
|---|---|
| **Sanft ab 4 (neu)** | Kein Schlagen, Kämpfen oder Schiessen mehr. Statt Monster gibt es freundliche Buchstaben-Diebe (Kicher-Geist, Mond-Drachi): Sie schnappen höchstens einen Buchstaben, man holt ihn durch Einholen, Antippen, «Fangen» oder ein richtig gesprochenes Wort zurück. Die Sternen-Nacht ist sanft, die Buchstaben leuchten. Ist der Ess- oder Trinkbalken leer, gibt es eine Snack-Pause ohne Verlust. Mond-Sterne gehen nur beim Stolpern verloren, mit sofortiger zweiter Chance. Lautstärke für Geräusche und Myna-Stimme im Elternbereich. |
| **Figuren (neu)** | Standard ist wieder Luno (stachelige braune Haare, türkises Trikot mit orangem Streifen, Fussball), jetzt in 3D. Es gibt je 6 Jungen- und Mädchenfiguren mit eigenen Gesichtern, sichtbaren Frisuren, sportlichem Körperbau, längeren Armen und Beinen, Händen mit Fingern und Torjubel. In «Meine Figur» wählt das Kind zuerst Junge oder Mädchen, beim ersten Start ebenso. Die Figur ist pro Kind gespeichert und im Mehrspieler sichtbar. |
| **Autorennen (neu)** | 5 Strecken: Mond-Stadt, Wüste, Schnee-Berge, Küste, Nacht-Stadt. Einstieg über das Schild «Rennen» oder im Autohaus. Ablauf: Auto wählen, Countdown, 2 Runden gegen 3 Gegner. Unterwegs gibt es Buchstaben-Tore, Turbo nur bei richtig erkanntem Wort, Taler auf der Strecke, weiches Abprallen ohne Schaden. Am Ende Podest mit Pokal und Taler je Platz (30/20/10/5), danach zurück an dieselbe Stelle. Zu zweit im Familienraum möglich. Neu im Autohaus: Lackierung und Felgen sowie 3 neue Autos. |
| **Myna-Lauf 3D (neu)** | Endlos-Läufer mit der eigenen Figur: Buchstaben-Tore, Taler, Jetpack. Hindernisse lassen nur stolpern. |
| **Sprache** | Deutsch ist immer Standard, auch auf einem englischen Gerät. Knopf DE \| EN, Sprache pro Kinderprofil. |
| **Faire Punkte** | Den Knopf «Ich hab es gesagt» gibt es nicht mehr. Punkte, Taler, Bonuszeit und Boost gibt es nur bei erkannter richtiger Aussprache. Ohne Mikrofon kommt eine Prüf-Aufgabe: richtiges Bild, richtigen Buchstaben oder die richtige Reihenfolge antippen. |
| **Suchwort** | Bild und ganzes Wort stehen immer oben, der gesuchte Laut ist farbig. Myna sagt «Schwester … sch». Wiederholung nach 8 s, höchstens 3-mal. Myna-Knopf «Nochmal hören». Am Schluss das ganze Wort sprechen. |
| **Laute** | «mmm», «sss» statt Buchstabennamen. Laut-Gruppen Sch, Ch, Ei, Au, Eu, Äu, Ie, Pf, Qu, Sp/St (EN: sh, ch, th …). Eltern-Schalter «Buchstabennamen zusätzlich zeigen». |
| **Lernplan** | Stufe 0 Laute, Stufe 1 mit 10 Themen à 10 Wörtern + 10 Sätzen (DE/EN). Ziehen wie Karten. «Sitzt» nach 3× richtig an 2 Tagen. Nächste Stufe ab 80 %. Stufen 2–4 als Vorschlag. |
| **Taler, UFO, Fliegen** | 5 Taler pro Wort, 15 pro Satz, 15 pro fertigem Wort. UFO kostet 600. Alles, was fliegt, hebt wirklich ab. Beträge in `config/spiel.json`. |
| **Gratis / Abo** | Gratis: Block-Welt mit Läden und Autos, 10 Wörter pro Sprache. Abo: CHF 10 pro Monat oder CHF 60 pro Jahr. Kauf in der App oder auf mynalingua.com/konto.html. Ein Elternkonto gilt für alles. |
| **Familie** | Elternsperre, bis 4 Kinder, Elternkonto (E-Mail/Apple/Google), Familienräume, Konto löschen. |
| **Mundbild** | Vorbereitet, ausgeblendet, bis die Clips erreichbar sind. |
| **Webseite** | Dateien zum Hochladen in `site-upload/`: Preise, Konto, Datenschutz (inkl. PeerJS/STUN und Stripe), Bedingungen, Konto löschen, Bild. |

## 2. Was getestet wurde (Chromium ohne Bildschirm, simuliert)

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
4. **Abos:**
   - In App Store Connect und Google Play: `mynalingua_family_monthly` (CHF 10) und `mynalingua_family_yearly` (CHF 60), je 7 Tage gratis.
   - In RevenueCat: Apple, Google und Web Billing (Stripe) verbinden, Berechtigung `premium`.
5. **GitHub-Secrets:**
   - `MYNA_CONFIG_JSON`
   - Android-Signatur
   - Firebase-Dateien
   - App-Store-Connect-API-Schlüssel
6. **Audio:** Auf dem Mac ausführen, das erzeugt Wörter, Sätze und Laute:
   - `GOOGLE_TTS_KEY=… node tools/audio/make-audio.mjs de`
   - `GOOGLE_TTS_KEY=… node tools/audio/make-audio.mjs en`
7. **Prüfen:** Stufen 2–4 durchsehen (`store/Wortliste-Vorschlag-Stufen-2-4.md`) und die Mundbild-Clip-Namen in `config/mundbild.json` bestätigen.
8. **Hochladen:**
   - iOS über Xcode auf dem Mac (oder GitHub Actions → TestFlight)
   - Android: AAB in Google Play «Interner Test»
9. **Einreichen:**
   - Test-Checkliste unten auf echten Geräten durchgehen
   - Datenschutz-Angaben und Texte aus `store/store-texte.md` eintragen
   - Kids-Kategorie 6–8 wählen

## 4. Test-Checkliste für echte Geräte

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
