// MynaLingua – gemeinsame Sprachausgabe-Werkzeuge für die einmalige Audio-Erzeugung (läuft NUR auf dem eigenen Rechner).
// Anbieter: google (Chirp 3 HD), eleven (ElevenLabs), openai (gpt-4o-mini-tts).
// Schlüssel: aus Umgebungsvariable, sonst aus ~/.mynalingua-keys (Zeilen NAME=wert), sonst verdeckte Abfrage im Terminal.
// Die Schlüssel werden nie ins Repository oder in die App geschrieben.
import fs from "fs"; import os from "os"; import path from "path"; import readline from "readline"; import { execFileSync } from "child_process";

// Der Schlüssel «Luno Stimme» ist auf Webseiten von amjadm82-cloud.github.io beschränkt (Google Cloud → Credentials) – darum dieser Referer
export const REFERER = process.env.TTS_REFERER || "https://amjadm82-cloud.github.io/luno/";
export const KEYFILE = path.join(os.homedir(), ".mynalingua-keys");
export const KEYNAMES = { google: "GOOGLE_TTS_KEY", eleven: "ELEVENLABS_KEY", openai: "OPENAI_KEY" };

function readKeyFile() {
  try { return Object.fromEntries(fs.readFileSync(KEYFILE, "utf8").split(/\r?\n/).map(l => l.match(/^\s*([A-Z_]+)\s*=\s*(.+?)\s*$/)).filter(Boolean).map(m => [m[1], m[2]])); }
  catch { return {}; }
}
function askHidden(q) {
  return new Promise(res => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = s => { if (s.includes(q)) rl.output.write(s); };
    rl.question(q, a => { rl.close(); process.stdout.write("\n"); res(a.trim()); });
  });
}
/** Schlüssel holen; fragt verdeckt nach, wenn nicht gefunden. Leere Eingabe = Anbieter überspringen. Auf Wunsch in ~/.mynalingua-keys merken. */
export async function getKey(provider, { ask = true } = {}) {
  const name = KEYNAMES[provider]; const file = readKeyFile();
  if (process.env[name]) return process.env[name];
  if (file[name]) return file[name];
  if (!ask || !process.stdin.isTTY) return "";
  const k = await askHidden(`Schlüssel für ${provider} (${name}) einfügen – Enter = überspringen: `);
  if (k) { const lines = Object.entries({ ...file, [name]: k }).map(([a, b]) => `${a}=${b}`); fs.writeFileSync(KEYFILE, lines.join("\n") + "\n", { mode: 0o600 }); console.log(`  (gemerkt in ${KEYFILE}, nur auf diesem Rechner)`); }
  return k;
}

/* Stimmen und Stil: warm, fröhlich, langsam, deutlich, kindgerecht */
export const STYLE = "Warm, cheerful and friendly, like a kind kindergarten teacher talking to a 4-year-old child. Speak slowly and very clearly, with gentle enthusiasm. Pronounce every sound precisely.";
export const VOICES = {
  google: { de: { languageCode: "de-DE", name: process.env.GOOGLE_VOICE_DE || "de-DE-Chirp3-HD-Aoede" }, en: { languageCode: "en-GB", name: process.env.GOOGLE_VOICE_EN || "en-GB-Chirp3-HD-Aoede" } },
  eleven: { de: process.env.ELEVEN_VOICE || "XrExE9yKIg1WjnnlVkGX", en: process.env.ELEVEN_VOICE || "XrExE9yKIg1WjnnlVkGX" }, // «Matilda» (warm, freundlich), mehrsprachig
  openai: { de: process.env.OPENAI_VOICE || "coral", en: process.env.OPENAI_VOICE || "coral" },
};

/** Text (oder IPA-Laut) → MP3-Buffer. opts: {rate, ipa, satz} */
export async function synth(provider, key, lang, text, opts = {}) {
  const rate = opts.rate || (opts.satz ? 0.92 : 0.85);
  if (provider === "google") {
    const ipa = opts.ipa; const voice = ipa ? { languageCode: VOICES.google[lang].languageCode, name: lang === "de" ? (process.env.LAUT_VOICE || "de-DE-Neural2-G") : (process.env.LAUT_VOICE || "en-GB-Neural2-A") } : VOICES.google[lang];
    /* Laut genau EINMAL, kurz und klar: IPA ohne Dehnung, keine «slow»-Prosodie (die dehnt zu «sss»), kleine Pause davor/danach */
    const input = ipa ? { ssml: `<speak><break time="120ms"/><phoneme alphabet="ipa" ph="${ipa}">${text}</phoneme><break time="120ms"/></speak>` } : { text };
    const voice2 = opts.voice ? { languageCode: VOICES.google[lang].languageCode, name: opts.voice } : null;
    const r = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize?key=" + key, { method: "POST", headers: { "Content-Type": "application/json", Referer: REFERER },
      body: JSON.stringify({ input, voice: ipa ? voice : (voice2 || voice), audioConfig: { audioEncoding: "MP3", speakingRate: rate, sampleRateHertz: 24000 } }) });
    if (!r.ok) throw new Error(`google ${r.status} ${(await r.text()).slice(0, 200)}`);
    return Buffer.from((await r.json()).audioContent, "base64");
  }
  if (provider === "eleven") {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICES.eleven[lang]}?output_format=mp3_44100_64`, { method: "POST",
      headers: { "Content-Type": "application/json", "xi-api-key": key },
      body: JSON.stringify({ text, model_id: "eleven_multilingual_v2", language_code: lang, voice_settings: { stability: 0.6, similarity_boost: 0.8, style: 0.35, speed: Math.max(0.7, rate) } }) });
    if (!r.ok) throw new Error(`eleven ${r.status} ${(await r.text()).slice(0, 200)}`);
    return Buffer.from(await r.arrayBuffer());
  }
  if (provider === "openai") {
    const lng = lang === "de" ? "Speak in standard German (Hochdeutsch)." : "Speak in clear British English.";
    const r = await fetch("https://api.openai.com/v1/audio/speech", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
      body: JSON.stringify({ model: "gpt-4o-mini-tts", voice: VOICES.openai[lang], input: text, instructions: STYLE + " " + lng + (opts.ipa ? ` Say only the isolated speech sound /${opts.ipa}/, not a letter name.` : ""), response_format: "mp3", speed: rate }) });
    if (!r.ok) throw new Error(`openai ${r.status} ${(await r.text()).slice(0, 200)}`);
    return Buffer.from(await r.arrayBuffer());
  }
  throw new Error("unbekannter Anbieter " + provider);
}

/* ffmpeg: zuerst das System-ffmpeg, sonst ffmpeg-static (kommt mit «npm install» in tools/audio) */
let FF = null;
export async function ffmpeg() {
  if (FF !== null) return FF;
  try { execFileSync("ffmpeg", ["-version"], { stdio: "ignore" }); return (FF = "ffmpeg"); } catch {}
  try { const m = await import("ffmpeg-static"); return (FF = m.default || ""); } catch { return (FF = ""); }
}
/** Lautstärke-Ausgleich (EBU R128, −16 LUFS), Stille am Anfang/Ende weg, kurze weiche Ränder (kein Knacksen), mono, 24 kHz, MP3 64 kbit/s */
export async function normalize(inFile, outFile) {
  const ff = await ffmpeg(); if (!ff) { fs.copyFileSync(inFile, outFile); return false; }
  const af = [
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03",
    "areverse", "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06", "areverse",
    "loudnorm=I=-16:TP=-1.5:LRA=11",
    "afade=t=in:d=0.012", "areverse", "afade=t=in:d=0.025", "areverse",
    "adelay=40", "apad=pad_dur=0.08",
  ].join(",");
  execFileSync(ff, ["-y", "-loglevel", "error", "-i", inFile, "-af", af, "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "64k", outFile]);
  return true;
}
/** Mehrere MP3 mit Pausen zu einer Hörprobe zusammenfügen */
export async function concat(files, outFile, pause = 0.7) {
  const ff = await ffmpeg(); if (!ff) return false;
  const args = ["-y", "-loglevel", "error"]; files.forEach(f => args.push("-i", f));
  const parts = files.map((_, i) => `[${i}:a]aresample=24000,aformat=channel_layouts=mono,apad=pad_dur=${pause}[a${i}]`).join(";");
  const filt = parts + ";" + files.map((_, i) => `[a${i}]`).join("") + `concat=n=${files.length}:v=0:a=1[out]`;
  execFileSync(ff, [...args, "-filter_complex", filt, "-map", "[out]", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "64k", outFile]);
  return true;
}
