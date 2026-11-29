// MynaLingua – Hörproben für die Stimmenwahl (Teil A1).
// Je Anbieter und Sprache EINE Datei: dieselben 10 Wörter + 3 Myna-Sätze + 4 Laute.
// Ausführen (auf dem eigenen Mac, im Ordner tools/audio):   npm install   und dann   npm run stimmproben
// Ergebnis: store/stimmproben/Stimme-A-de.mp3 … Stimme-C-en.mp3 (blind, damit die Kinder unvoreingenommen wählen)
//           und store/stimmproben/zuordnung.md (welche Stimme welcher Anbieter ist).
import fs from "fs"; import os from "os"; import path from "path"; import vm from "vm"; import { fileURLToPath } from "url";
import { getKey, synth, normalize, concat, ffmpeg, VOICES } from "./tts.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(root, "store/stimmproben"); fs.mkdirSync(OUT, { recursive: true });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "myna-proben-"));

const PROBE = {
  de: { words: ["Mama", "Hund", "Katze", "Apfel", "Sonne", "Fisch", "Banane", "Pferd", "Schmetterling", "Eichhörnchen"],
        sents: ["Super gemacht! Du hast das Wort gefunden!", "Hör gut zu. Welcher Laut ist das?", "Du hast einen Wunsch frei!"],
        laute: ["M", "SCH", "EI", "AU"] },
  en: { words: ["Mum", "dog", "cat", "apple", "sun", "fish", "banana", "horse", "butterfly", "squirrel"],
        sents: ["Well done! You found the word!", "Listen carefully. Which sound is that?", "You have a wish!"],
        laute: ["M", "SH", "CH", "EE"] },
};
const ctx = { window: {}, console }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(root, "js/laute.js"), "utf8"), ctx);
const LAUT = { de: ctx.window.Laut.DE, en: ctx.window.Laut.EN };

/* Nur Google (Chirp 3 HD): drei verschiedene Stimmen zum Vergleichen (Umgebungsvariable PROBEN_ANBIETER=alle für ElevenLabs/OpenAI) */
const G3 = (process.env.PROBEN_STIMMEN || "Leda,Aoede,Puck").split(",");
const PROVIDERS = process.env.PROBEN_ANBIETER === "alle" ? [["A", "google"], ["B", "eleven"], ["C", "openai"]] : G3.map((v, i) => ["ABC"[i], "google", v]);
const NAMES = { google: "Google Chirp 3 HD", eleven: "ElevenLabs (Multilingual v2)", openai: "OpenAI gpt-4o-mini-tts" };
if (!(await ffmpeg())) console.log("Hinweis: ffmpeg fehlt – bitte zuerst «npm install» in tools/audio ausführen (Lautstärke-Ausgleich und Zusammenfügen).");

const done = [];
for (const [letter, p, gv] of PROVIDERS) {
  const key = await getKey(p); if (!key) { console.log(`– ${NAMES[p]} übersprungen (kein Schlüssel)`); continue; }
  for (const lang of ["de", "en"]) {
    const files = []; let n = 0;
    const voice = gv ? `${lang === "de" ? "de-DE" : "en-GB"}-Chirp3-HD-${gv}` : null;
    const add = async (text, opts) => { if (voice) opts = { ...opts, voice }; const raw = path.join(TMP, `${p}-${lang}-${n}.raw.mp3`), out = path.join(TMP, `${p}-${lang}-${n++}.mp3`);
      fs.writeFileSync(raw, await synth(p, key, lang, text, opts)); await normalize(raw, out); files.push(out); };
    try {
      for (const w of PROBE[lang].words) await add(w, {});
      for (const s of PROBE[lang].sents) await add(s, { satz: true });
      for (const k of PROBE[lang].laute) { const [say, ipa] = LAUT[lang][k] || [k]; await add(say, { ipa, rate: 0.8 }); }
      const target = path.join(OUT, `Stimme-${letter}-${lang}.mp3`);
      if (!(await concat(files, target))) fs.copyFileSync(files[0], target);
      console.log("✓", path.relative(root, target)); done.push([letter, p, lang, voice]);
    } catch (e) { console.error(`✗ ${NAMES[p]} ${lang}:`, e.message); }
  }
}
const md = ["# Stimmproben – Zuordnung", "", "Erst anhören und wählen, dann hier nachschauen (blinder Vergleich).", "",
  "| Datei | Anbieter | Stimme |", "|---|---|---|",
  ...done.map(([l, p, lang, v]) => `| Stimme-${l}-${lang}.mp3 | ${NAMES[p]} | ${v || (p === "google" ? VOICES.google[lang].name : VOICES[p][lang])} |`),
  "", "Inhalt jeder Probe: 10 Wörter, 3 Myna-Sätze, 4 Laute (DE: M, Sch, Ei, Au · EN: m, sh, ch, ee).", ""];
fs.writeFileSync(path.join(OUT, "zuordnung.md"), md.join("\n"));
fs.rmSync(TMP, { recursive: true, force: true });
console.log(done.length ? `\nFertig: ${done.length} Hörproben in store/stimmproben/` : "\nKeine Hörprobe erzeugt.");
