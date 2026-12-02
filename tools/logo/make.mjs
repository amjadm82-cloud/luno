// MynaLingua – App-Symbole, Splash, Store-Grafiken aus logo/*.svg erzeugen
//   node tools/logo/make.mjs   (braucht playwright/chromium), danach: cd app && npx capacitor-assets generate
import fs from "fs"; import path from "path"; import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright"); // NODE_PATH wird beachtet
const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const rd = f => fs.readFileSync(path.join(R, f), "utf8");
const font = "data:font/woff2;base64," + fs.readFileSync(path.join(R, "vendor/fonts/nunito-latin-800-normal.woff2")).toString("base64");
const font9 = "data:font/woff2;base64," + fs.readFileSync(path.join(R, "vendor/fonts/nunito-latin-900-normal.woff2")).toString("base64");
const ICON = rd("logo/mynalingua-icon.svg"), LOGO = rd("logo/mynalingua-logo.svg");
const FG = ICON.replace(/<rect[^>]*fill="#219EBC"\/>/, "");           // Vogel + Sprechblase ohne Hintergrund
const LOGO_W = LOGO.replace('fill="#1F2340">MynaLingua', 'fill="#FFFFFF">MynaLingua'); // für dunklen Hintergrund
const BLUE = "#219EBC", NAVY = "#1F2340", CREAM = "#FFF7E8";
const css = `@font-face{font-family:Nunito;font-weight:800;src:url(${font})}@font-face{font-family:Nunito;font-weight:900;src:url(${font9})}*{margin:0;padding:0}html,body{overflow:hidden}svg{display:block}`;
const jobs = [
  // [Datei, Breite, Höhe, transparent?, HTML]
  ["app/assets/icon-only.png", 1024, 1024, false, `<div style="width:1024px;height:1024px">${ICON.replace("<svg ", '<svg width="1024" height="1024" ')}</div>`],
  ["app/assets/icon-foreground.png", 1024, 1024, true, `<div style="width:1024px;height:1024px;display:flex;align-items:center;justify-content:center">${FG.replace("<svg ", '<svg width="660" height="660" ')}</div>`],
  ["app/assets/icon-background.png", 1024, 1024, false, `<div style="width:1024px;height:1024px;background:${BLUE}"></div>`],
  ["app/assets/splash.png", 2732, 2732, false, `<div style="width:2732px;height:2732px;background:${CREAM};display:flex;align-items:center;justify-content:center">${LOGO.replace("<svg ", '<svg width="1100" height="815" ')}</div>`],
  ["app/assets/splash-dark.png", 2732, 2732, false, `<div style="width:2732px;height:2732px;background:${NAVY};display:flex;align-items:center;justify-content:center"><div style="border-radius:190px;overflow:hidden">${ICON.replace("<svg ", '<svg width="820" height="820" ')}</div></div>`],
  ["store/icons/app-store-icon-1024.png", 1024, 1024, false, `<div style="width:1024px;height:1024px">${ICON.replace("<svg ", '<svg width="1024" height="1024" ')}</div>`],
  ["store/icons/play-icon-512.png", 512, 512, false, `<div style="width:512px;height:512px">${ICON.replace("<svg ", '<svg width="512" height="512" ')}</div>`],
  ["store/icons/logo-1200.png", 1200, 889, true, `<div style="width:1200px;height:889px">${LOGO.replace("<svg ", '<svg width="1200" height="889" ')}</div>`],
  ["store/icons/logo-weiss-1200.png", 1200, 889, true, `<div style="width:1200px;height:889px">${LOGO_W.replace("<svg ", '<svg width="1200" height="889" ')}</div>`],
];
const fgFeat = (t1, t2) => `<div style="width:1024px;height:500px;background:linear-gradient(135deg,${BLUE},#1b7fa0);display:flex;align-items:center;font-family:Nunito;color:#fff">
  <div style="margin-left:56px;width:360px;height:360px;border-radius:80px;overflow:hidden;box-shadow:0 18px 40px #0004;flex:none">${ICON.replace("<svg ", '<svg width="360" height="360" ')}</div>
  <div style="margin-left:52px"><div style="font-weight:900;font-size:84px;line-height:1">MynaLingua</div>
  <div style="font-weight:800;font-size:38px;margin-top:18px;line-height:1.2;color:#FFE08A">${t1}</div><div style="font-weight:800;font-size:28px;margin-top:14px;opacity:.95">${t2}</div></div></div>`;
jobs.push(["store/feature-graphic-de.png", 1024, 500, false, fgFeat("Deutsch &amp; Englisch<br>spielend lernen", "Ohne Werbung · für Kinder")]);
jobs.push(["store/feature-graphic-en.png", 1024, 500, false, fgFeat("Learn German &amp; English<br>through play", "No ads · made for kids")]);
const b = await chromium.launch(); const p = await b.newPage();
for (const [f, w, h, tr, html] of jobs) {
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(`<!doctype html><html><head><style>${css}${tr ? "html,body{background:transparent}" : ""}</style></head><body>${html}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  fs.mkdirSync(path.dirname(path.join(R, f)), { recursive: true });
  await p.screenshot({ path: path.join(R, f), omitBackground: tr, clip: { x: 0, y: 0, width: w, height: h } });
  console.log("✓", f, w + "×" + h);
}
await b.close();
