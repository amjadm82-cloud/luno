// Baut app/www aus der Web-Version (eine Code-Basis): Store-Modus an, alle Dateien lokal (offline)
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here=path.dirname(fileURLToPath(import.meta.url)), root=path.resolve(here,"../.."), www=path.resolve(here,"../www");
fs.rmSync(www,{recursive:true,force:true}); fs.mkdirSync(www,{recursive:true});
let html=fs.readFileSync(path.join(root,"index.html"),"utf8");
html=html.replace("<head>",'<head>\n<script>window.MYNA_STORE=true;</script>');
{ const pkg=JSON.parse(fs.readFileSync(path.join(root,"app","package.json"),"utf8")); html=html.replace(/(<meta name="myna-version" content=")([^"·]*)/,(m,a)=>a+pkg.version+" "); } // App zeigt die Store-Version
fs.writeFileSync(path.join(www,"index.html"),html);
for(const d of ["i18n","vendor","js","config","audio","logo"]) if(fs.existsSync(path.join(root,d))) fs.cpSync(path.join(root,d),path.join(www,d),{recursive:true});
// Zugangsdaten (Firebase, RevenueCat) kommen aus GitHub-Secrets (MYNA_FIREBASE_JSON, MYNA_REVENUECAT_JSON oder MYNA_CONFIG_JSON) oder app/myna-config.json – nie aus dem Repository
const { buildConfig } = await import("./config.mjs");
const { cfg, ok } = buildConfig({ fileFallback: path.join(here, "../myna-config.json") });
if (Object.keys(cfg).length) { fs.writeFileSync(path.join(www, "myna-config.json"), JSON.stringify(cfg)); console.log("Konfiguration übernommen" + (ok ? "" : " (unvollständig – siehe Warnungen)")); }
else console.log("Hinweis: keine Konfiguration – Konto und Abo bleiben ausgeschaltet");
const n=fs.readdirSync(www,{recursive:true}).length; console.log("app/www bereit ("+n+" Dateien)");
