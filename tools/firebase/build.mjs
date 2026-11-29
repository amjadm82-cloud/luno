// Baut vendor/firebase.js. Einmalig: npm i firebase esbuild (im Ordner tools/firebase)
import { build } from "esbuild"; import { fileURLToPath } from "url"; import path from "path";
const here=path.dirname(fileURLToPath(import.meta.url));
await build({ entryPoints:[path.join(here,"entry.js")], bundle:true, minify:true, format:"iife", target:"es2019", outfile:path.join(here,"../../vendor/firebase.js"), legalComments:"eof" });
console.log("vendor/firebase.js gebaut");
