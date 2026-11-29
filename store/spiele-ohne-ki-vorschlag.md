# Vorschlag: 4 Spiele ohne KI neu bauen (noch NICHT gebaut)

Tier-Rätsel, Farben finden, Zählen im All und Reim-Rakete sind ausgeblendet (sie liefen über einen KI-Dienst).
Später neu bauen – **ohne KI, ohne fremde Dienste**: feste Fragen, eigene Bilder (Emoji oder eigene Zeichnungen), alle Sätze als vorab erzeugte Audios (Teil A), Punkte nur für richtige Antworten.

## Gemeinsam für alle 4
- Runde = 8 Aufgaben, 3 Antwort-Karten (gross, mit Bild), Myna liest Frage und Antworten vor.
- Antwort antippen **oder** sagen (Spracherkennung des Geräts, nur gegen die 3 Antworten geprüft).
- Fehler: sanftes «Hoppla», Tipp, nochmal – kein Verlieren. Mond-Taler für richtige Antworten.
- Alles in `config/spiele-ohne-ki.json` (DE/EN), Audios über `npm run audio`.

## 1. Tier-Rätsel (ab 4)
Myna beschreibt in 2 Sätzen ein Tier (Aussehen, Geräusch, Wohnort), das Kind wählt aus 3 Bildern; danach Tiergeräusch (eigene Sounds).
Inhalt (30 Tiere, 3 Stufen):
- Stufe 1 Bauernhof: Hund, Katze, Kuh, Pferd, Schwein, Schaf, Huhn, Ente, Ziege, Hase
- Stufe 2 Wald und Wiese: Fuchs, Igel, Eichhörnchen, Reh, Eule, Biene, Schnecke, Frosch, Marienkäfer, Specht
- Stufe 3 Zoo und Meer: Löwe, Elefant, Giraffe, Zebra, Affe, Pinguin, Wal, Delfin, Krokodil, Känguru
Beispiel: «Ich habe lange Ohren und hoppel gern über die Wiese. Ich mag Karotten. Wer bin ich?» → Hase / Igel / Ente

## 2. Farben finden (ab 3)
«Welche Farbe hat die Banane?» – 3 Farbkleckse; später umgekehrt «Was ist rot?» – 3 Bilder.
Inhalt: 10 Farben (rot, blau, gelb, grün, orange, lila, rosa, braun, schwarz, weiss) × je 4 Dinge = 40 Aufgaben
(z. B. rot: Erdbeere, Feuerwehrauto, Tomate, Marienkäfer · gelb: Banane, Sonne, Zitrone, Küken · grün: Frosch, Gurke, Blatt, Kaktus …)

## 3. Zählen im All (ab 4)
Sterne, Raketen, Planeten, Ufos erscheinen nacheinander (Myna zählt mit), Kind wählt die Zahl.
- Stufe 1: 1–5 · Stufe 2: 1–10 · Stufe 3 (ab 6): einfache Plus-Aufgaben bis 10 mit Bildern («3 Raketen und 2 Raketen»)
- 30 feste Aufgaben, zufällig gemischt; Zahlen-Audios 0–20 DE/EN.

## 4. Reim-Rakete (ab 5)
Myna sagt ein Wort, das Kind wählt aus 3 Bildern das Reimwort; die Rakete fliegt bei jedem Reim höher.
Inhalt: 25 Reimpaare DE (Maus–Haus, Hose–Rose, Kuchen–suchen, Tisch–Fisch, Hand–Sand, Bär–Meer, Schlange–Zange, Nase–Hase, Katze–Tatze, Biene–Schiene, Mond–Thron, Stern–gern, Ball–Stall, Igel–Spiegel, Topf–Kopf, Schnecke–Decke, Rabe–Gabe, Wal–Saal, Zug–Krug, Baum–Traum, Boot–Brot, Kuh–Schuh, Ring–Ding, Laus–raus) und 25 EN (cat–hat, dog–frog, bee–tree, …).
Ablenker: Wörter mit gleichem Anfangslaut (Maus → Haus / Mond / Mantel).

## Aufwand
Je Spiel ca. 1 Tag Bau + Audios automatisch. Reihenfolge-Vorschlag: Zählen im All → Farben → Tier-Rätsel → Reim-Rakete.
