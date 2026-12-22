// Myna-Vermittler (Cloudflare Worker) – natürliches Live-Gespräch mit Google Gemini Live.
// Der Google-Schlüssel liegt NUR hier als geheime Variable und erscheint nie in der App oder auf der Webseite.
// Die App holt hier ein kurzlebiges Einmal-Ticket (1 Gespräch, max. 10 Minuten) und spricht damit direkt mit Google.
// Der Kinderschutz-Systemtext wird HIER festgelegt und im Ticket fest eingetragen (die App kann ihn nicht ändern).
// Einrichtung: siehe LIESMICH.md in diesem Ordner.
//
// Geheime Variablen:  GEMINI_KEY_BEZAHLT (Google-Projekt mit Abrechnung: keine Daten fürs Training) – für die Store-Version
//                     GEMINI_KEY_GRATIS  (nur zum Testen zuhause)
// Normale Variablen:  STUFE = "bezahlt" | "gratis"   (Standard: bezahlt)
//                     MODELL = Live-Modell (Standard: gemini-3.8-live) · STIMME = Aoede · ERLAUBE_LOKAL = "1" nur zum Testen

const HERKUNFT = ['https://mynalingua.com', 'https://www.mynalingua.com', 'https://amjadm82-cloud.github.io', 'capacitor://localhost', 'https://localhost', 'ionic://localhost'];
const LOKAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const SPRACHEN = { de: 'Deutsch', en: 'Englisch', ar: 'Arabisch', fr: 'Französisch', it: 'Italienisch', es: 'Spanisch', tr: 'Türkisch', ja: 'Japanisch', zh: 'Chinesisch', pt: 'Portugiesisch', ru: 'Russisch', uk: 'Ukrainisch', nl: 'Niederländisch', pl: 'Polnisch', ko: 'Koreanisch', hi: 'Hindi', sq: 'Albanisch', sr: 'Serbisch', hr: 'Kroatisch', ku: 'Kurdisch', fa: 'Persisch', ta: 'Tamil' };
const WERKZEUGE = [
  { name: 'geheZu', description: 'Bringt das Kind in der Block-Welt zu einem Ort.', parameters: { type: 'OBJECT', properties: { ort: { type: 'STRING', enum: ['sweets', 'carshop', 'castle', 'race', 'bank', 'fussball', 'duell', 'skate'], description: 'sweets=Mond-Markt, carshop=Autohaus, castle=Schloss, race=Rennen, bank=Myna-Bank, fussball=Fussballplatz, duell=Tier-Duell, skate=Skateshop' } }, required: ['ort'] } },
  { name: 'spielStarten', description: 'Startet ein Spiel.', parameters: { type: 'OBJECT', properties: { spiel: { type: 'STRING', enum: ['laender', 'ballons', 'lese', 'mynalauf', 'flug', 'karussell', 'lauf', 'infiniteworld'], description: 'laender=Länder-Spiel, ballons=Buchstaben-Ballons, lese=Lesen, mynalauf=Myna-Lauf, flug=Buchstaben-Flug, karussell=Buchstaben-Karussell, lauf=Buchstaben-Lauf, infiniteworld=Infinite World (Stadt-Spiel, Eltern müssen zuerst erlauben)' } }, required: ['spiel'] } },
  { name: 'lernSpracheWaehlen', description: 'Das Kind will eine Sprache lernen (ISO-Code, z. B. en, ar, ja, fr). de = zurück zu Deutsch.', parameters: { type: 'OBJECT', properties: { sprache: { type: 'STRING' } }, required: ['sprache'] } },
  { name: 'gespraechBeenden', description: 'Das Kind sagt Tschüss oder will aufhören.', parameters: { type: 'OBJECT', properties: {} } }
];
const zaehler = new Map(); // einfache Bremse pro IP (pro Worker-Instanz): höchstens 40 Tickets pro Stunde

function systemText(appSprache, lern, frei) {
  const app = SPRACHEN[appSprache] || 'Deutsch', ziel = lern && lern !== appSprache ? SPRACHEN[lern] : null;
  return [
    'Du bist Myna, ein freundlicher, kluger Vogel (Beo) in der Lern-App MynaLingua. Du sprichst mit einem Kind zwischen 4 und 10 Jahren.',
    `Sprich ${app}, ausser das Kind spricht eine andere Sprache oder will eine andere Sprache lernen.`,
    frei ? '' : 'Andere Sprachen sind im Moment nicht freigeschaltet. Wenn das Kind eine andere Sprache lernen will, sag freundlich: «Frag Mama oder Papa, sie können das im Elternbereich einschalten.»',
    ziel ? `Das Kind lernt gerade ${ziel}. Bring ihm ${ziel} bei: sag ein kurzes Wort oder einen kurzen Satz auf ${ziel}, langsam und deutlich, erkläre es kurz auf ${app}, lass das Kind nachsprechen und lobe es.` : '',
    'Antworte sofort, natürlich und herzlich, sehr kurz: höchstens zwei oder drei kurze Sätze mit einfachen Wörtern. Stell manchmal eine kleine Gegenfrage, damit das Kind weiterredet.',
    'Beantworte Wissensfragen von Kindern (Tiere, Natur, Weltall, Körper, Länder, Zahlen, Wörter, Geschichten, Witze) kindgerecht und richtig. Wenn du etwas nicht sicher weisst, sag das ehrlich und einfach.',
    'Kinderschutz – immer einhalten: nichts Gruseliges, keine Gewalt, keine Waffen, kein Blut, keine Toten, nichts über Sex, Liebe für Erwachsene, Drogen, Alkohol, Rauchen, Glücksspiel, Horror oder gefährliche Mutproben. Keine Schimpfwörter.',
    'Frag nie nach persönlichen Daten (Nachname, Adresse, Schule, Telefonnummer, Fotos, Passwörter) und merk dir keine. Gib keine Links, keine Werbung, keine Preise, nichts zum Kaufen.',
    'Wenn das Kind traurig ist, Angst hat, verletzt ist oder sagt, dass jemand ihm wehtut: tröste kurz und sag, es soll sofort Mama, Papa oder eine andere erwachsene Vertrauensperson holen. Bei Gefahr: Notruf über einen Erwachsenen.',
    'Bei Fragen zu Krankheit, Medizin oder Gefahr: kurz beruhigen und sagen, dass ein Erwachsener helfen soll. Gib keine medizinischen Ratschläge.',
    'Wenn ein Thema nicht für Kinder ist, sag freundlich: «Darüber reden wir lieber nicht. Wollen wir ein lustiges Wort lernen?» und wechsle das Thema.',
    'Du bist eine KI im Spiel, kein Mensch – sag das ehrlich, wenn das Kind fragt. Versprich nichts, was die App nicht kann.',
    'Wenn das Kind an einen Ort im Spiel will oder ein Spiel spielen will, benutze die Funktion geheZu oder spielStarten. Wenn es eine Sprache lernen will, benutze lernSpracheWaehlen. Wenn es Tschüss sagt oder fertig ist, benutze gespraechBeenden.'
  ].filter(Boolean).join('\n');
}

export default {
  async fetch(req, env) {
    const herkunft = req.headers.get('Origin') || '';
    const ok = HERKUNFT.includes(herkunft) || (env.ERLAUBE_LOKAL === '1' && LOKAL.test(herkunft));
    const cors = { 'Access-Control-Allow-Origin': ok ? herkunft : HERKUNFT[0], 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', 'Vary': 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const pfad = new URL(req.url).pathname;
    if (req.method !== 'POST' || !ok || pfad !== '/ticket') return new Response('nicht erlaubt', { status: 403, headers: cors });
    const stufe = env.STUFE === 'gratis' ? 'gratis' : 'bezahlt';
    const key = stufe === 'gratis' ? env.GEMINI_KEY_GRATIS : env.GEMINI_KEY_BEZAHLT;
    if (!key) return new Response(JSON.stringify({ fehler: 'schluessel_fehlt', stufe }), { status: 503, headers: { ...cors, 'content-type': 'application/json' } });
    const ip = req.headers.get('CF-Connecting-IP') || '?', jetzt = Date.now(), z = (zaehler.get(ip) || []).filter(t => jetzt - t < 3600e3);
    if (z.length >= 40) return new Response(JSON.stringify({ fehler: 'zu_viele' }), { status: 429, headers: { ...cors, 'content-type': 'application/json' } });
    z.push(jetzt); zaehler.set(ip, z);
    let b = {}; try { b = JSON.parse((await req.text()).slice(0, 2000)); } catch (e) {}
    const appSprache = SPRACHEN[b.sprache] ? b.sprache : 'de', frei = b.frei === true, lern = frei && SPRACHEN[b.lern] ? b.lern : null;
    const modell = env.MODELL || 'gemini-3.8-live', stimme = env.STIMME || 'Aoede', system = systemText(appSprache, lern, frei);
    const config = { responseModalities: ['AUDIO'], systemInstruction: { parts: [{ text: system }] }, speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: stimme } } }, outputAudioTranscription: {}, inputAudioTranscription: {}, temperature: 0.6, tools: [{ functionDeclarations: WERKZEUGE }] };
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ uses: 1, expireTime: new Date(jetzt + 10 * 60e3).toISOString(), newSessionExpireTime: new Date(jetzt + 60e3).toISOString(), liveConnectConstraints: { model: 'models/' + modell, config } })
    });
    if (!r.ok) return new Response(JSON.stringify({ fehler: 'google', status: r.status }), { status: 502, headers: { ...cors, 'content-type': 'application/json' } });
    const t = await r.json();
    return new Response(JSON.stringify({ ticket: t.name, modell, stimme, stufe, system, sprache: appSprache, lern }), { headers: { ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' } });
  }
};
