# MynaLingua – Übergabe Store-Version

Stand: 29.11.2026 · Repository: amjadm82-cloud/luno · Bundle ID: `com.medisonia.mynalingua`

## 1. Was fertig ist

| Nr. | Aufgabe | Stand |
|---|---|---|
| 1 | Name MynaLingua, Maskottchen Myna, Vorstellung beim Start, Aussprache „Maina“, App-Icon 1024 | fertig |
| 2 | App-Paket mit Capacitor 8 (iOS + Android), alles offline mitgeliefert | fertig, Builds auf GitHub grün |
| 3 | Deutsch und Englisch, Texte in `i18n/ui-de.json` / `ui-en.json`, Wörter in `words-de.json` / `words-en.json` | fertig |
| 4 | Elternkonto (E-Mail, Apple, Google), bis 4 Kinderprofile, Synchronisierung, Konto löschen | fertig, Firebase-Projekt fehlt noch |
| 5 | Elternsperre vor Elternbereich, Kauf, Links, Konto | fertig |
| 6 | Abo mit RevenueCat, Gratis-Bereich, „Frag deine Eltern“, Kaufseite, Wiederherstellen | fertig, Store-Produkte fehlen noch |
| 7 | Familienräume statt fester Links, Familien-Code, Rolle automatisch | fertig in der App |
| 8 | Mikrofon über das Gerät, Erlaubnistexte DE/EN, Tippen statt Sprechen | fertig |
| 9 | Kinder-Regeln: keine Werbung, kein Tracking, keine Werbe-ID, keine Analyse | fertig |
| 10 | Webseite `site/` (DE/EN) mit Datenschutz, Bedingungen, Support, Impressum, Konto löschen | fertig, Domain fehlt noch |
| 11 | Store-Material: 40 Screenshots, Feature-Grafik, Texte, Datenschutz-Angaben | fertig (`store/`) |
| 12 | TestFlight / Google-Test | Workflows bereit, brauchen deine Schlüssel |

**Entscheide, die ich getroffen habe:**
- Ohne KI-Chat in der App: Er ist nur noch in der Web-Version.
- Das Konto ist optional, weil Apple einen Login-Zwang ablehnt.
- Backend ist Firebase.
- **Gratis:**
  - Buchstaben-Ballons
  - Lese-Rallye
  - Länder-Spiel
  - Block-Welt 1× zum Ausprobieren
- **Web-Version:** /luno und /luno/2 funktionieren weiter wie bisher. Familienräume gelten in der App.

## 2. Was getestet wurde (Chromium ohne Bildschirm, simuliert)

- **Erststart:** Myna stellt sich vor. Getestet in DE und EN.
- **Kinderprofile:** 2 Kinderprofile anlegen und wechseln, jedes hat einen eigenen Spielstand.
- **Elternsperre:** Eine falsche Antwort wird abgewiesen, die richtige öffnet den Elternbereich.
- **Elternkonto** (mit Test-Datenbank statt Firebase):
  - Konto anlegen
  - 2 Kinder anlegen und in die Cloud synchronisieren
  - Familien-Code auf einem 2. Gerät: Kinder und Spielstand kommen an
  - Ein falscher Code wird abgelehnt
  - Konto löschen: Alle Daten sind weg
- **Kauf und Wiederherstellen** (mit RevenueCat-Attrappe): Der Kauf schaltet frei, gesperrte Spiele zeigen „Frag deine Eltern“.
- **Mehrspieler:** 2 Geräte derselben Familie verbinden sich, eine fremde Familie kommt nicht in den Raum.
- **Mikrofon:**
  - Mit Erlaubnis: Wörter werden erkannt.
  - Verweigert: Die Eltern-Hilfe erscheint, danach geht es mit Tippen statt Sprechen weiter.
- **Offline:** Das App-Paket lädt ohne Internet vollständig, auch die 3D-Welt.
- **Geräteformen:** Die ganze Block-Welt läuft für 2 Spieler auf simuliertem iPad quer, Samsung-Tablet und iPhone quer. Alle Spiele laufen in Englisch.
- **Builds auf GitHub:**
  - Android-Test-APK: erfolgreich
  - iOS-Build: erfolgreich

**Nicht getestet** (geht nur mit echten Konten/Geräten):
- echte Anmeldung mit Firebase, Apple und Google
- echter Sandbox-Kauf
- echte Spracherkennung auf iPhone und Android
- TestFlight

## 3. Deine Schritte (der Reihe nach)

### A. Konten und Domain
1. Domain **mynalingua.com** kaufen (z. B. bei Hostpoint).
2. E-Mail **support@mynalingua.com** einrichten.
3. Webseite veröffentlichen: Ordner `site/` hochladen. Alternativ übernehme ich das als eigenes GitHub-Pages-Projekt mit der Domain.
4. **Apple Developer Program** für Medisonia GmbH:
   - D-U-N-S-Nummer der Firma nötig
   - 99 USD pro Jahr
5. **Google Play Console** für Medisonia GmbH:
   - Organisationskonto
   - 25 USD einmalig

### B. Firebase (Elternkonto)
6. console.firebase.google.com → neues Projekt „MynaLingua“ anlegen. **Google Analytics ausschalten.**
7. Firestore-Datenbank anlegen, Standort **europe-west6 (Zürich)**.
8. Regeln aus `firebase/firestore.rules` einfügen und veröffentlichen.
9. Unter Authentication diese Anbieter einschalten:
   - E-Mail/Passwort
   - Apple
   - Google
   - Anonym (für den Familien-Code)
10. Apps hinzufügen und die Dateien als GitHub-Secrets hinterlegen:
    - **iOS-App** (`com.medisonia.mynalingua`): `GoogleService-Info.plist` → Secret `GOOGLE_SERVICE_INFO_PLIST`
    - **Android-App** (`com.medisonia.mynalingua`, SHA-1 vom Signatur-Schlüssel): `google-services.json` → Secret `GOOGLE_SERVICES_JSON`
    - **Web-App** registrieren: Die Werte kommen in die `firebase`-Zeile der App-Konfiguration (siehe Schritt 15).

### C. Abos
11. **App Store Connect:**
    - App anlegen
    - Abo-Gruppe „MynaLingua Familie“ mit `mynalingua_family_monthly` (CHF 10) und `mynalingua_family_yearly` (CHF 60), je 7 Tage gratis
    - Familienfreigabe an
12. **Google Play:** die gleichen zwei Abos mit 7 Tagen Probezeit anlegen.
13. **RevenueCat** (revenuecat.com):
    - Projekt anlegen
    - Apple- und Google-App verbinden
    - Entitlement `premium` anlegen
    - Offering `default` mit Monat und Jahr anlegen
14. RevenueCat-Schlüssel „appl_…“ und „goog_…“ notieren.

### D. GitHub-Secrets (Repository → Settings → Secrets → Actions)
15. `MYNA_CONFIG_JSON`: Inhalt wie `myna-config.example.json` mit den Firebase-Web-Werten und den RevenueCat-Schlüsseln.
16. **Android-Signatur:**
    - `ANDROID_KEYSTORE_BASE64`
    - `ANDROID_KEYSTORE_PASSWORD`
    - `ANDROID_KEY_ALIAS`
    - `ANDROID_KEY_PASSWORD`

    Den Schlüssel erstelle ich dir mit einer Schritt-für-Schritt-Anleitung.
17. **iOS:** App-Store-Connect-API-Schlüssel (Rolle „App Manager“) als Secrets:
    - `ASC_API_KEY_P8`
    - `ASC_KEY_ID`
    - `ASC_ISSUER_ID`
    - `APPLE_TEAM_ID`

### E. Testen und einreichen
18. Auf GitHub unter Actions „iOS“ und „Android“ starten. iOS lädt automatisch zu **TestFlight** hoch. Das Android-AAB in Google Play unter „Interner Test“ hochladen.
19. Die Test-Checkliste (unten) auf echtem iPhone, iPad und Android durchgehen.
20. Datenschutz-Angaben aus `store/store-texte.md` in App Store Connect („App Privacy“) und Google Play („Datensicherheit“) eintragen und bestätigen.
21. Kids-Kategorie (6–8) wählen, Altersfreigabe ausfüllen, Screenshots aus `store/screenshots/` und Texte hochladen, ein Test-Elternkonto für die Prüfung angeben.
22. App zur Prüfung einreichen.

## 4. Test-Checkliste für echte Geräte

- [ ] **Erststart:** Myna stellt sich vor und sagt „Maina“. Die Sprache entspricht dem Gerät.
- [ ] **Elternbereich:** Nur mit der Aufgabe erreichbar. Links, Kauf und Konto liegen nur dort.
- [ ] **Konto:**
  - [ ] Konto mit E-Mail anlegen, abmelden, wieder anmelden
  - [ ] Mit Apple anmelden (iPhone/iPad)
  - [ ] Mit Google anmelden (Android)
- [ ] **Kinderprofile:** 2 Kinderprofile anlegen und wechseln, jeder Spielstand bleibt getrennt.
- [ ] **Zweites Gerät:**
  - [ ] Mit demselben Konto: Kinder und Spielstand sind da
  - [ ] Mit Familien-Code: ebenso
- [ ] **Mehrspieler:** Block-Welt „Zusammen spielen“ auf beiden Geräten. Beide sehen sich, Auto mieten funktioniert.
- [ ] **Mikrofon erlaubt:** Wörter werden erkannt.
- [ ] **Mikrofon verweigert:** Die Hilfe zeigt die App-Einstellungen, Tippen statt Sprechen funktioniert.
- [ ] **Abo (Sandbox-Konto):**
  - [ ] Monat kaufen und Jahr kaufen, alle Spiele sind offen
  - [ ] Käufe wiederherstellen auf einem 2. Gerät
- [ ] **Konto löschen:** Daten sind weg, das Abo läuft weiter (Hinweis wird angezeigt).
- [ ] **Offline (Flugmodus):** Alle Spiele ausser Zusammen-Spielen laufen.
- [ ] **iPad quer und iPhone hoch und quer:** Nichts ist abgeschnitten.

## 5. Hinweise
- **Rechtliches:** Datenschutz und Nutzungsbedingungen sind sorgfältig formuliert, ersetzen aber keine Rechtsberatung. Vor dem Einreichen kurz juristisch prüfen lassen.
- **Mehrspieler:** Die Verbindung wird über den öffentlichen PeerJS-Server und Google/Twilio-STUN aufgebaut (in der Datenschutzerklärung erwähnt). Ein eigener Vermittlungs-Server auf eurem Server wäre datenschutzfreundlicher. Ich kann ihn einrichten.
- **Abo im Web:** Stripe für das Web kommt später. Das Abo hängt schon jetzt am Elternkonto (RevenueCat-Nutzer = Konto-ID).
