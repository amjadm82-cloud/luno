// Baut vendor/firebase.js (App) und site/myna-web.js (Webseite). Einmalig: npm i firebase @revenuecat/purchases-js esbuild (im Ordner tools/firebase)
import { build } from "esbuild"; import { fileURLToPath } from "url"; import path from "path";
const here=path.dirname(fileURLToPath(import.meta.url)), only=process.argv[2];
const opt={ bundle:true, minify:true, format:"iife", target:"es2019", legalComments:"eof" };
if(only!=="web"){ await build({ ...opt, entryPoints:[path.join(here,"entry.js")], outfile:path.resolve(here,"../../vendor/firebase.js") }); console.log("vendor/firebase.js gebaut"); }
if(only!=="app"){ await build({ ...opt, target:"es2020", entryPoints:[path.join(here,"entry-web.js")], outfile:path.resolve(here,"../../tools/site/myna-web.js") }); console.log("tools/site/myna-web.js gebaut"); }
