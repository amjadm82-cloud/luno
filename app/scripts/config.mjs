// MynaLingua – Konfiguration aus GitHub-Secrets zusammenführen (nie im Repository)
//   MYNA_FIREBASE_JSON   = Firebase-Web-Config {apiKey, authDomain, projectId, appId, messagingSenderId, storageBucket}
//   MYNA_REVENUECAT_JSON = {"ios":"appl_…","android":"goog_…","web":"rcb_…"}
//   MYNA_CONFIG_JSON     = alles in einem (Alternative); die Einzel-Secrets haben Vorrang
// Fehlt etwas, wird trotzdem gebaut (Test-Build) – mit klarer Warnung im Protokoll.
import fs from "fs";
export const FIREBASE_PROJECT = "mynalingua-eeba3";
export const FIREBASE_DEFAULTS = { projectId: FIREBASE_PROJECT, authDomain: FIREBASE_PROJECT + ".firebaseapp.com", storageBucket: FIREBASE_PROJECT + ".firebasestorage.app", messagingSenderId: "466179707588" };
// Öffentliche RevenueCat-SDK-Schlüssel (public keys, dürfen in die App). Secrets haben Vorrang.
export const REVENUECAT_PUBLIC = { android: "goog_RiEteypbfyomuTHExiZvwRNiRpT" };
const gh = !!process.env.GITHUB_ACTIONS;
export const warn = m => console.log(gh ? `::warning title=MynaLingua::${m}` : `WARNUNG: ${m}`);
const parse = (name, txt) => { if (!txt || !String(txt).trim()) return null; try { return JSON.parse(txt); } catch (e) { warn(`${name} ist kein gültiges JSON – wird ignoriert (${e.message})`); return null; } };
export function buildConfig({ fileFallback } = {}) {
  const base = parse("MYNA_CONFIG_JSON", process.env.MYNA_CONFIG_JSON) || (fileFallback && fs.existsSync(fileFallback) ? parse(fileFallback, fs.readFileSync(fileFallback, "utf8")) : null) || {};
  const fb = parse("MYNA_FIREBASE_JSON", process.env.MYNA_FIREBASE_JSON), rc = parse("MYNA_REVENUECAT_JSON", process.env.MYNA_REVENUECAT_JSON);
  const cfg = { ...base };
  if (fb) cfg.firebase = { ...(base.firebase || {}), ...fb };
  const voll = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v && String(v).trim())); // leere Werte ("android": "") überschreiben nichts
  cfg.revenuecat = { ...REVENUECAT_PUBLIC, ...voll(base.revenuecat), ...voll(rc) };
  if (cfg.firebase) cfg.firebase = { ...FIREBASE_DEFAULTS, ...cfg.firebase };
  const missing = [];
  if (!cfg.firebase || !cfg.firebase.apiKey || !cfg.firebase.appId) { missing.push("Firebase (MYNA_FIREBASE_JSON)"); if (cfg.firebase && !cfg.firebase.apiKey) delete cfg.firebase; }
  else if (cfg.firebase.projectId !== FIREBASE_PROJECT) warn(`Firebase-Projekt ist «${cfg.firebase.projectId}», erwartet «${FIREBASE_PROJECT}».`);
  if (!cfg.revenuecat || !cfg.revenuecat.ios) missing.push("RevenueCat iOS-Schlüssel (MYNA_REVENUECAT_JSON → ios)");
  if (!cfg.revenuecat || !cfg.revenuecat.android) missing.push("RevenueCat Android-Schlüssel (MYNA_REVENUECAT_JSON → android)");
  for (const m of missing) warn(`${m} fehlt – Test-Build: Konto/Abo bleiben in diesem Build ausgeschaltet.`);
  return { cfg, missing, ok: missing.length === 0 };
}
