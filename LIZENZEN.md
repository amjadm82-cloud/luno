# Lizenzen – 3D-Modelle und Texturen

Stand 18.12.2026 (Nachtrag «Skate-Strasse + Skateshop super realistisch», Wunsch Adam)

| Teil | Herkunft | Lizenz |
|---|---|---|
| Skate-Strasse: Häuser, Fassaden, Dächer, Balkone, Markisen, Läden mit Fantasie-Namen | selbst gebaut im Code (`js/skate-real.js`), Texturen zur Laufzeit gezeichnet | eigenes Werk (MynaLingua / Medisonia GmbH) |
| Asphalt, Gehweg, Randstein, Zebrastreifen, Gullydeckel, Backstein, Putz, Holz, Ziegel, Laub, Rinde | zur Laufzeit gezeichnete Canvas-Texturen | eigenes Werk |
| Laternen, Ampeln, Verkehrsschilder, Bänke, Bäume, Hecken, Briefkästen, Rails, Ledges, Rampen | selbst gebaut (three.js-Grundformen) | eigenes Werk |
| Himmel, Sonne, Wolken, Lichtflecken | selbst gebaut | eigenes Werk |
| Skateboard (Kicktails, Griptape, Achsen, Rollen) | selbst gebaut | eigenes Werk |
| Skateshop innen: Backstein, Board-Halterungen, Spotlights, Kleiderständer, Kasse mit Bildschirm, Poster, Mini-Rampe | selbst gebaut, Poster-Motive selbst gezeichnet | eigenes Werk |
| three.js (`vendor/three.min.js`) | three.js | MIT |

## Nachtrag 25.12.2026 (Version 1.0.4): Figur und Hund mit Skelett, Musik und Geräusche

| Teil | Herkunft | Lizenz |
|---|---|---|
| Spielfigur: Netz und Skelett «characterMedium» (alle Kinder-Figuren und Nebenfiguren) | Kenney, Paket «Animated Characters» (kenney.nl) – bezogen aus der CC0-Sammlung pmndrs/market-assets (`skater-male`), Kopie in `tools/modelle/quelle/kenney-animated-characters/` | CC0 1.0 (gemeinfrei, keine Namensnennung nötig) |
| Hund: Shiba «Dogue» (Netz) | Reuben Sotomayor und Alejandro León (Spline) – bezogen aus pmndrs/market-assets (`dogue`), Kopie in `tools/modelle/quelle/spline-dogue/` | CC0 1.0 |
| Kleidung, Gesichter, Haare und Motive der Figuren (Stern, Rakete, Herz, Rückennummer) | zur Laufzeit gemalt (`js/figur3d.js`); die Texturen der Vorlage werden NICHT verwendet | eigenes Werk (MynaLingua / Medisonia GmbH) |
| Skelett des Hundes, Fell-Farben, alle Bewegungen von Figur und Hund (Laufen, Winken, Jubeln, Tanzen, Sitzen, Schwanzwedeln) | selbst gebaut (`tools/modelle/build.mjs`, `js/figur3d.js`) | eigenes Werk |
| Musik (7 eigene Melodien) und alle Geräusche (Hüpfen, Schritte, Wuff, Jubel, Fanfare …) | im Code erzeugt (`js/klang.js`), eigene Kompositionen – keine Aufnahmen, keine bekannten Lieder | eigenes Werk |
| Geschenk, Lichtstrahl, Konfetti | selbst gebaut | eigenes Werk |

Umwandlung der Modelle: `cd tools/modelle && npm install && node build.mjs` → `js/modelle.js`.
Weiterhin keine echten Marken, Logos oder Personen. Motive sind fröhlich – nichts Gruseliges (keine Totenköpfe, keine Waffen).

## Nachtrag 26.12.2026 (Version 1.0.5): wieder die eigene runde Figur

| Teil | Herkunft | Lizenz |
|---|---|---|
| Spielfigur (Spieler, Nebenfiguren, Läufer, Rennen, Skate, «Meine Figur») | wieder die eigene, aus Grundformen gebaute Figur von 1.0.3 (`js/figur.js`, rundes Gesicht) – Wunsch Ryan | eigenes Werk (MynaLingua / Medisonia GmbH) |
| Kenney-Netz «characterMedium» | liegt weiter im Paket (`js/modelle.js`), wird aber NICHT mehr angezeigt – nur noch hinter dem Entwickler-Schalter `window.MYNA_FIGUR_NEU=true` | CC0 1.0 |
| Hund (Netz «Dogue», eigenes Skelett und Bewegungen), Musik und Geräusche | unverändert wie in 1.0.4 | CC0 1.0 bzw. eigenes Werk |

Stand 18.12.2026: Keine fremden 3D-Modelle und keine echten Marken oder Logos.
Fertige CC0-Modelle (Kenney, Quaternius, Poly Haven) waren beim Bauen nicht herunterladbar, weil die Seiten gesperrt waren. Kommen später solche Modelle dazu, werden sie hier mit Quelle und Lizenz (CC0) eingetragen.
