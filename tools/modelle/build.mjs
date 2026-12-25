// MynaLingua – freie 3D-Modelle (CC0) in das kompakte Spiel-Format umwandeln → js/modelle.js
// Aufruf:  cd tools/modelle && npm install && node build.mjs
// Quellen (CC0, siehe LIZENZEN.md):
//   quelle/kenney-animated-characters/characterMedium-skaterMale.gltf  – Kenney «Animated Characters» (Figur mit Skelett)
//   quelle/spline-dogue/dogue.gltf                                     – «Dogue» (Shiba-Hund) von Reuben Sotomayor und Alejandro León (Spline)
// Die Figur behält ihr Skelett (ohne Finger-/Hilfsknochen). Der Hund hat kein Skelett – er bekommt hier eines (Kopf, Ohren, Schwanz, 4 Beine mit Knie).
// Texturen der Vorlagen werden NICHT übernommen: Kleidung, Haare und Gesicht malt das Spiel selbst (js/figur3d.js).
import { NodeIO } from '@gltf-transform/core';
import { KHRDracoMeshCompression, KHRTextureTransform } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const io = new NodeIO().registerExtensions([KHRDracoMeshCompression, KHRTextureTransform]).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() });
const b64 = ta => Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength).toString('base64');
const r4 = x => +x.toFixed(5);
/* Platz sparen: Positionen als 16-Bit, Normalen als 8-Bit, Gewichte als 8-Bit */
function pack(P, N, n) { const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { const k = i % 3; mn[k] = Math.min(mn[k], P[i]); mx[k] = Math.max(mx[k], P[i]); }
  const q = new Int16Array(n * 3); for (let i = 0; i < n * 3; i++) { const k = i % 3; q[i] = Math.round((P[i] - mn[k]) / (mx[k] - mn[k] || 1) * 65535) - 32768; }
  const nq = new Int8Array(n * 3); for (let i = 0; i < n * 3; i++) nq[i] = Math.round(Math.max(-1, Math.min(1, N[i])) * 127);
  return { pos: b64(q), min: mn.map(r4), max: mx.map(r4), nor: b64(nq) }; }
function packW(JI, JW, n) { const ji = new Uint8Array(n * 4), jw = new Uint8Array(n * 4);
  for (let v = 0; v < n; v++) { const m = new Map(); for (let k = 0; k < 4; k++) { const w = JW[v * 4 + k]; if (w > 0) m.set(JI[v * 4 + k], (m.get(JI[v * 4 + k]) || 0) + w); }
    const e = [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4), s = e.reduce((a, x) => a + x[1], 0) || 1; let rest = 255;
    e.forEach(([j, w], k) => { const q = k === e.length - 1 ? rest : Math.round(w / s * 255); ji[v * 4 + k] = j; jw[v * 4 + k] = Math.max(0, q); rest -= q; }); }
  return { ji: b64(ji), jw: b64(jw) }; }

/* ---------- Figur (Kenney characterMedium) ---------- */
async function kind() { const doc = await io.read(path.join(here, 'quelle/kenney-animated-characters/characterMedium-skaterMale.gltf')); const R = doc.getRoot(), nodes = R.listNodes();
  const mn = nodes.find(n => n.getMesh()), prim = mn.getMesh().listPrimitives()[0], skin = mn.getSkin(), joints = skin.listJoints();
  const KEEP = /^(Hips|Spine|Chest|UpperChest|Neck|Head|(Left|Right)(Shoulder|Arm|ForeArm|Hand|UpLeg|Leg|Foot|Toes))$/;
  const parent = n => { const p = n.getParentNode ? n.getParentNode() : null; return p && nodes.includes(p) ? p : null; };
  const keep = new Set(); for (const j of joints) if (KEEP.test(j.getName())) { let n = j; while (n) { keep.add(n); n = parent(n); } }
  const depth = n => { let d = 0; while ((n = parent(n))) d++; return d; };
  const bones = [...keep].sort((a, b) => depth(a) - depth(b)); const bi = new Map(bones.map((b, i) => [b, i]));
  const nearest = j => { let n = j; while (n && !(keep.has(n) && KEEP.test(n.getName()))) n = parent(n); return n; };
  const n = prim.getAttribute('POSITION').getCount(), P = prim.getAttribute('POSITION').getArray(), N = prim.getAttribute('NORMAL').getArray(), U = prim.getAttribute('TEXCOORD_0').getArray(), J = prim.getAttribute('JOINTS_0'), W = prim.getAttribute('WEIGHTS_0');
  const JI = new Uint16Array(n * 4), JW = new Float32Array(n * 4); for (let v = 0; v < n; v++) { const je = J.getElement(v, []), we = W.getElement(v, []); for (let k = 0; k < 4; k++) { JI[v * 4 + k] = bi.get(nearest(joints[je[k]])); JW[v * 4 + k] = we[k]; } }
  const ibmAll = skin.getInverseBindMatrices().getArray(), ibm = new Float32Array(bones.length * 16);
  bones.forEach((b, i) => { const k = joints.indexOf(b); if (k >= 0) ibm.set(ibmAll.subarray(k * 16, k * 16 + 16), i * 16); else ibm.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], i * 16); });
  const uv = new Uint16Array(n * 2); for (let i = 0; i < n * 2; i++) uv[i] = Math.round(Math.max(0, Math.min(1, U[i])) * 65535);
  return { n, ...pack(P, N, n), uv: b64(uv), ...packW(JI, JW, n), idx: b64(new Uint16Array(prim.getIndices().getArray())),
    bones: bones.map(b => ({ n: b.getName(), p: parent(b) ? bi.get(parent(b)) : -1, t: [...b.getTranslation()].map(r4), r: [...b.getRotation()].map(r4), s: [...b.getScale()].map(r4) })), ibm: b64(ibm) }; }

/* ---------- Hund (Shiba «Dogue»): Teile zusammenfassen (Farbe pro Ecke) + eigenes Skelett ---------- */
async function hund() { const doc = await io.read(path.join(here, 'quelle/spline-dogue/dogue.gltf')); const R = doc.getRoot();
  const P = [], N = [], C = [], I = []; const srgb = c => Math.round(Math.pow(Math.max(0, Math.min(1, c)), 1 / 2.2) * 255);
  for (const node of R.listNodes()) { const m = node.getMesh(); if (!m) continue; for (const prim of m.listPrimitives()) { const base = P.length / 3, p = prim.getAttribute('POSITION').getArray(), nn = prim.getAttribute('NORMAL').getArray(), col = prim.getMaterial().getBaseColorFactor();
      const name = prim.getMaterial().getName(); let rgb = col.slice(0, 3).map(srgb); if (/orange-light/.test(name)) rgb = [252, 236, 212]; else if (/orange/.test(name)) rgb = [229, 152, 78]; /* Shiba: warmes Fuchsrot und Creme statt Knallgelb */ if (/pupile/.test(name)) rgb = [28, 20, 16]; if (/^eyes$/.test(name)) rgb = [255, 255, 255]; if (/nose/.test(name)) rgb = [30, 22, 20];
      for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(nn[i]); } for (let i = 0; i < p.length / 3; i++) C.push(...rgb); for (const i of prim.getIndices().getArray()) I.push(base + i); console.log('  Hund-Teil', name, rgb.join(','), p.length / 3, 'Ecken'); } }
  const n = P.length / 3; const ss = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* Skelett: 0 Wurzel · 1 Körper · 2 Kopf · 3 Schwanz · 4/5 vorn links oben/unten · 6/7 vorn rechts · 8/9 hinten links · 10/11 hinten rechts · 12/13 Ohren */
  const B = [['wurzel', -1, [0, 0, 0]], ['koerper', 0, [0, .95, -.2]], ['kopf', 1, [0, 1.12, .7]], ['schwanz', 1, [0, 1.2, -.72]],
    ['vl', 1, [.21, .78, .42]], ['vlu', 4, [.21, .36, .4]], ['vr', 1, [-.21, .78, .42]], ['vru', 6, [-.21, .36, .4]],
    ['hl', 1, [.21, .78, -.6]], ['hlu', 8, [.21, .36, -.62]], ['hr', 1, [-.21, .78, -.6]], ['hru', 10, [-.21, .36, -.62]], ['ohrL', 2, [.2, 1.58, .86]], ['ohrR', 2, [-.2, 1.58, .86]]];
  const JI = new Uint16Array(n * 4), JW = new Float32Array(n * 4);
  for (let v = 0; v < n; v++) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; const w = new Map(); let rest = 1; const give = (b, a) => { a = Math.min(rest, a); if (a > .002) { w.set(b, (w.get(b) || 0) + a); rest -= a; } };
    const kopf = ss((z - .66) + (y - 1.12) * .9, -.1, .12), ohr = kopf * ss(y, 1.56, 1.66);
    give(x > 0 ? 12 : 13, ohr); give(2, kopf - ohr);
    give(3, ss(-z, .6, .78) * ss(y, 1.1, 1.24));
    const vorn = ss(z, .06, .2) * (1 - ss(z, .68, .8)), hinten = ss(-z, .2, .36), bein = (1 - ss(y, .62, .84)) * Math.max(vorn, hinten) * ss(Math.abs(x), .02, .06), knie = 1 - ss(y, .3, .44);
    if (bein > 0) { const o = vorn >= hinten ? (x > 0 ? 4 : 6) : (x > 0 ? 8 : 10); give(o + 1, bein * knie); give(o, bein * (1 - knie)); }
    give(1, rest); let k = 0; for (const [b, a] of w) { if (k < 4) { JI[v * 4 + k] = b; JW[v * 4 + k] = a; k++; } } }
  const world = B.map(b => b[2]);
  return { n, ...pack(Float32Array.from(P), Float32Array.from(N), n), col: b64(Uint8Array.from(C)), ...packW(JI, JW, n), idx: b64(Uint16Array.from(I)),
    bones: B.map(([name, p, t]) => ({ n: name, p, t: (p < 0 ? t : t.map((c, k) => c - world[p][k])).map(r4), r: [0, 0, 0, 1], s: [1, 1, 1] })) }; }

const out = { _info: 'Erzeugt von tools/modelle/build.mjs – nicht von Hand ändern. Quellen und Lizenzen (CC0): LIZENZEN.md', kind: await kind(), hund: await hund() };
const js = '/* MynaLingua – 3D-Modelle mit Skelett (CC0: Kenney «Animated Characters», Spline «Dogue»). Erzeugt von tools/modelle/build.mjs */\nwindow.MYNA_MODELLE=' + JSON.stringify(out) + ';\n';
fs.writeFileSync(path.join(root, 'js/modelle.js'), js);
console.log('js/modelle.js', (js.length / 1024).toFixed(0), 'KB · Figur', out.kind.n, 'Ecken,', out.kind.bones.length, 'Knochen · Hund', out.hund.n, 'Ecken,', out.hund.bones.length, 'Knochen');
