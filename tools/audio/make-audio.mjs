// MynaLingua – ALLE Sprach-Audiodateien in Studio-Qualität vorab erzeugen (Google Chirp 3 HD) – Teil A2
// Läuft auf GitHub (Actions → «Audio» → auftrag = audio) mit dem Secret GOOGLE_TTS_KEY, oder lokal: GOOGLE_TTS_KEY=… node make-audio.mjs
// Erzeugt nur, was noch FEHLT (neue Wörter/Sätze → einfach nochmal laufen lassen). «--nur-liste» zeigt nur, was fehlt.
// Inhalt: alle Wörter und Sätze aller Stufen, alle Laute einzeln (IPA), alle Buchstabennamen, alle Länder + Hauptstädte,
//         alle festen Myna-Sätze aus dem Code (sayChunk/speak/say …) und aus config/wuensche.json – DE und EN.
// Ergebnis: audio/<sprache>/<name>.mp3 (mono, 24 kHz, 48 kbit/s, gleich laut, ohne Stille am Rand) + audio/manifest-<sprache>.json
//           store/laute-pruefen.md (alle Laute zum Abhören)
import fs from "fs"; import os from "os"; import path from "path"; import vm from "vm"; import crypto from "crypto"; import { fileURLToPath } from "url";
import { getKey, synth, normalize } from "./tts.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ONLY_LIST = process.argv.includes("--nur-liste");
const STIMME = process.env.STIMME || "Aoede";
const LANGS = (process.env.SPRACHEN || "de,en").split(",");
const rd = f => fs.readFileSync(path.join(root, f), "utf8");
const anorm = t => String(t).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "").replace(/\s+/g, " ").trim();
const slug = t => anorm(t).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "x";
const fileFor = (lang, text) => `audio/${lang}/${slug(text)}-${crypto.createHash("sha1").update(anorm(text)).digest("hex").slice(0, 6)}.mp3`;

/* ---------- Texte sammeln ---------- */
function i18n(lang) { if (lang === "de") return s => s;
  const ui = JSON.parse(rd(`i18n/ui-${lang}.json`)); const d = {}; for (const k in ui) if (k[0] !== "_" && typeof ui[k] === "string" && ui[k] !== k) d[k] = ui[k];
  const ks = Object.keys(d).sort((a, b) => b.length - a.length), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = ks.length ? new RegExp("(^|[^\\p{L}\\p{N}]|(?=[^\\p{L}\\p{N}]))(" + ks.map(esc).join("|") + ")(?=$|[^\\p{L}\\p{N}])", "gu") : null;
  return s => { s = String(s); const tr = s.trim(); if (Object.prototype.hasOwnProperty.call(d, tr)) return s.replace(tr, () => d[tr]); return re ? s.replace(re, (m, pre, k) => pre + d[k]) : s; }; }
/* wie clean() im Spiel: Emojis weg, «Myna» auf Deutsch «Maina» gesprochen */
const clean = (lang, t) => { t = String(t).replace(/[\u{1F300}-\u{1FAFF}☀-➿️]/gu, ""); if (lang === "de") t = t.replace(/\bMyna\b/g, "Maina"); return t.trim(); };
/* Sätze werden im Spiel an Satzzeichen geteilt, wenn es keine Datei für den ganzen Satz gibt → beides erzeugen */
const pieces = t => String(t).split(/(?<=[.!?…:])\s+|\s+[–—-]\s+|,\s+/).map(x => x.trim()).filter(x => /\p{L}{2}/u.test(x));

/* feste Myna-Sätze aus dem Code: alle Text-Bausteine in sayChunk( … ), speak( … ), say( … ), Laut-Hilfen */
function codePhrases() { const out = new Set(); const files = ["index.html", ...fs.readdirSync(path.join(root, "js")).filter(f => f.endsWith(".js")).map(f => "js/" + f)];
  for (const f of files) { const s = rd(f); const re = /\b(\w*[sS]ay\w*|speak\w*|sagen)\(|\bconst [A-Z_]{3,}\s*=\s*(?=["'`])/g; let m;
    while ((m = re.exec(s))) { let i = m.index + m[0].length, depth = 1, q = null, cur = "", lits = []; if (!m[0].endsWith("(")) { /* Konstante: nur das eine Literal */ const qq = s[i]; const e = s.indexOf(qq, i + 1); if (e > i) { const l = s.slice(i + 1, e); if (/\p{L}{2}/u.test(l) && /\s/.test(l) && l.length < 1200) out.add(l); } continue; }
      for (; i < s.length && depth > 0 && i - m.index < 1200; i++) { const c = s[i];
        if (q) { if (c === "\\") { cur += s[++i]; continue; } if (c === q) { lits.push(cur); cur = ""; q = null; } else cur += c; continue; }
        if (c === '"' || c === "'" || c === "`") { q = c; continue; } if (c === "(") depth++; else if (c === ")") depth--; }
      for (let l of lits) { if (m[1] && /^banner|^msg$/.test(m[1])) l = l.replace(/<br>|<small>|<\/small>|<b>|<\/b>/g, " ").replace(/<[^>]*>/g, " "); if (/\p{L}{2}/u.test(l) && !/[<>{}=;]|^\s*(https?:|audio\/|vendor\/|#|\.[\w-])/.test(l) && l.length < 1200) out.add(l.replace(/\$\{[^}]*\}/g, " ").trim()); } } }
  return [...out]; }
/* Sätze mit Platzhaltern: {n}/{max}/{left}… → Varianten mit Zahlen; {x}/{name}/{taler}… → in Teile getrennt (der Rest wird zur Laufzeit zusammengesetzt) */
const NUMV = { left: [1, 2, 3, 4, 5], max: [250, 1000], gmax: [1000] };
function expand(str) { str = String(str); if (!/\{\w+\}/.test(str)) return [str]; let vs = [str];
  if (/W(ö|oe)rt|word/i.test(str) && str.includes("{n}")) vs = [1, 2, 3, 4, 5].map(n => str.split("{n}").join(String(n)));
  for (const k of Object.keys(NUMV)) if (str.includes("{" + k + "}")) vs = vs.flatMap(v => NUMV[k].map(n => v.split("{" + k + "}").join(String(n))));
  const out = []; for (const v of vs) { const parts = v.replace(/\b1 Wörter\b/g, "1 Wort").replace(/\b1 more words\b/g, "1 more word").split(/\{\w+\}/).map(x => x.replace(/^[\s,!?.:;–-]+|[\s,]+$/g, "")).filter(x => /\p{L}{2}/u.test(x)); out.push(...parts); } return [...new Set(out)]; }
function talkPhrases() { try { const g = JSON.parse(rd("config/myna-gespraech.json")); const o = []; (function walk(n, k) { if (typeof n === "string") { if (/\p{L}{2}/u.test(n) && n.length < 300 && /^(de|en)$/.test(k)) o.push(...expand(n)); } else if (Array.isArray(n)) { if (!/^(de|en)$/.test(k)) n.forEach(x => walk(x, k)); } else if (n && typeof n === "object") for (const kk in n) if (!/^(_info|ortWoerter|id|spiel|ort)$/.test(kk)) walk(n[kk], kk); })(g, ""); return o; } catch { return []; } }
function wishPhrases() { try { const w = JSON.parse(rd("config/wuensche.json")); const o = []; (function walk(n) { if (typeof n === "string") { if (/\p{L}{3}/u.test(n) && n.length < 300 && !/^[a-z_]+$/.test(n)) o.push(...expand(n)); } else if (n && typeof n === "object") for (const k in n) if (!/^(id|key|stichwoerter|keywords|emoji|_info)$/i.test(k)) walk(n[k]); })(w.saetze || w); return o; } catch { return []; } }

function collect(lang) { const T = i18n(lang), W = JSON.parse(rd(`i18n/words-${lang}.json`)), items = new Map();
  const add = (text, kind, opts = {}) => { text = clean(lang, text); if (!text || !/\p{L}/u.test(text)) return; const k = anorm(text); if (!k || items.has(k)) return; items.set(k, { text, kind, ...opts }); };
  try { const X = JSON.parse(rd("config/audio-extra.json")); for (const t of (X[lang] || [])) add(t, "myna"); } catch {} // Zusatz-Sätze (z. B. Lese-Rallye «wie»)
  const E = (W.LERNPLAN && W.LERNPLAN.eintraege) || [];
  for (const e of E) { if (e.stufe === 0) continue; add(e.w, e.satz ? "satz" : "wort", { satz: !!e.satz }); if (e.satz) pieces(e.w).forEach(p => add(p, "satz", { satz: true })); }
  for (const w of [...(W.WORDS_SHORT || []), ...(W.WORDS_LONG || [])]) add(w, "wort");
  for (const k in (W.DE_LETTER || {})) add(W.DE_LETTER[k], "buchstabe");
  for (const k in (W.DE_WIE || {})) add(W.DE_WIE[k], "wort");
  try { const L = JSON.parse(rd("config/laender.json")).laender; for (const c of L) { const de = lang === "de";
      add(de ? c.de : c.en, "land"); add(de ? c.sayDe : c.sayEn, "land"); add((de ? c.sayDe : c.sayEn) + "?", "land"); add((de ? c.sayDe : c.sayEn) + ".", "land");
      add(de ? c.capDe : c.capEn, "stadt"); add((de ? c.capDe : c.capEn) + ".", "stadt"); add(de ? c.kontDe : c.kontEn, "land"); } } catch {}
  const isEN = s => !/[äöüßÄÖÜ]/.test(s) && /\b(the|you|your|press|which|this|is|are|and|for|yes|let's|well|great|one|play|now|countries|capital)\b/i.test(s) && !/\b(der|die|das|und|ist|du|ich|nicht|ein|eine|mit|zu)\b/i.test(s);
  /* Myna-Gespräch: die richtige Sprache direkt aus der Datei */
  { const g = (() => { try { return JSON.parse(rd("config/myna-gespraech.json")); } catch { return null; } })(); if (g) (function walk(n) { if (n && typeof n === "object" && !Array.isArray(n)) { if (typeof n.de === "string" && typeof n.en === "string") { for (const t of expand(n[lang])) { add(t, "myna", { satz: true }); pieces(t).forEach(x => add(x, "myna", { satz: true })); } return; } for (const k in n) if (!/^(_info|ortWoerter)$/.test(k)) walk(n[k]); } else if (Array.isArray(n)) n.forEach(walk); })(g); }
  /* Wunsch-Sätze ebenfalls direkt je Sprache */
  { try { const w = JSON.parse(rd("config/wuensche.json")); for (const k in (w.saetze || {})) for (const t of expand(w.saetze[k][lang])) { add(t, "myna", { satz: true }); pieces(t).forEach(x => add(x, "myna", { satz: true })); } } catch {} }
  for (const p0 of [...codePhrases()]) { const p = p0.replace(/^[\s.,!?:;…–-]+/, ""); const en = isEN(p); if (lang === "de" && en) continue; const t = en ? p : T(p); if (lang === "en" && !en && t === p) continue; add(t, "myna", { satz: true }); pieces(t).forEach(x => add(x, "myna", { satz: true })); }
  /* Laden-Sachen (Autos, Extras) und Wünsche – Namen auch als Frage («Helm?») */
  const names = [...rd("index.html").matchAll(/\b\w+:\{n:"([^"]+)",e:"/g), ...rd("js/figur.js").matchAll(/\b\w+:\{n:"([^"]+)",e:"/g)].map(m => m[1]);
  try { const w = JSON.parse(rd("config/wuensche.json")); for (const x of [...(w.klein || []), ...(w.gross || [])]) names.push(lang === "de" ? x.de : x.en); } catch {}
  for (const n of names) { const t = lang === "de" ? n : T(n); add(t, "laden"); add(t + "?", "laden"); }
  for (let d = 1; d <= 4; d++) { add(lang === "de" ? `Tag ${d}!` : `Day ${d}!`, "myna"); add(lang === "de" ? `Stufe ${d} ist offen!` : `Level ${d} is open!`, "myna"); }
  /* Zahlen 0–20 und Countdown */
  for (let i = 0; i <= 20; i++) add(lang === "de" ? ["null","eins","zwei","drei","vier","fünf","sechs","sieben","acht","neun","zehn","elf","zwölf","dreizehn","vierzehn","fünfzehn","sechzehn","siebzehn","achtzehn","neunzehn","zwanzig"][i] : ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"][i], "zahl");
  return items; }

/* Laute (Lautieren) – je Laut eine Datei über IPA, Dateiname wie js/laute.js erwartet */
function laute(lang) { const ctx = { window: {}, console }; vm.createContext(ctx); vm.runInContext(rd("js/laute.js"), ctx); const L = ctx.window.Laut;
  return Object.entries(lang === "en" ? L.EN : L.DE).map(([k, [say, ipa]]) => ({ k, say, ipa, file: `audio/${lang}/${L.file(k)}.mp3` })); }

/* ---------- erzeugen ---------- */
const key = ONLY_LIST ? "" : await getKey("google"); if (!ONLY_LIST && !key) { console.error("GOOGLE_TTS_KEY fehlt."); process.exit(1); }
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "myna-audio-")); let made = 0, failed = 0, chars = 0; const lautRows = [];
async function make(lang, text, rel, opts) { const out = path.join(root, rel); if (fs.existsSync(out)) return true; chars += text.length; if (ONLY_LIST) { console.log("fehlt:", lang, text); return false; }
  for (let tries = 0; tries < 3; tries++) { try { const raw = path.join(TMP, "r.mp3"); fs.writeFileSync(raw, await synth("google", key, lang, text, opts)); fs.mkdirSync(path.dirname(out), { recursive: true }); await normalize(raw, out); made++; if (made % 50 === 0) console.log("…", made, "Dateien"); return true; }
    catch (e) { if (tries === 2) { failed++; console.error("✗", lang, text, e.message); } else await new Promise(r => setTimeout(r, 1500 * (tries + 1))); } } return false; }
for (const lang of LANGS) {
  const voice = `${lang === "de" ? "de-DE" : "en-GB"}-Chirp3-HD-${STIMME}`; const man = {}, items = collect(lang);
  for (const [k, it] of items) { const rel = fileFor(lang, it.text); if (await make(lang, it.text, rel, { voice, satz: it.satz })) man[k] = rel; }
  const lt = laute(lang); man.__laute = [];
  for (const l of lt) { /* Laute: IPA mit einer Neural2-Stimme (Chirp kann keine Lautschrift); Ersatz: Text */
    let ok = await make(lang, l.say, l.file, { ipa: l.ipa, rate: .8 }); if (!ok && !ONLY_LIST) ok = await make(lang, l.say, l.file, { rate: .8, voice });
    if (ok) { man.__laute.push(l.file); const k = anorm(l.say); if (k && !man[k]) man[k] = l.file; } lautRows.push(`| ${lang.toUpperCase()} | ${l.k} | «${l.say}» | /${l.ipa}/ | ${l.file.split("/").pop()} | ☐ |`); }
  man.__stimme = voice; man.__erzeugt = new Date().toISOString().slice(0, 10);
  if (!ONLY_LIST) fs.writeFileSync(path.join(root, `audio/manifest-${lang}.json`), JSON.stringify(man));
  console.log(`${lang}: ${Object.keys(man).length - 3} Texte, ${man.__laute.length} Laute`); }
/* Hörprobe: vor jedem Laut die Ansage des Buchstabens («Buchstabe M.»), dann der Laut EINMAL */
if (!ONLY_LIST) { const { concat } = await import("./tts.mjs");
  for (const lang of LANGS) { const files = []; const voice = `${lang === "de" ? "de-DE" : "en-GB"}-Chirp3-HD-${STIMME}`;
    for (const l of laute(lang)) { const lf = path.join(root, l.file); if (!fs.existsSync(lf)) continue; const ann = path.join(TMP, `ann-${lang}-${l.k}.mp3`);
      const txt = (lang === "de" ? "Buchstabe " : "Letter ") + l.k + ".";
      try { if (!fs.existsSync(ann)) { const raw = path.join(TMP, "a.mp3"); fs.writeFileSync(raw, await synth("google", key, lang, txt, { voice, satz: true })); await normalize(raw, ann); } files.push(ann, lf); } catch (e) { console.error("Ansage", l.k, e.message); } }
    if (files.length) { try { await concat(files, path.join(root, `store/laute-alle-${lang}.mp3`), 0.6); console.log("Hörprobe", lang, files.length / 2, "Laute"); } catch (e) { console.error("Hörprobe", e.message); } } } }
if (!ONLY_LIST) fs.writeFileSync(path.join(root, "store/laute-pruefen.md"), ["# Laute zum Abhören – jeder Laut genau EINMAL", "",
  "Am einfachsten: `store/laute-alle-de.mp3` und `store/laute-alle-en.mp3` (alle Laute in der Reihenfolge der Tabelle, vor jedem Laut die Ansage «Buchstabe M.», danach der Laut einmal, kurz und klar). Ryan: falsche Laute bitte melden. Oder jeden Laut einzeln anhören (Ordner `audio/de` bzw. `audio/en`). Klingt einer falsch: in `js/laute.js` die Lautschrift (IPA) anpassen, die Datei löschen und auf GitHub «Audio» (auftrag = audio) nochmal starten – es wird nur die fehlende Datei neu erzeugt.", "",
  "| Sprache | Laut | Ersatztext | Lautschrift | Datei | ok? |", "|---|---|---|---|---|---|", ...lautRows, ""].join("\n"));
fs.rmSync(TMP, { recursive: true, force: true });
console.log(`Fertig: ${made} neue Dateien, ${failed} Fehler, ${chars} Zeichen${ONLY_LIST ? " (würden erzeugt)" : ""}`);
if (failed) process.exitCode = 1;
