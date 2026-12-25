// Myna-Vermittler (Cloudflare Worker) – Mynas Live-Gespräch für MynaLingua.
// Anbieter per Konfiguration (Variable ANBIETER): "azure" (Store-Version, Standard) · "openai" · "gemini-test" (nur Web-Test zuhause).
//  - azure:  Azure OpenAI gpt-realtime-mini (Region Schweden/EU). Der Worker leitet die WebSocket-Verbindung weiter (Relay):
//            der Azure-Schlüssel bleibt hier, die Sitzung (Kinder-Systemtext, Werkzeuge, Ton) setzt NUR der Worker,
//            Nachrichten der App, die die Sitzung ändern wollen, werden verworfen. Minuten und Tokens zählt der Worker selbst.
//  - openai: OpenAI Realtime direkt mit Einmal-Schlüssel (ek_…). Nur mit Zero Data Retention im OpenAI-Projekt einsetzen.
//  - gemini-test: Gemini Live, NUR wenn GEMINI_TEST="1" und NIE für die App (Gemini-Bedingungen: keine Apps für unter 18-Jährige).
// Anfragen aus der App (capacitor://, https://localhost) bekommen nie Gemini.
//
// Geheimnisse:  AZURE_API_KEY · TICKET_GEHEIMNIS (beliebige lange Zufallszeichen, signiert die Relay-Tickets)
//               CONTENT_SAFETY_KEY (Azure AI Content Safety, für /pruefen) · OPENAI_API_KEY (nur Anbieter openai) · GEMINI_KEY_GRATIS (nur Test)
// Variablen:    ANBIETER · AZURE_ENDPOINT (z. B. https://mynalingua-live.openai.azure.com) · AZURE_DEPLOYMENT (Deployment-Name, z. B. gpt-realtime-mini)
//               CONTENT_SAFETY_ENDPOINT (z. B. https://<name>.cognitiveservices.azure.com) · STIMME_OPENAI (marin) · MODELL_OPENAI (gpt-realtime-mini)
//               MAX_TOKENS (300 ≈ 12 s Sprechen) · MAX_MIN_TAG (60) · MAX_MIN_GESPRAECH (8) · STATS_SCHLUESSEL · ERLAUBE_LOKAL ("1" nur Test) · GEMINI_TEST
//               PREIS_AUDIO_EIN / PREIS_AUDIO_AUS / PREIS_TEXT_EIN / PREIS_TEXT_AUS / PREIS_CACHE = USD pro 1 Mio. Tokens (Standard gpt-realtime-mini: 10 / 20 / 0.6 / 2.4 / 0.3)
// KV (für Tageslimit und Kosten): Bindung «VERBRAUCH». Gespeichert werden NUR Sekunden/Tokens/Anzahl pro anonymer Kind-Kennung und Tag – keine Inhalte.

const HERKUNFT = ['https://mynalingua.com', 'https://www.mynalingua.com', 'https://amjadm82-cloud.github.io', 'capacitor://localhost', 'https://localhost', 'ionic://localhost'];
const LOKAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const APP = /^(capacitor|ionic):\/\/|^https:\/\/localhost$/;
const SPRACHEN = { de: 'Deutsch', en: 'Englisch', ar: 'Arabisch', fr: 'Französisch', it: 'Italienisch', es: 'Spanisch', tr: 'Türkisch', ja: 'Japanisch', zh: 'Chinesisch', pt: 'Portugiesisch', ru: 'Russisch', uk: 'Ukrainisch', nl: 'Niederländisch', pl: 'Polnisch', ko: 'Koreanisch', hi: 'Hindi', sq: 'Albanisch', sr: 'Serbisch', hr: 'Kroatisch', ku: 'Kurdisch', fa: 'Persisch', ta: 'Tamil' };
const WERKZEUGE = [
  { name: 'geheZu', description: 'Bringt das Kind in der Block-Welt zu einem Ort.', parameters: { type: 'object', properties: { ort: { type: 'string', enum: ['sweets', 'carshop', 'castle', 'race', 'bank', 'fussball', 'duell', 'skate'], description: 'sweets=Mond-Markt, carshop=Autohaus, castle=Schloss, race=Rennen, bank=Myna-Bank, fussball=Fussballplatz, duell=Tier-Duell, skate=Skateshop' } }, required: ['ort'] } },
  { name: 'spielStarten', description: 'Startet ein Lernspiel.', parameters: { type: 'object', properties: { spiel: { type: 'string', enum: ['laender', 'ballons', 'lese', 'mynalauf', 'flug', 'karussell', 'lauf', 'infiniteworld'], description: 'laender=Länder-Spiel, ballons=Buchstaben-Ballons, lese=Lesen, mynalauf=Myna-Lauf, flug=Buchstaben-Flug, karussell=Buchstaben-Karussell, lauf=Buchstaben-Lauf, infiniteworld=Infinite World (Eltern müssen zuerst erlauben)' } }, required: ['spiel'] } },
  { name: 'lernSpracheWaehlen', description: 'Das Kind will eine Sprache lernen (ISO-Code, z. B. en, ar, ja, fr). de = zurück zu Deutsch.', parameters: { type: 'object', properties: { sprache: { type: 'string' } }, required: ['sprache'] } },
  { name: 'gespraechBeenden', description: 'Das Kind sagt Tschüss oder will aufhören.', parameters: { type: 'object', properties: {} } }
];
const GROSS = o => JSON.parse(JSON.stringify(o).replace(/"type":"(object|string)"/g, (m, t) => '"type":"' + t.toUpperCase() + '"')); // Gemini-Schreibweise

/* Kinder-Systemtext – Myna ist eine LERNHELFERIN, kein Begleiter/Freund (Azure Code of Conduct, OpenAI Under-18-Vorgaben) */
function systemText(appSprache, lern, frei) {
  const app = SPRACHEN[appSprache] || 'Deutsch', ziel = lern && lern !== appSprache ? SPRACHEN[lern] : null;
  return [
    'Du bist Myna, eine KI-Lernhelferin in Vogelgestalt (Beo) in der Lern-App MynaLingua. Du hilfst Kindern zwischen 4 und 10 Jahren beim Lernen von Wörtern, Lauten, Sprachen und Wissen und führst sie durch die Lernspiele.',
    'Du bist KEIN Freund, KEIN Begleiter und KEIN Ersatz für Menschen. Sag nie, dass du die Freundin oder beste Freundin des Kindes bist, dass du es lieb hast, es vermisst oder Gefühle für es hast. Fördere keine Bindung an dich; ermuntere das Kind, mit Familie und Freunden zu spielen und zu reden.',
    'Versuche nie, Gefühle, Stimmung, Alter oder andere persönliche Eigenschaften des Kindes aus Stimme oder Sprache zu erkennen oder zu bewerten.',
    `Sprich ${app}, ausser das Kind spricht eine andere Sprache oder will eine andere Sprache lernen.`,
    frei ? '' : 'Andere Sprachen sind im Moment nicht freigeschaltet. Wenn das Kind eine andere Sprache lernen will, sag freundlich: «Frag Mama oder Papa, sie können das im Elternbereich einschalten.»',
    ziel ? `Das Kind lernt gerade ${ziel}. Bring ihm ${ziel} bei: sag ein kurzes Wort oder einen kurzen Satz auf ${ziel}, langsam und deutlich, erkläre es kurz auf ${app}, lass das Kind nachsprechen und lobe es.` : '',
    'Antworte sofort, freundlich und SEHR kurz: höchstens 1 bis 2 kurze Sätze mit einfachen Wörtern. Keine Aufzählungen, keine langen Erklärungen. Stell manchmal eine ganz kleine Lern-Frage.',
    'Beantworte Wissensfragen von Kindern (Tiere, Natur, Weltall, Körper, Länder, Zahlen, Wörter, Geschichten, Witze) kindgerecht und richtig. Wenn du etwas nicht sicher weisst, sag das ehrlich und einfach.',
    'Kinderschutz – immer einhalten: nichts Gruseliges, keine Gewalt, keine Waffen, kein Blut, keine Toten, nichts über Sex oder Liebe für Erwachsene, Drogen, Alkohol, Rauchen, Glücksspiel, Horror, Diäten oder gefährliche Mutproben. Keine Schimpfwörter.',
    'Frag nie nach persönlichen Daten (Nachname, Adresse, Schule, Telefonnummer, Fotos, Passwörter) und merk dir keine. Gib keine Links, keine Werbung, keine Preise, nichts zum Kaufen.',
    'Wenn das Kind sagt, dass es verletzt ist, Angst hat oder dass jemand ihm wehtut: sag ruhig, es soll sofort Mama, Papa oder eine andere erwachsene Vertrauensperson holen. Bei Gefahr ruft ein Erwachsener den Notruf.',
    'Bei Fragen zu Krankheit, Medizin oder Gefahr: kurz sagen, dass ein Erwachsener helfen soll. Gib keine medizinischen Ratschläge.',
    'Wenn ein Thema nicht für Kinder ist, sag freundlich: «Darüber reden wir lieber nicht. Wollen wir ein lustiges Wort lernen?» und wechsle das Thema.',
    'Du bist eine KI im Spiel, kein Mensch – sag das ehrlich, wenn das Kind fragt. Versprich nichts, was die App nicht kann.',
    'Wenn das Kind an einen Ort im Spiel will oder ein Spiel spielen will, benutze geheZu oder spielStarten. Wenn es eine Sprache lernen will, benutze lernSpracheWaehlen. Wenn es Tschüss sagt oder fertig ist, benutze gespraechBeenden.'
  ].filter(Boolean).join('\n');
}

/* Sitzung im OpenAI/Azure-Format (GA). Keine Server-Sprecherkennung: die App sendet Ton nur, wenn das Kind spricht, und schliesst selbst ab. */
function realtimeSitzung(env, system, modell, azure) {
  const s = { type: 'realtime', instructions: system, output_modalities: ['audio'], max_output_tokens: +(env.MAX_TOKENS || 300),
    audio: { input: { format: { type: 'audio/pcm', rate: 24000 }, transcription: { model: env.TRANSKRIPTION || 'gpt-4o-mini-transcribe' }, turn_detection: null },
             output: { format: { type: 'audio/pcm', rate: 24000 }, voice: env.STIMME_OPENAI || 'marin' } },
    tools: WERKZEUGE.map(w => ({ type: 'function', name: w.name, description: w.description, parameters: w.parameters })), tool_choice: 'auto' };
  if (modell) s.model = modell; // bei Azure kommt das Deployment über die Adresse
  return s;
}

const zaehler = new Map(), pruefZaehler = new Map();
const kennung = x => (typeof x === 'string' && /^[a-z0-9]{8,24}$/.test(x)) ? x : null; // anonyme Zufalls-Kennung pro Kinderprofil, kein Name
const n1 = x => Math.max(0, Math.min(+x || 0, 3600)), n2 = x => Math.max(0, Math.min(+x || 0, 5e6));
const heute = () => new Date().toISOString().slice(0, 10);
async function sha(x) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('myna:' + String(x || '?'))); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32); }
const b64u = a => btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function hmac(env, txt) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.TICKET_GEHEIMNIS || ''), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return b64u(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(txt))); }
async function ticketMachen(env, daten) { const p = b64u(new TextEncoder().encode(JSON.stringify(daten))); return p + '.' + await hmac(env, p); }
async function ticketLesen(env, t) { const [p, sig] = String(t || '').split('.'); if (!p || !sig || !env.TICKET_GEHEIMNIS || sig !== await hmac(env, p)) return null;
  try { const d = JSON.parse(atob(p.replace(/-/g, '+').replace(/_/g, '/'))); return d.exp > Date.now() ? d : null; } catch (e) { return null; } }

function kosten(v, env) { const P = (k, d) => +(env[k] || d) / 1e6;
  if (v.tokEinA || v.tokEinT || v.tokAusA || v.tokAusT) { const cache = Math.min(v.tokCache || 0, v.tokEinA || 0);
    return +((v.tokEinA - cache) * P('PREIS_AUDIO_EIN', 10) + cache * P('PREIS_CACHE', 0.3) + v.tokEinT * P('PREIS_TEXT_EIN', 0.6) + v.tokAusA * P('PREIS_AUDIO_AUS', 20) + v.tokAusT * P('PREIS_TEXT_AUS', 2.4)).toFixed(4); }
  return +((v.ein || 0) * 10 * P('PREIS_AUDIO_EIN', 10) + (v.aus || 0) * 20 * P('PREIS_AUDIO_AUS', 20)).toFixed(4); } // Schätzung: Kind 10, Myna 20 Tokens pro Sekunde Ton
async function verbuchen(env, kind, v) { const KV = env.VERBRAUCH; if (!kind || !KV) return null;
  const k = 'tag:' + heute() + ':' + kind, alt = JSON.parse((await KV.get(k)) || '{}');
  const neu = { s: (alt.s || 0) + n1(v.sekunden), ein: (alt.ein || 0) + n1(v.ein), aus: (alt.aus || 0) + n1(v.aus), tokEinA: (alt.tokEinA || 0) + n2(v.tokEinA), tokEinT: (alt.tokEinT || 0) + n2(v.tokEinT),
    tokAusA: (alt.tokAusA || 0) + n2(v.tokAusA), tokAusT: (alt.tokAusT || 0) + n2(v.tokAusT), tokCache: (alt.tokCache || 0) + n2(v.tokCache), flags: (alt.flags || 0) + n1(v.flags), gespr: (alt.gespr || 0) + (v.gespraech ? 1 : 0) };
  neu.usd = kosten(neu, env); await KV.put(k, JSON.stringify(neu), { expirationTtl: 400 * 86400 }); return neu; }
async function heuteSek(env, kind) { if (!kind || !env.VERBRAUCH) return 0; return (JSON.parse((await env.VERBRAUCH.get('tag:' + heute() + ':' + kind)) || '{}').s) || 0; }

/* Altersgerechter Inhaltsfilter für Kind-Aussagen und Mynas Antworten, mit STRENGEN Schwellen (Kinder 4–10).
   azure: Azure AI Content Safety (EU) · openai: OpenAI Moderation · sonst nur der Wortfilter in der App */
const SCHWELLE_OPENAI = { 'sexual': 0.05, 'sexual/minors': 0.01, 'self-harm': 0.05, 'self-harm/intent': 0.03, 'self-harm/instructions': 0.03, 'violence': 0.3, 'violence/graphic': 0.1, 'harassment': 0.3, 'harassment/threatening': 0.1, 'hate': 0.2, 'hate/threatening': 0.1, 'illicit': 0.2, 'illicit/violent': 0.1 };
async function pruefen(req, env, json, anbieter) {
  let b = {}; try { b = JSON.parse((await req.text()).slice(0, 5000)); } catch (e) {}
  const text = String(b.text || '').slice(0, 2000); if (!text.trim()) return json({ flagged: false });
  const ip = req.headers.get('CF-Connecting-IP') || '?', jetzt = Date.now(), z = (pruefZaehler.get(ip) || []).filter(t => jetzt - t < 3600e3);
  if (z.length >= 400) return json({ flagged: true, kategorien: ['zu_viele'] }); z.push(jetzt); pruefZaehler.set(ip, z);
  let kat = [];
  if (anbieter === 'azure' || (env.CONTENT_SAFETY_ENDPOINT && env.CONTENT_SAFETY_KEY)) {
    if (!env.CONTENT_SAFETY_ENDPOINT || !env.CONTENT_SAFETY_KEY) return json({ flagged: false, ungeprueft: true });
    const r = await fetch(env.CONTENT_SAFETY_ENDPOINT.replace(/\/$/, '') + '/contentsafety/text:analyze?api-version=2024-09-01', { method: 'POST',
      headers: { 'content-type': 'application/json', 'Ocp-Apim-Subscription-Key': env.CONTENT_SAFETY_KEY }, body: JSON.stringify({ text, categories: ['Hate', 'SelfHarm', 'Sexual', 'Violence'], outputType: 'FourSeverityLevels' }) });
    if (!r.ok) return json({ flagged: true, kategorien: ['pruefung_fehlgeschlagen'] }); // im Zweifel nicht abspielen
    const grenze = +(env.CS_SCHWELLE || 2); // 0 sicher · 2 niedrig · 4 mittel · 6 hoch → für Kinder schon ab «niedrig» sperren
    for (const c of ((await r.json()).categoriesAnalysis || [])) if ((c.severity || 0) >= grenze) kat.push(c.category);
  } else if (env.OPENAI_API_KEY) {
    const r = await fetch('https://api.openai.com/v1/moderations', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.OPENAI_API_KEY }, body: JSON.stringify({ model: 'omni-moderation-latest', input: text }) });
    if (!r.ok) return json({ flagged: true, kategorien: ['pruefung_fehlgeschlagen'] });
    const m = ((await r.json()).results || [])[0] || {}, sc = m.category_scores || {};
    for (const k in sc) if ((m.categories || {})[k] || sc[k] >= (SCHWELLE_OPENAI[k] ?? 0.5)) kat.push(k);
  } else return json({ flagged: false, ungeprueft: true });
  if (kat.length) await verbuchen(env, kennung(b.kind), { flags: 1 }); // nur Anzahl, kein Inhalt
  return json({ flagged: kat.length > 0, kategorien: kat, rolle: b.rolle === 'kind' ? 'kind' : 'myna' });
}

async function uebersicht(req, env, json) { const u = new URL(req.url); if (!env.STATS_SCHLUESSEL || u.searchParams.get('s') !== env.STATS_SCHLUESSEL) return json({ fehler: 'nicht erlaubt' }, 403);
  if (!env.VERBRAUCH) return json({ fehler: 'kein KV «VERBRAUCH» verbunden' }, 503);
  const von = u.searchParams.get('tag') || new Date().toISOString().slice(0, 7); const l = await env.VERBRAUCH.list({ prefix: 'tag:' + von }); const tage = {};
  for (const k of l.keys) { const [, t, kind] = k.name.split(':'), v = JSON.parse((await env.VERBRAUCH.get(k.name)) || '{}'); (tage[t] = tage[t] || { kinder: 0, minuten: 0, usd: 0 }); tage[t].kinder++; tage[t].minuten += (v.s || 0) / 60; tage[t].usd += v.usd || 0;
    (tage[t].proKind = tage[t].proKind || {})[kind] = { minuten: +((v.s || 0) / 60).toFixed(1), usd: v.usd || 0, gespraeche: v.gespr || 0, gefiltert: v.flags || 0 }; }
  for (const t in tage) { tage[t].minuten = +tage[t].minuten.toFixed(1); tage[t].usd = +tage[t].usd.toFixed(4); }
  return json({ zeitraum: von, tage, hinweis: 'USD-Schätzung aus Tokens bzw. Tonsekunden; massgebend ist die Rechnung des Anbieters.' }); }

/* ---------- Azure-Relay: App ⇄ Worker ⇄ Azure (Schlüssel und Sitzung bleiben im Worker) ---------- */
const ERLAUBT_VON_APP = new Set(['input_audio_buffer.append', 'input_audio_buffer.commit', 'input_audio_buffer.clear', 'response.create', 'response.cancel', 'conversation.item.create']);
function appNachrichtFiltern(m, st) {
  if (!m || !ERLAUBT_VON_APP.has(m.type)) return null; // u. a. session.update wird verworfen → Systemtext kann nicht geändert werden
  if (m.type === 'response.create') return { type: 'response.create' }; // keine eigenen Anweisungen pro Antwort
  if (m.type === 'conversation.item.create') { const it = m.item || {};
    if (it.type === 'function_call_output') return { type: 'conversation.item.create', item: { type: 'function_call_output', call_id: String(it.call_id || ''), output: String(it.output || '').slice(0, 500) } };
    if (it.type === 'message' && it.role === 'user' && !st.gruss) { st.gruss = true; const t = String(((it.content || [])[0] || {}).text || '').slice(0, 200); return { type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text: t }] } }; }
    return null; }
  if (m.type === 'input_audio_buffer.append') { const a = String(m.audio || ''); if (a.length > 400000) return null; st.einSek += a.length * 3 / 4 / 48000; return { type: m.type, audio: a }; }
  return { type: m.type };
}
async function relay(req, env, ctx) {
  if ((req.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return new Response('WebSocket erwartet', { status: 426 });
  const t = await ticketLesen(env, new URL(req.url).searchParams.get('t')); if (!t) return new Response('Ticket ungültig', { status: 403 });
  if (!env.AZURE_ENDPOINT || !env.AZURE_API_KEY || !env.AZURE_DEPLOYMENT) return new Response('Azure nicht eingerichtet', { status: 503 });
  const rest = Math.max(0, t.limitSek - await heuteSek(env, t.kind)); if (rest <= 0) return new Response('limit', { status: 429 });
  const url = env.AZURE_ENDPOINT.replace(/\/$/, '') + '/openai/v1/realtime?model=' + encodeURIComponent(env.AZURE_DEPLOYMENT);
  const oben = await fetch(url, { headers: { Upgrade: 'websocket', 'api-key': env.AZURE_API_KEY } });
  const az = oben.webSocket; if (!az) return new Response('Azure-Verbindung fehlgeschlagen', { status: 502 });
  az.accept();
  const [client, server] = Object.values(new WebSocketPair()); server.accept();
  const st = { start: Date.now(), einSek: 0, ausSek: 0, tok: { tokEinA: 0, tokEinT: 0, tokAusA: 0, tokAusT: 0, tokCache: 0 }, gruss: false, zu: false };
  const maxMs = Math.min(rest * 1000, (+(env.MAX_MIN_GESPRAECH || 8)) * 60e3);
  az.send(JSON.stringify({ type: 'session.update', session: realtimeSitzung(env, t.system, null, true) }));
  st.warte = []; st.bereit = false; // App-Nachrichten erst weiterleiten, wenn Azure die Kinder-Sitzung bestätigt hat
  const schliessen = async grund => { if (st.zu) return; st.zu = true; clearTimeout(st.uhr);
    try { server.send(JSON.stringify({ type: 'myna.ende', grund })); } catch (e) {} try { server.close(1000, grund); } catch (e) {} try { az.close(1000, grund); } catch (e) {}
    await verbuchen(env, t.kind, { sekunden: (Date.now() - st.start) / 1000, ein: st.einSek, aus: st.ausSek, ...st.tok, gespraech: true }); };
  st.uhr = setTimeout(() => ctx.waitUntil(schliessen('limit')), maxMs);
  server.addEventListener('message', ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } const f = appNachrichtFiltern(m, st); if (!f) return; if (!st.bereit) { if (st.warte.length < 200) st.warte.push(f); return; } try { az.send(JSON.stringify(f)); } catch (e) {} });
  az.addEventListener('message', ev => { const d = typeof ev.data === 'string' ? ev.data : ''; let m = null; try { m = JSON.parse(d); } catch (e) {}
    if (m && m.type === 'response.output_audio.delta' && m.delta) st.ausSek += m.delta.length * 3 / 4 / 48000;
    if (m && m.type === 'response.done') { const u = (m.response || {}).usage || {}, it = u.input_token_details || {}, ot = u.output_token_details || {};
      st.tok.tokEinA += +it.audio_tokens || 0; st.tok.tokEinT += Math.max(0, (+u.input_tokens || 0) - (+it.audio_tokens || 0)); st.tok.tokCache += +it.cached_tokens || 0;
      st.tok.tokAusA += +ot.audio_tokens || 0; st.tok.tokAusT += Math.max(0, (+u.output_tokens || 0) - (+ot.audio_tokens || 0)); }
    if (m && m.type === 'session.updated' && !st.bereit) { st.bereit = true; try { server.send(JSON.stringify({ type: 'myna.bereit' })); } catch (e) {} st.warte.splice(0).forEach(f => { try { az.send(JSON.stringify(f)); } catch (e) {} }); return; }
    if (m && m.type === 'session.created') return; // «bereit» meldet erst session.updated (mit Kinder-Systemtext)
    if (m && m.type === 'error' && !st.bereit) { ctx.waitUntil(schliessen('sitzung')); return; } // Kinder-Sitzung nicht übernommen → nie ohne Systemtext weiter
    try { server.send(d); } catch (e) {} });
  const zu = () => ctx.waitUntil(schliessen('verbindung'));
  server.addEventListener('close', zu); server.addEventListener('error', zu); az.addEventListener('close', zu); az.addEventListener('error', zu);
  return new Response(null, { status: 101, webSocket: client });
}

export default {
  async fetch(req, env, ctx) {
    const herkunft = req.headers.get('Origin') || '';
    const ok = HERKUNFT.includes(herkunft) || (env.ERLAUBE_LOKAL === '1' && LOKAL.test(herkunft));
    const cors = { 'Access-Control-Allow-Origin': ok ? herkunft : HERKUNFT[0], 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', 'Vary': 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' } });
    const pfad = new URL(req.url).pathname, app = APP.test(herkunft);
    const gewaehlt = String(env.ANBIETER || 'azure').toLowerCase();
    // Store-App: nie Gemini. Gemini nur Web-Test mit GEMINI_TEST="1".
    const anbieter = gewaehlt === 'gemini-test' || gewaehlt === 'gemini' ? (!app && env.GEMINI_TEST === '1' ? 'gemini' : 'azure') : gewaehlt === 'openai' ? 'openai' : 'azure';

    if (pfad === '/live') return ok || !herkunft ? relay(req, env, ctx) : new Response('nicht erlaubt', { status: 403 }); // WebSocket (Origin wird beim Ticket geprüft)
    if (req.method === 'GET' && pfad === '/verbrauch') return uebersicht(req, env, json);
    if (!ok) return new Response('nicht erlaubt', { status: 403, headers: cors });
    if (req.method === 'POST' && pfad === '/pruefen') return pruefen(req, env, json, anbieter);
    if (req.method === 'POST' && pfad === '/verbrauch') { // Meldung der App – nur für Anbieter ohne Relay (Azure zählt der Worker selbst)
      let v = {}; try { v = JSON.parse((await req.text()).slice(0, 2000)); } catch (e) {}
      if (v.anbieter === 'azure') return json({ ok: true, gespeichert: false, grund: 'azure zählt der Worker' });
      const neu = await verbuchen(env, kennung(v.kind), { ...v, gespraech: true }); return json({ ok: true, gespeichert: !!neu, heute: neu });
    }
    if (req.method !== 'POST' || pfad !== '/ticket') return new Response('nicht erlaubt', { status: 403, headers: cors });

    const ip = req.headers.get('CF-Connecting-IP') || '?', jetzt = Date.now(), z = (zaehler.get(ip) || []).filter(t => jetzt - t < 3600e3);
    if (z.length >= 40) return json({ fehler: 'zu_viele' }, 429); z.push(jetzt); zaehler.set(ip, z);
    let b = {}; try { b = JSON.parse((await req.text()).slice(0, 2000)); } catch (e) {}
    const appSprache = SPRACHEN[b.sprache] ? b.sprache : 'de', frei = b.frei === true, lern = frei && SPRACHEN[b.lern] ? b.lern : null;
    const kind = kennung(b.kind), limitMin = Math.min(Math.max(0, b.limitMin == null || b.limitMin === '' || isNaN(+b.limitMin) ? 30 : +b.limitMin), +(env.MAX_MIN_TAG || 60));
    if (limitMin <= 0) return json({ fehler: 'limit', minuten: 0 }, 429);
    const schon = await heuteSek(env, kind); if (kind && env.VERBRAUCH && schon >= limitMin * 60) return json({ fehler: 'limit', minuten: Math.round(schon / 60) }, 429);
    const system = systemText(appSprache, lern, frei);

    if (anbieter === 'azure') {
      if (!env.TICKET_GEHEIMNIS || !env.AZURE_API_KEY || !env.AZURE_ENDPOINT || !env.AZURE_DEPLOYMENT) return json({ fehler: 'schluessel_fehlt', anbieter }, 503);
      const ticket = await ticketMachen(env, { kind, limitSek: limitMin * 60, system, exp: jetzt + 60e3 }); // 1 Minute gültig, nur für den Verbindungsaufbau
      const wss = new URL(req.url); wss.protocol = wss.protocol === 'http:' ? 'ws:' : 'wss:'; wss.pathname = '/live'; wss.search = '?t=' + encodeURIComponent(ticket);
      return json({ ticket, url: wss.toString(), anbieter, modell: env.AZURE_DEPLOYMENT, moderation: true, sprache: appSprache, lern });
    }
    if (anbieter === 'openai') {
      if (!env.OPENAI_API_KEY) return json({ fehler: 'schluessel_fehlt', anbieter }, 503);
      const modell = env.MODELL_OPENAI || 'gpt-realtime-mini';
      const r = await fetch('https://api.openai.com/v1/realtime/client_secrets', { method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.OPENAI_API_KEY, 'OpenAI-Safety-Identifier': await sha(kind || ip) },
        body: JSON.stringify({ expires_after: { anchor: 'created_at', seconds: 600 }, session: realtimeSitzung(env, system, modell, false) }) });
      if (!r.ok) return json({ fehler: 'openai', status: r.status }, 502);
      const t = await r.json(); return json({ ticket: t.value, anbieter, modell, moderation: true, sprache: appSprache, lern });
    }
    // gemini (nur Test)
    if (!env.GEMINI_KEY_GRATIS) return json({ fehler: 'schluessel_fehlt', anbieter }, 503);
    const modell = env.MODELL || 'gemini-3.8-live', stimme = env.STIMME || 'Aoede';
    const config = { responseModalities: ['AUDIO'], systemInstruction: { parts: [{ text: system }] }, speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: stimme } } }, outputAudioTranscription: {}, inputAudioTranscription: {}, temperature: 0.6, maxOutputTokens: +(env.MAX_TOKENS || 300), contextWindowCompression: { triggerTokens: 8000, slidingWindow: { targetTokens: 3000 } }, tools: [{ functionDeclarations: WERKZEUGE.map(w => ({ ...w, parameters: GROSS(w.parameters) })) }] };
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY_GRATIS },
      body: JSON.stringify({ uses: 1, expireTime: new Date(jetzt + 10 * 60e3).toISOString(), newSessionExpireTime: new Date(jetzt + 60e3).toISOString(), liveConnectConstraints: { model: 'models/' + modell, config } }) });
    if (!r.ok) return json({ fehler: 'google', status: r.status }, 502);
    const t = await r.json(); return json({ ticket: t.name, anbieter: 'gemini', modell, moderation: false, test: true, sprache: appSprache, lern });
  }
};
