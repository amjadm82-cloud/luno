// Baut app/www aus der Web-Version (eine Code-Basis): Store-Modus an, alle Dateien lokal (offline)
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here=path.dirname(fileURLToPath(import.meta.url)), root=path.resolve(here,"../.."), www=path.resolve(here,"../www");
fs.rmSync(www,{recursive:true,force:true}); fs.mkdirSync(www,{recursive:true});
let html=fs.readFileSync(path.join(root,"index.html"),"utf8");
html=html.replace("<head>",'<head>\n<script>window.MYNA_STORE=true;</script>');
fs.writeFileSync(path.join(www,"index.html"),html);
for(const d of ["i18n","vendor","js","config","audio"]) if(fs.existsSync(path.join(root,d))) fs.cpSync(path.join(root,d),path.join(www,d),{recursive:true});
// Zugangsdaten (Firebase, RevenueCat) kommen aus app/myna-config.json oder der Umgebung – nie aus dem Repository
const cfgFile=path.join(here,"../myna-config.json");
const cfg=process.env.MYNA_CONFIG_JSON||(fs.existsSync(cfgFile)?fs.readFileSync(cfgFile,"utf8"):null);
if(cfg){ JSON.parse(cfg); fs.writeFileSync(path.join(www,"myna-config.json"),cfg); console.log("Konfiguration übernommen"); } else console.log("Hinweis: keine myna-config.json – Konto und Abo bleiben ausgeschaltet");
const n=fs.readdirSync(www,{recursive:true}).length; console.log("app/www bereit ("+n+" Dateien)");
