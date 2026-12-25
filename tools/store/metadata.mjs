// Store-Metadaten für fastlane aus den Quellen im Repo erzeugen (store/store-texte.md, whats-new, Screenshots, Grafiken).
// node tools/store/metadata.mjs <build> <ausgabeordner> [--texte] [--bilder] [--grafik]
//   ohne Schalter: nur «Was ist neu». --texte: Name/Untertitel/Beschreibung/Stichwörter/Werbetext bzw. Titel/Kurz-/Langbeschreibung.
//   --bilder: Screenshots (iPhone 6.9″/6.5″, iPad 13″, Android Telefon/7″/10″). --grafik: Google Feature-Grafik + Icon (nur wenn geändert!).
// Datenschutz-, Inhalts-, Altersangaben und Kategorien werden NIE erzeugt → die Stores behalten die von Hand gesetzten Angaben.
import fs from "node:fs"; import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const [build, out = "fastlane-meta", ...flags] = process.argv.slice(2);
const TEXTE = flags.includes("--texte"), BILDER = flags.includes("--bilder"), GRAFIK = flags.includes("--grafik");
if (!build) { console.error("Aufruf: node tools/store/metadata.mjs <build> <ordner> [--texte] [--bilder] [--grafik]"); process.exit(1); }
const md = fs.readFileSync(path.join(root, "store/store-texte.md"), "utf8");
const sec = (start, stop) => { const a = md.indexOf(start); if (a < 0) throw new Error("Abschnitt fehlt: " + start); const b = md.indexOf(stop, a + start.length); return md.slice(a, b < 0 ? undefined : b); };
const feld = (s, label) => { const m = s.match(new RegExp("\\*\\*" + label.replace(/[()]/g, "\\$&") + "[^*]*\\*\\*\\s*(.+)")); return m ? m[1].trim() : ""; };
const block = (s, start, stop) => { const a = s.indexOf(start); if (a < 0) return ""; const b = s.indexOf(stop, a + start.length); return s.slice(a + start.length, b < 0 ? undefined : b).trim(); };
const plain = t => t.replace(/\*\*(.+?)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/\n{3,}/g, "\n\n").trim();
const L = {
  de: { s: sec("## Deutsch", "## English"), name: "App-Name", sub: "Untertitel", kurz: "Kurzbeschreibung", werbe: "Werbetext", stich: "Stichwörter", beschr: ["**Beschreibung:**", "**Bildunterschriften"], ios: "de-DE", and: "de-DE" },
  en: { s: sec("## English", "## Abo"), name: "App name", sub: "Subtitle", kurz: "Short description", werbe: "Promotional text", stich: "Keywords", beschr: ["**Description:**", "**Screenshot captions"], ios: "en-US", and: "en-US" }
};
const schreib = (f, t, max) => { if (max && [...t].length > max) { console.warn(`⚠ ${path.relative(out, f)}: ${[...t].length} > ${max} Zeichen – gekürzt`); t = [...t].slice(0, max).join(""); } fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t + "\n"); };
const kopier = (von, nach) => { fs.mkdirSync(path.dirname(nach), { recursive: true }); fs.copyFileSync(von, nach); };
const bilderIn = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => /\.(png|jpe?g)$/i.test(f)).sort().map(f => path.join(d, f)) : [];
const bericht = { build, texte: TEXTE, bilder: BILDER, grafik: GRAFIK, dateien: 0 };
for (const k of ["de", "en"]) { const c = L[k];
  const neu = fs.readFileSync(path.join(root, `store/whats-new-${k}.txt`), "utf8").trim();
  const iOS = path.join(out, "ios", c.ios), AND = path.join(out, "android", c.and);
  schreib(path.join(iOS, "release_notes.txt"), neu, 4000);
  schreib(path.join(AND, "changelogs", `${build}.txt`), neu, 500);
  if (TEXTE) {
    const beschr = plain(block(c.s, ...c.beschr));
    schreib(path.join(iOS, "name.txt"), feld(c.s, c.name), 30); schreib(path.join(iOS, "subtitle.txt"), feld(c.s, c.sub), 30);
    schreib(path.join(iOS, "promotional_text.txt"), feld(c.s, c.werbe), 170); schreib(path.join(iOS, "keywords.txt"), feld(c.s, c.stich), 100);
    schreib(path.join(iOS, "description.txt"), beschr, 4000);
    schreib(path.join(AND, "title.txt"), feld(c.s, c.name), 30); schreib(path.join(AND, "short_description.txt"), feld(c.s, c.kurz), 80);
    schreib(path.join(AND, "full_description.txt"), beschr, 4000);
  }
  if (BILDER) {
    let n = 0; for (const [dir, tag] of [["ios-6.9in", "a"], ["ios-6.5in", "b"], ["ipad-13in", "c"]]) for (const f of bilderIn(path.join(root, "store/screenshots", dir, k))) kopier(f, path.join(out, "screenshots", c.ios, `${tag}${String(++n).padStart(2, "0")}_${dir}${path.extname(f)}`));
    const gp = { "android-phone": "phoneScreenshots", "android-tablet-7in": "sevenInchScreenshots", "android-tablet-10in": "tenInchScreenshots" };
    for (const dir in gp) bilderIn(path.join(root, "store/screenshots", dir, k)).forEach((f, i) => kopier(f, path.join(AND, "images", gp[dir], `${i + 1}${path.extname(f)}`)));
  }
  if (GRAFIK) {
    const fg = path.join(root, `store/feature-graphic-${k}.png`); if (fs.existsSync(fg)) kopier(fg, path.join(AND, "images", "featureGraphic.png"));
    kopier(path.join(root, "store/icons/play-icon-512.png"), path.join(AND, "images", "icon.png"));
  }
}
const zaehl = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? zaehl(path.join(d, e.name)) : 1), 0) : 0;
bericht.dateien = zaehl(out); console.log(JSON.stringify(bericht));
