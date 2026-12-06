# MynaLingua – Übergabe Store-Version

Stand: 03.12.2026 (Gesamt-Bauauftrag vom 02.12.) · Repository: amjadm82-cloud/luno · Bundle ID: `com.medisonia.mynalingua` · Anbieter: Medisonia GmbH, Basel

## 0. Gesamt-Bauauftrag 02.12.2026 – Übersicht

### Gebaut
| Teil | Was |
|---|---|
| **0 Fehler (Ryan)** | Ursache des «Figur hängt fest»: Lag der Finger beim Aufgehen eines Fensters (Wunsch, Laden, Mikrofon …) auf dem Steuerkreuz, kam das Loslassen nie im Spiel an – danach reagierte die Figur auf keine neue Berührung. Behoben (Loslassen wird überall abgefangen) + nach JEDEM Fenster wird die Steuerung freigegeben. Wunsch-Stern-Knopf oben öffnet immer «Meine Wünsche». Mikrofon: nichts gehört → «Ich hab dich nicht gehört, nochmal?», nie hängen (max. 8 s). Knopf «Ich stecke fest» und Sicherheitsnetz bleiben. |
| **1 Wunsch-Stern neu** | Grosser Wunsch nach 5 Wörtern (`config/wuensche.json` → `grossNachWoertern`). Myna sagt ehrlich «… gehört dir!». Zu gross → «Wow, das ist ein grosser Wunsch! Sag noch X Wörter, dann gehört er dir.», gemerkt, Fortschritt oben (🌟 3/5), automatisch erfüllt. Taler: genau die gesagte Zahl (Ziffern + Zahlwörter DE/EN), Grenze klein 250 / gross 1000 mit ehrlichem Angebot (Ja/Nein). «Ich will ein Auto» / «free car» → «Welches Auto?» mit Karten. Füllwörter und ähnliche Wörter werden toleriert. «Alles» → «Such dir eine Sache aus!». |
| **2 Myna redet wieder** | Start: «Hallo Ryan! Was willst du heute spielen?» → «Rennen», «Länder», «Fussball», «Bank», «Skaten» … bringt das Kind hin (in der Block-Welt direkt vor die Tür). Im Spiel Knopf «🐦 Myna»: feste Fragen (Taler, Was kann ich kaufen, Wo ist … mit Pfeil, Hilf mir, Wort nochmal, Wie geht das Spiel, Wunsch, Witz, Hallo …). Nur feste Sätze (`config/myna-gespraech.json`), kein Internet. Unbekannt: «Das weiss ich noch nicht. Frag Mama oder Papa!» (nur Zähler, im Elternbereich sichtbar). Eltern-Schalter «Myna spricht mit dem Kind». |
| **3 Laute nur einmal** | Lautschrift ohne Dehnung, keine «langsam»-Betonung mehr, Ersatztexte «m», «s» statt «mmm», «sss». Alle Laut-Dateien DE/EN neu erzeugt, Hörproben neu: `store/laute-alle-de.mp3`, `store/laute-alle-en.mp3` (vor jedem Laut «Buchstabe M.»), Liste `store/laute-pruefen.md`. Alle neuen Myna-Sätze (Wunsch, Gespräch, neue Spiele) werden vom Workflow «Audio» automatisch erzeugt. |
| **4 Ein Abo** | Geprüft: nur «MynaLingua Familie» (CHF 10/60, 7 Tage gratis), 2 Kinder / 2 Geräte; keine Plus/Max-Reste mehr (auch `firestore.rules`). Weitere Kinder: weiteres Konto + Familien-Code/Beitrittsanfrage. |
| **5 Logo** | Neues Logo und App-Symbol in allen Grössen, Startbild, Favicon, Feature-Grafik (siehe unten). |
| **6 Store-Release** | Firebase `mynalingua-eeba3`, Secrets, `release.yml` (1 Knopf), `store/RELEASE.md`, Screenshots, Store-Texte. Nebenbei: Android-Testbuild war seit dem Release-Teil kaputt (Versionszeile) – behoben. |
| **7.1 Rechen-Rennen** | Im Autorennen Modus «Rechnen»: Rechnung mit Punkten, Myna liest vor, 3 Zahlen-Tore, Turbo (unter 4 s stärker), falsches Tor = kurz langsamer + Lösung; Stufen bis 5 / bis 10 / bis 20 / Minus bis 10, nächste ab 80 %; zu zweit gleiche Rechnungen. |
| **7.2 Tier-Duell** | Schild «Tier-Duell» → 3D-Fernsehstudio mit Riesen-Bildschirm und 2 Bahnen à 10 Feldern; Pakete Tiere, Flaggen, Früchte & Gemüse, Fahrzeuge (je 30, `config/duell.json`, Französisch vorbereitet); gegen Myna (antwortet nach 3–6 s), max. 8 s pro Bild; zu zweit auf einem Gerät als Tipp-Duell; Sieger Pokal + 20, Zweiter 10 Taler. |
| **7.3 Skate** | Begehbarer Skateshop (Board-Wand, Helme/Schuhe/Schoner, Spiegel, Verkäufer, Pokalregal, Test-Rampe), Board-Vorschau dreht sich mit Sternen, 6 Boards bis Myna-Board 900 (Kickflip), Farbe/Sticker gestalten. Skate-Strasse: Häuser, Rampen, Tag/Abend, wischen/springen/ducken, Buchstaben über den Spuren, 10 Wörter pro Lauf, Pokal alle 5. |
| **7.4 Fussball** | Fussballplatz → 3D-Stadion mit Tor, Netz, freundlichem Torwart, winkendem Publikum, Flutlicht, Anzeigetafel; Buchstaben im Tor antippen (Stufe 2: 4), richtig = Tor + Jubel + 5 Taler, falsch = lustige Parade (kein Abzug), nach 2 Fehlschüssen leuchtet der richtige; Wort sagen = +15; Runde 5 Wörter. |
| **7.5 Pokale** | Bronze, Silber, Gold, Myna-Pokal (Gold in 3 Spielen). Pokalregal im Profil («Meine Figur» → 🏆) und im Skateshop (3D). Alle Taler in einem Konto. |
| **7.6 Myna-Bank** | 3D-Bank mit Säulen, Glastür, Leuchtschild; Knopf «Rein». **Stand 04.12. abends (Ryan, Teil 2):** Beim Betreten erscheinen sofort zwei grosse Knöpfe «Geld einzahlen»/«Geld abholen» (EN «Deposit»/«Get my money»), ohne Laufen; dieselben Knöpfe öffnen sich beim Hinlaufen zum Schalter und beim Antippen der Bankangestellten. Myna führt mit Stimme: «Willst du Taler einzahlen oder abholen? Drück einen grossen Knopf.» → Zahlenfeld (0–9, ⌫, OK; feste Beträge nur Abkürzung) «Tipp ein, wie viele Taler du einzahlen willst, dann drück OK.» → «Super! In einer Minute bekommst du mehr zurück.» / zu wenig: «Du hast nicht genug Taler. Du hast 400.» (nichts abgezogen). Auszahlung = doppelt, höchstens `maxAuszahlung` 1000 (50→100, 400→800, 800→1000); Wartezeit 60 s Spielzeit oder 10 Aufgaben (`config/bank.json`). Roter Knopf «🚪 Raus» immer sichtbar. Springen in der Bank = kleiner Hüpfer bis unter die Decke. Handy quer: kompaktes Fenster, alles ohne Scrollen erreichbar. Tests `tools/tests/sBank2.js`, `sRyan5.js`. |
| **7.7 Autos** | 16 neue Autos (8 lustige, 8 VIP ab 600) + Gold-Limousine als VIP, Effekte (Glitzer, Melodie-Hupe, Sterne-/Blasen-/Regenbogen-Auspuff, schweben/schwimmen/fliegen), alle im Rennen fahrbar, Lack/Felgen, als Wunsch erkennbar (`config/autos.json`). |
| **Begehbare Läden** | Autohaus (Showroom mit allen Autos auf Podesten, VIP-Bereich mit rotem Teppich, Kordel, Scheinwerfern), Mond-Markt (Regale, Kasse), Bank, Skateshop: Figur läuft durch die Tür hinein und steht beim Verlassen wieder davor. |

### Bugfix-Paket 06.12.2026 – Kaufen + Hängenbleiben
| Thema | Stand |
|---|---|
| **Kaufen Skateshop/Autohaus** | Ursache 1: Der rote «🚪 Raus» lag im Hochformat über «🛒 Kaufen» → Kind stand draussen. Jetzt ist «Raus» ausgeblendet, solange ein Fenster offen ist (Fenster hat ✕), danach wieder da; alle Fenster haben unten Abstand. Ursache 2: graue Kaufen-Knöpfe waren gesperrt – Antippen bewirkte gar nichts. Jetzt zeigt der Knopf «🪙 noch X» und Myna sagt «Dafür brauchst du noch X Taler – sag Wörter oder hol Geld in der Bank!» (Skateshop, Ausrüstung, Mond-Markt, Autohaus). Ursache 3 (Autohaus): «✅ Deins» und Pokal kamen auch, wenn der Kauf scheiterte. Jetzt gibt `buyCar` true/false zurück; nur bei Erfolg Schild, Pokal, Fenster zu. Gratis-Autos: «🎤 Noch X Wörter sagen». |
| **Super-Sprung** | 45 m statt 100 m, Fallen max. 22 m/s → Landung in ≤ 5 s. In der Luft Knopf «⬇️ Landen» (oder nochmals Springen) → schnell runter, die letzten Meter sanft (ca. 2 s). Werte in `config/spiel.json` → `sprung`. |
| **Pause-Wächter** | Ist die Welt pausiert, aber kein Mini-Spiel/Fenster aktiv, läuft sie nach 3 s automatisch weiter. Skate-Strasse und Rennen fangen Fehler beim Start ab und geben die Welt sofort frei. |
| **Automatische Hilfe** | Joystick gedrückt, Figur kommt 4 s nicht vom Fleck (nicht in Fenster/Mini-Spiel/Auto) → wie «Ich stecke fest», mindestens 4 m weg auf freien Boden. `unstuck()` setzt bei grossen Gebäuden an die nächste freie Stelle daneben statt an den Start. Knopf «🆘 Ich stecke fest» grösser und rot. |
| **Fehler-Protokoll** | Jedes Zurücksetzen/Befreien/Pause-Wächter/Mini-Spiel-Fehler mit Grund, Ort, Zeit (lokal, letzte 50). Elternbereich: «📋 Fehlerbericht kopieren» (Version, Gerät, Ereignisse) → in eine Nachricht einfügen. |
| **Version** | Klein unten links im Startbild und im Elternbereich: «v 1.0.0 · Stand TT.MM.JJJJ hh:mm · Web/App». |
| **Tests** | `tools/tests/sBugfix.js` mit echten Finger-Tipps auf iPhone hoch, iPad hoch, iPhone quer (EN): Kaufen trifft «Kaufen», Taler abgezogen, Kind bleibt im Laden; zu wenig Taler → kein «Deins», kein Pokal; 20× Super-Sprung an Gebäuden, Bäumen, Gegenden: max. 45 m, Landung ≤ 4,9 s, danach springen 20/20; «Landen» 2 s; Pause-Wächter 2,8 s; Mini-Spiel-Absturz → Welt läuft sofort; eingesperrt → nach 4,4 s befreit. |

### Bauauftrag Ryan 04.12.2026 (Teil 2) – weitere Punkte
| Thema | Stand |
|---|---|
| **Springen** | Normaler Sprung 13 m (vorher ca. 9 m). **Super-Sprung** (Mond-Markt «🚀 Super-Sprung», 50 Taler, 1 Minute; oder Wunsch «Super-Sprung»): 100 m hoch, sanfte Landung (max. 14 m/s), Anzeige links mit Countdown, nur unter freiem Himmel (unter Dächern normaler Sprung). Werte in `config/spiel.json` → `sprung`. Nach oben nie in Autos/Gebäude hinein. |
| **Grössere Welt** | Radius 320 m → 600 m. 5 neue Gegenden (`js/gegenden.js`): Glitzer-See (Steg, Boot, Enten), Pilz-Wald (Sprung-Pilze: auf den Hut stellen → hoch hüpfen), Aussichts-Berg (8 Terrassen, Treppe, Stern und Fahne oben), Bauernhof (Scheune, Silo, Kühe, Schafe, Hühner), Leuchtturm-Strand (drehendes Licht, Palmen, Sandburg). Wegweiser beim Haus, Namensschild am Eingang, «Neue Gegend entdeckt +10 Taler» (einmal je Gegend). Myna: «Wo ist der See/Bauernhof/…» → Pfeil (bleibt bis man da ist). Weit entfernte Gegenden werden ausgeblendet. |
| **Wunsch-Taler** | Fehler gefunden: Die Taler-Karte beim grossen Wunsch war fest 500 (beim kleinen 100). Jetzt = ehrliche Grenze: gross 1000, klein 250. Gesprochen «tausend/1000/eintausend/one thousand Taler» = genau 1000 (getestet). |
| **Version** | Elternbereich zeigt «Version 1.0.0 · Stand TT.MM.JJJJ hh:mm · Web/App». Web-Version prüft beim Start `version.json` und lädt bei neuem Stand einmal neu (Safari-Zwischenspeicher); alle Skripte mit `?v=<Stand>`. Vor jedem Commit: `python3 tools/version.py`. Hinweis: Ryan hatte den neuen Stand (der «Raus»-Knopf kam an) – er fand nur den Schalter nicht. |
| **Tests** | `sRyan5.js` auf Tablet, iPad (DE) und iPhone quer (EN), mit Finger-Tipps: Knöpfe sofort, Angestellte antippen, 150→300, 800→1000, zu wenig → unverändert, 20× rein/raus, 10× Springen in der Bank, Super-Sprung 10× (99,8 m, alle gelandet), alle 5 Gegenden entdeckt (+50), Bildrate wie zu Hause, Taler-Anzeige stimmt. `sWunsch2.js` (tausend Taler = 1000), `sWunschKarte.js` (Karten 1000/250), `sStuck.js` 59/59, `sPopups.js` 15/15. |

### Getestet (simuliert im Browser, ohne echte Geräte)
- `sPopups.js`: Steuerung nach jedem Fenster frei – alter Stand 12 Fehler, neu 15/15 ok. `sStuck.js`: 59 Durchläufe ok.
- `sWunsch2.js`: «1000 Taler» → Grenze 250 erklärt, genau 250; «ich will ein Auto» → Auswahl → Auto gehört dem Kind; UFO gemerkt → nach 5 Wörtern automatisch da; grosser Wunsch «tausend Taler» → genau 1000; «alles» → eine Sache; Wunsch-Stern-Knopf zeigt Fortschritt.
- `sGespraech.js` im Flugmodus: Startfrage mit Namen, «Länder» → Länder-Spiel, «Rennen» → Block-Welt + Rennen, «Wo ist das Autohaus?» → Pfeil, Taler/Kaufen/Witz/Hilfe/Wort nochmal, unbekannte Frage → «Frag Mama oder Papa» + Zähler; **0 Internet-Anfragen**.
- `sBank.js`, `sLaeden.js`, `sFussball.js` (22 Tore, Gold), `sRechnen.js` (6/6, Stufe 2 frei), `sDuell.js` (Myna und zu zweit), `sSkate.js` (6 Wörter, Pokal), Auto-Modelle (alle 17 neuen ohne Fehler), Laute: alle neu erzeugt.
- Wiederholt am Schluss, alle ohne Fehler: `sStuck` (59), `sPopups` (15/15), `sWunsch2`, `sBank`, `sLaeden`, `sFussball`, `sDuell`, `sSkate`, `sGespraech` (0 Internet-Anfragen), `sAbo` (nur 1 Abo, 3. Profil/Gerät gesperrt, keine Plus/Max-Reste), `sLaender` (Flugmodus, 0 externe Anfragen), `final.js` (2 Spieler im Familienraum: Fahren, Laden, Nacht, Mehrspieler-Sicht).

### Offen
- **Laute anhören (Ryan):** `store/laute-alle-de.mp3` / `-en.mp3`. Auffällig in der Prüfung (zwei Teile hörbar): DE «sch», EN «ch», «th», «h» – bitte gezielt anhören; falsche Laute melden, dann passe ich die Lautschrift an.
- **Mehrspieler für die neuen Spiele:** Rennen/Rechen-Rennen gehen zu zweit über Geräte; Tier-Duell, Fussball (abwechselnd) und Skate laufen zu zweit bisher nur **auf einem Gerät** bzw. allein. Über zwei Geräte (Host per Zeitstempel) ist noch nicht gebaut.
- **Französisch:** im Tier-Duell vorbereitet (`fr` in `config/duell.json`); im Lernplan noch nicht.
- **Release-Workflow** wurde noch nie auf GitHub gestartet (würde Tag v1.0.0 + GitHub-Release anlegen) – erst starten, wenn die Secrets drin sind.
- Flüssigkeit auf echtem iPhone/iPad prüfen (Autohaus zeigt alle 37 Autos gleichzeitig).

### Später (nicht gebaut)
- Sichere Myna, die echte Wissensfragen beantwortet (strenger Kinderfilter, nur von Eltern einschaltbar).
- Zins-Rechnen als Stufe im Rechen-Rennen. Tier-Rätsel, Farben, Zählen, Reime ohne KI neu bauen (`store/spiele-ohne-ki-vorschlag.md`). Mundbild-Clips. Eigener Mehrspieler-Server (PeerJS + TURN in der Schweiz).

## 1. Was fertig ist (früher)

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
| **Laute** | Laute statt Buchstabennamen, jeder Laut genau einmal («m», «s», «sch»). Laut-Gruppen Sch, Ch, Ei, Au, Eu, Äu, Ie, Pf, Qu, Sp/St (EN: sh, ch, th …). Eltern-Schalter «Buchstabennamen zusätzlich zeigen». |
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
