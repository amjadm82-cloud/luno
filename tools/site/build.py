# Baut die Webseite mynalingua.com (Ordner site/) auf Deutsch und Englisch: python3 tools/site/build.py
import os, shutil, datetime
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),"..",".."))
OUT=os.path.join(ROOT,"site"); shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT)
MAIL="support@mynalingua.com"; CO="Medisonia GmbH"; ADR="Im langen Loh 147A, 4054 Basel, Schweiz"; ADR_EN="Im langen Loh 147A, 4054 Basel, Switzerland"; UID="CHE-492.098.227"
STAND=datetime.date.today().strftime("%d.%m.%Y")
CSS="""*{box-sizing:border-box}body{margin:0;font:17px/1.6 Nunito,system-ui,-apple-system,Segoe UI,sans-serif;color:#2a2160;background:#fffdf5}
header{background:radial-gradient(circle at 30% 20%,#4a3fb8,#2a2373 55%,#141a3d);color:#fff;padding:18px 20px}
.top{max-width:960px;margin:auto;display:flex;align-items:center;gap:12px;flex-wrap:wrap}.top a{color:#fff;text-decoration:none}.logo{display:flex;align-items:center;gap:10px;font-weight:900;font-size:1.4rem}
.logo img{width:44px;height:44px;border-radius:12px}nav{margin-left:auto;display:flex;gap:14px;flex-wrap:wrap;font-weight:700;font-size:.95rem}nav a{opacity:.9}
main{max-width:860px;margin:auto;padding:26px 20px 60px}h1{font-size:2rem;line-height:1.2;margin:.3em 0}h2{margin-top:1.6em;font-size:1.3rem}
.hero{display:grid;grid-template-columns:1fr 260px;gap:24px;align-items:center}.hero img{width:100%;border-radius:40px;box-shadow:0 10px 40px #2a237344}
@media(max-width:700px){.hero{grid-template-columns:1fr}.hero img{max-width:220px;margin:auto}}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin:20px 0}.card{background:#fff;border:3px solid #e6e1ff;border-radius:20px;padding:14px 16px}
.card b{display:block;font-size:1.1rem}.badge{display:inline-block;background:#5ee6c4;color:#2a2160;border-radius:14px;padding:6px 14px;font-weight:900;margin:4px 6px 4px 0}
table{border-collapse:collapse;width:100%;margin:10px 0}td,th{border:1px solid #e6e1ff;padding:8px;text-align:left;vertical-align:top;font-size:.95rem}th{background:#f4f1ff}
footer{border-top:3px solid #e6e1ff;padding:18px 20px;text-align:center;font-size:.9rem}footer a{color:#3d2fd0;margin:0 8px}.lang{font-weight:900}a{color:#3d2fd0}
.note{background:#f4f1ff;border-radius:14px;padding:12px 16px}"""
P={ # Seiten-Pfade je Sprache
 "de":{"pricing":"/preise/","home":"/","privacy":"/datenschutz/","terms":"/nutzungsbedingungen/","support":"/support/","imprint":"/impressum/","delete":"/konto-loeschen/","account":"/konto/"},
 "en":{"pricing":"/en/pricing/","home":"/en/","privacy":"/en/privacy/","terms":"/en/terms/","support":"/en/support/","imprint":"/en/imprint/","delete":"/en/delete-account/","account":"/en/account/"}}
NAV={"de":[("pricing","Preise"),("privacy","Datenschutz"),("terms","Nutzungsbedingungen"),("support","Hilfe & Kontakt"),("imprint","Impressum"),("account","🔑 Anmelden")],"en":[("pricing","Prices"),("privacy","Privacy"),("terms","Terms"),("support","Help & contact"),("imprint","Imprint"),("account","🔑 Sign in")]}
def page(lang,key,title,body):
    other="en" if lang=="de" else "de"
    depth=P[lang][key].strip("/").count("/")+(1 if P[lang][key].strip("/") else 0); up="../"*depth or "./"
    rel=lambda u: up+u.lstrip("/") if u.startswith("/") else u
    nav="".join(f'<a href="{P[lang][k]}">{t}</a>' for k,t in NAV[lang])+f'<a class="lang" href="{P[other][key]}">{"English" if lang=="de" else "Deutsch"}</a>'
    foot=" · ".join(f'<a href="{P[lang][k]}">{t}</a>' for k,t in NAV[lang]+[("delete","Konto löschen" if lang=="de" else "Delete account")])
    html_body=body
    html=f"""<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} – MynaLingua</title><meta name="description" content="{'MynaLingua – Lernspiele: Lesen & Sprechen. Für Kinder ab 4 Jahren, ohne Werbung.' if lang=='de' else 'MynaLingua – Learning games: read & speak. For children from age 4, no ads.'}">
<link rel="icon" href="/img/icon.png"><link rel="stylesheet" href="/style.css"></head><body>
<header><div class="top"><a class="logo" href="{P[lang]['home']}"><img src="/img/icon.png" alt="">MynaLingua</a><nav>{nav}</nav></div></header>
<main>{body}</main><footer>{foot}<br>© {datetime.date.today().year} {CO}, Basel</footer></body></html>"""
    import re as _re
    html=_re.sub(r'(href|src)="(/[^"]*)"',lambda m:m.group(1)+'="'+rel(m.group(2))+'"',html)
    d=os.path.join(OUT,P[lang][key].strip("/")); os.makedirs(d,exist_ok=True); open(os.path.join(d,"index.html"),"w").write(html)
with open(os.path.join(OUT,"style.css"),"w") as f: f.write(CSS)
os.makedirs(os.path.join(OUT,"img")); 
from PIL import Image
Image.open(os.path.join(ROOT,"app/assets/icon-only.png")).convert("RGB").resize((512,512)).save(os.path.join(OUT,"img/icon.png"),optimize=True)
open(os.path.join(OUT,"CNAME"),"w").write("mynalingua.com\n")
open(os.path.join(OUT,".nojekyll"),"w").write("")

# ---------------- Startseite ----------------
page("de","home","Lernspiele: Lesen & Sprechen",f"""<div class="hero"><div><h1>MynaLingua<br><small style="font-size:1.2rem">Lernspiele: Lesen &amp; Sprechen</small></h1>
<p>Myna ist ein freundlicher sprechender Vogel, der alles nachspricht. Mit Myna lernen Kinder ab 4 Jahren Buchstaben, Wörter und erste Sätze – in kleinen Spielen und in einer eigenen 3D-Block-Welt.</p>
<p><span class="badge">Deutsch &amp; Englisch</span><span class="badge">ohne Werbung</span><span class="badge">ohne Tracking</span><span class="badge">offline spielbar</span></p></div><img src="/img/icon.png" alt="Myna, der sprechende Vogel"></div>
<div class="cards"><div class="card"><b>🔤 Buchstaben finden</b>Rennen, Ballons, Karussell und Raketen-Flug: Buchstaben in der richtigen Reihenfolge sammeln.</div>
<div class="card"><b>🎤 Wörter sprechen</b>Wort laut sagen – Myna hört zu und freut sich mit. Ohne Mikrofon geht es auch mit Tippen.</div>
<div class="card"><b>🧱 Block-Welt</b>Wörter sammeln, ein Haus bauen, Autos kaufen und gesund essen – mit Spielgeld, nie mit echtem Geld.</div>
<div class="card"><b>👥 Zusammen spielen</b>Zwei Geschwister im eigenen Familienraum – ohne Chat, ohne Fremde.</div></div>
<h2>Für Eltern</h2><p>Elternbereich mit Elternsperre, Kinderprofile (nur Vorname und Tierbild), optionales Elternkonto zum Synchronisieren. Ein Abo gilt für 2 Kinder (2 Kinderprofile, 2 Geräte gleichzeitig): MynaLingua Familie CHF 10 pro Monat oder CHF 60 pro Jahr; Familie Plus (4 Kinder) und Familie Max (6 Kinder) für grössere Familien; jeweils 7 Tage gratis.</p>
<p>Fragen? <a href="mailto:{MAIL}">{MAIL}</a></p>""")
page("en","home","Learning games: read & speak",f"""<div class="hero"><div><h1>MynaLingua<br><small style="font-size:1.2rem">Learning games: read &amp; speak</small></h1>
<p>Myna is a friendly talking bird who repeats everything you say. With Myna, children from age 4 learn letters, words and first sentences – in small games and in their own 3D block world.</p>
<p><span class="badge">German &amp; English</span><span class="badge">no ads</span><span class="badge">no tracking</span><span class="badge">plays offline</span></p></div><img src="/img/icon.png" alt="Myna, the talking bird"></div>
<div class="cards"><div class="card"><b>🔤 Find letters</b>Races, balloons, a carousel and a rocket flight: collect letters in the right order.</div>
<div class="card"><b>🎤 Speak words</b>Say the word out loud – Myna listens and cheers. Without a microphone, children can tap instead.</div>
<div class="card"><b>🧱 Block World</b>Collect words, build a house, buy cars and eat healthy food – with play money, never real money.</div>
<div class="card"><b>👥 Play together</b>Two siblings in their own family room – no chat, no strangers.</div></div>
<h2>For parents</h2><p>Parents' area with parental gate, up to 4 child profiles (first name and animal picture only), optional parent account for syncing. MynaLingua Family: CHF 10 per month or CHF 60 per year (only CHF 5 per month), each with a 7-day free trial, via Apple or Google Play.</p>
<p>Questions? <a href="mailto:{MAIL}">{MAIL}</a></p>""")

# ---------------- Datenschutz ----------------
page("de","privacy","Datenschutzerklärung",f"""<h1>Datenschutzerklärung</h1><p>Stand: {STAND}</p>
<p class="note">Kurz gesagt: MynaLingua zeigt keine Werbung, nutzt kein Tracking und keine Analyse-Werkzeuge und speichert keine Sprachaufnahmen. Ohne Elternkonto bleiben alle Angaben nur auf dem Gerät.</p>
<h2>1. Verantwortlich</h2><p>{CO}, {ADR}, UID {UID}. Kontakt: <a href="mailto:{MAIL}">{MAIL}</a>.<br>Diese Erklärung gilt für die App MynaLingua (iOS, Android) und die Webseite mynalingua.com. Sie richtet sich nach dem Schweizer Datenschutzgesetz (DSG), der EU-Datenschutz-Grundverordnung (DSGVO) und dem US-Kinderschutzgesetz COPPA.</p>
<h2>2. Kinder</h2><p>MynaLingua ist für Kinder ab 4 Jahren gemacht. Kinder müssen keine persönlichen Angaben machen. Ein Elternkonto kann nur ein Elternteil im Elternbereich anlegen, der durch eine Elternsperre geschützt ist. Kinderprofile enthalten nur einen Vornamen oder Spitznamen und ein Tierbild – kein Geburtsdatum, keine Fotos, keinen Standort. Es gibt keinen Chat, keine öffentlichen Ranglisten und keinen Kontakt zu fremden Personen. Eltern können jederzeit Auskunft verlangen, Angaben ändern oder alles löschen.</p>
<h2>3. Welche Daten wir bearbeiten</h2><table><tr><th>Bereich</th><th>Daten</th><th>Zweck und Speicherort</th></tr>
<tr><td>Ohne Elternkonto</td><td>Kinderprofile (Vorname/Spitzname, Tierbild), Spielstand, Spracheinstellung</td><td>Nur lokal auf dem Gerät. Wir erhalten diese Daten nicht.</td></tr>
<tr><td>Elternkonto (optional)</td><td>E-Mail-Adresse und Passwort (verschlüsselt) oder Anmeldung mit Apple/Google; Kinderprofile und Spielstand; Familien-Code</td><td>Synchronisieren auf mehreren Geräten und Familienraum. Gespeichert bei Google Firebase (Authentication, Cloud Firestore), Rechenzentrum in Europa.</td></tr>
<tr><td>Abo</td><td>Kaufbelege, anonyme App-Kennung bzw. Konto-Kennung, Land, Gerätetyp</td><td>Abo prüfen und auf Geräten der Familie freischalten. Zahlung über Apple bzw. Google oder – beim Kauf auf mynalingua.com – über RevenueCat Web Billing mit dem Zahlungsdienst Stripe (Kartendaten gehen direkt an Stripe). Abo-Verwaltung über RevenueCat. Wir erhalten keine Kartendaten.</td></tr>
<tr><td>Mikrofon</td><td>Gesprochene Wörter des Kindes, nur solange der Mikrofon-Knopf leuchtet</td><td>Die Spracherkennung des Geräts (Apple bzw. Google) wandelt Sprache in Text um, wenn möglich direkt auf dem Gerät. Aufnahmen werden von uns weder gespeichert noch empfangen. Ein Server-Dienst zur Spracherkennung wird nicht verwendet.</td></tr>
<tr><td>Freundes-Familien (optional)</td><td>Name, den die Eltern für ihre Familie wählen; Vorname/Spitzname, Tierbild und Spielfigur der Kinder; Einladungs-Code (24 Stunden gültig, einmalig)</td><td>Nur wenn die Eltern BEIDER Familien im Elternbereich zustimmen, sehen die Kinder sich beim „Zusammen spielen“ und können sich zur Block-Welt oder zum Rennen einladen. Kein Chat, keine freie Texteingabe, keine Suche nach Namen, keine öffentlichen Räume. Jede Familie kann die Verbindung jederzeit entfernen; dann werden die Daten der anderen Familie gelöscht. Gespeichert bei Google Firebase (Cloud Firestore, Europa).</td></tr>
<tr><td>Zusammen spielen</td><td>Technische Verbindungsdaten (IP-Adressen, zufällige Raum-Kennung)</td><td>Bis zu 6 Geräte der Familie bzw. bestätigter Freundes-Familien verbinden sich direkt (WebRTC). Für den Verbindungsaufbau werden ein Vermittlungs-Server (PeerJS) und STUN-Server (Google, Twilio) genutzt. Spielinhalte werden nicht gespeichert.</td></tr>
<tr><td>Webseite</td><td>Server-Protokolle (IP-Adresse, Zeit, Seite)</td><td>Betrieb und Sicherheit der Webseite. Keine Werbe- oder Analyse-Cookies. Wer sich auf der Seite „Anmelden“ ins Elternkonto einloggt, dem speichert der Browser ein technisch notwendiges Anmelde-Token (Firebase Authentication).</td></tr></table>
<h2>4. Was wir nicht tun</h2><p>Keine Werbung, keine Werbe-ID, kein Tracking, keine Analyse- oder Marketing-Werkzeuge von Drittanbietern, kein Verkauf oder Weitergabe von Daten, keine Profilbildung.</p>
<h2>5. Auftragsbearbeiter und Übermittlung ins Ausland</h2><p>Google Ireland Ltd. / Google LLC (Firebase), RevenueCat Inc. (USA), Stripe Payments Europe Ltd. (Irland) / Stripe Inc. (Zahlungen auf der Webseite), Apple Inc. und Google LLC (App Stores, Spracherkennung des Geräts), PeerJS-Vermittlung und STUN-Server. Bei Übermittlungen in die USA stützen wir uns auf das Swiss-U.S. bzw. EU-U.S. Data Privacy Framework oder Standardvertragsklauseln.</p>
<h2>6. Aufbewahrung und Löschung</h2><p>Daten im Elternkonto bleiben gespeichert, bis das Konto gelöscht wird. Das Konto lässt sich direkt in der App löschen (Elternbereich → Konto löschen) oder per E-Mail; siehe <a href="/konto-loeschen/">Konto löschen</a>. Dabei werden Konto, Kinderprofile, Spielstand und Familien-Code sofort gelöscht, Sicherungskopien spätestens nach 30 Tagen. Kaufbelege müssen wir aus gesetzlichen Gründen bis zu 10 Jahre aufbewahren.</p>
<h2>7. Rechte</h2><p>Eltern haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenherausgabe und Widerspruch sowie das Recht, eine Einwilligung zu widerrufen. Anfragen an <a href="mailto:{MAIL}">{MAIL}</a>. Beschwerden sind beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) oder bei einer Aufsichtsbehörde in der EU möglich.</p>
<h2>8. Sicherheit</h2><p>Verbindungen sind verschlüsselt (HTTPS/TLS). Der Zugriff auf Familiendaten ist durch Zugriffsregeln so beschränkt, dass jede Familie nur ihre eigenen Daten sieht.</p>
<h2>9. Änderungen</h2><p>Wir passen diese Erklärung an, wenn sich die App ändert. Es gilt die aktuelle Fassung auf dieser Seite.</p>""")
page("en","privacy","Privacy policy",f"""<h1>Privacy policy</h1><p>Last updated: {STAND}</p>
<p class="note">In short: MynaLingua shows no ads, uses no tracking and no analytics tools, and does not store voice recordings. Without a parent account, everything stays on the device.</p>
<h2>1. Controller</h2><p>{CO}, {ADR_EN}, UID {UID}. Contact: <a href="mailto:{MAIL}">{MAIL}</a>.<br>This policy applies to the MynaLingua app (iOS, Android) and the website mynalingua.com. It follows the Swiss Federal Act on Data Protection (FADP), the EU General Data Protection Regulation (GDPR) and the US Children's Online Privacy Protection Act (COPPA).</p>
<h2>2. Children</h2><p>MynaLingua is made for children from age 4. Children do not have to provide any personal information. A parent account can only be created by a parent in the parents' area, which is protected by a parental gate. Child profiles contain only a first name or nickname and an animal picture – no date of birth, no photos, no location. There is no chat, no public leaderboard and no contact with strangers. Parents can request access, change details or delete everything at any time.</p>
<h2>3. Data we process</h2><table><tr><th>Area</th><th>Data</th><th>Purpose and storage</th></tr>
<tr><td>Without parent account</td><td>Child profiles (first name/nickname, animal picture), game progress, language setting</td><td>Stored only on the device. We do not receive this data.</td></tr>
<tr><td>Parent account (optional)</td><td>Email address and password (encrypted) or Sign in with Apple/Google; child profiles and progress; family code</td><td>Sync across devices and family room. Stored with Google Firebase (Authentication, Cloud Firestore), data centre in Europe.</td></tr>
<tr><td>Subscription</td><td>Purchase receipts, anonymous app ID or account ID, country, device type</td><td>Check the subscription and unlock it on the family's devices. Payment via Apple or Google or – when buying on mynalingua.com – via RevenueCat Web Billing with the payment provider Stripe (card details go directly to Stripe). Subscription management via RevenueCat. We never receive card details.</td></tr>
<tr><td>Microphone</td><td>Words spoken by the child, only while the microphone button is lit</td><td>The device's speech recognition (Apple or Google) turns speech into text, on the device where possible. We neither store nor receive recordings. No server speech-recognition service is used.</td></tr>
<tr><td>Friend families (optional)</td><td>Name the parents choose for their family; first name/nickname, animal picture and game character of the children; invitation code (valid 24 hours, single use)</td><td>Only when the parents of BOTH families agree in the parents' area can the children see each other under “Play together” and invite each other to Block World or the race. No chat, no free text, no name search, no public rooms. Each family can remove the connection at any time; the other family's data is then deleted. Stored with Google Firebase (Cloud Firestore, Europe).</td></tr>
<tr><td>Playing together</td><td>Technical connection data (IP addresses, random room ID)</td><td>Up to 6 devices of the family or of confirmed friend families connect directly (WebRTC). A signalling server (PeerJS) and STUN servers (Google, Twilio) are used to set up the connection. Game content is not stored.</td></tr>
<tr><td>Website</td><td>Server logs (IP address, time, page)</td><td>Operation and security of the website. No advertising or analytics cookies. When a parent signs in on the “Sign in” page, the browser stores a technically necessary sign-in token (Firebase Authentication).</td></tr></table>
<h2>4. What we do not do</h2><p>No ads, no advertising ID, no tracking, no third-party analytics or marketing tools, no selling or sharing of data, no profiling.</p>
<h2>5. Processors and international transfers</h2><p>Google Ireland Ltd. / Google LLC (Firebase), RevenueCat Inc. (USA), Stripe Payments Europe Ltd. (Irland) / Stripe Inc. (Zahlungen auf der Webseite), Apple Inc. and Google LLC (app stores, on-device speech recognition), PeerJS signalling and STUN servers. For transfers to the USA we rely on the Swiss-U.S. / EU-U.S. Data Privacy Framework or standard contractual clauses.</p>
<h2>6. Retention and deletion</h2><p>Parent account data is kept until the account is deleted. The account can be deleted directly in the app (parents' area → Delete account) or by email; see <a href="/en/delete-account/">Delete account</a>. Account, child profiles, progress and family code are deleted immediately, backups within 30 days at the latest. Purchase records may have to be kept for up to 10 years for legal reasons.</p>
<h2>7. Your rights</h2><p>Parents have the right to access, rectification, erasure, restriction, data portability and objection, and may withdraw consent at any time. Requests to <a href="mailto:{MAIL}">{MAIL}</a>. Complaints can be made to the Swiss Federal Data Protection and Information Commissioner (FDPIC) or an EU supervisory authority.</p>
<h2>8. Security</h2><p>Connections are encrypted (HTTPS/TLS). Access rules ensure that each family can only see its own data.</p>
<h2>9. Changes</h2><p>We update this policy when the app changes. The current version on this page applies.</p>""")

# ---------------- Nutzungsbedingungen ----------------
page("de","terms","Nutzungsbedingungen",f"""<h1>Nutzungsbedingungen</h1><p>Stand: {STAND}</p>
<h2>1. Anbieter</h2><p>{CO}, {ADR}, UID {UID}, <a href="mailto:{MAIL}">{MAIL}</a>.</p>
<h2>2. Leistung</h2><p>MynaLingua ist eine Lern-App mit Spielen zum Lesen und Sprechen auf Deutsch und Englisch. Ein Teil der Spiele ist gratis. Mit einem Abo („MynaLingua Familie“, „Familie Plus“ oder „Familie Max“) sind alle Spiele und Inhalte freigeschaltet.</p>
<h2>3. Abo</h2><ul><li>Drei Abo-Stufen: «Familie» (bis 2 Kinderprofile, 2 Geräte gleichzeitig) CHF 10 pro Monat oder CHF 60 pro Jahr; «Familie Plus» (bis 4 Kinderprofile, 4 Geräte gleichzeitig) CHF 16 pro Monat oder CHF 96 pro Jahr; «Familie Max» (bis 6 Kinderprofile, 6 Geräte gleichzeitig) CHF 22 pro Monat oder CHF 132 pro Jahr. Ein Wechsel zwischen den Stufen ist jederzeit möglich. Das Abo kann in der App (App Store bzw. Google Play) oder auf mynalingua.com gekauft werden. In der App gelten die dort angezeigten Preise in der jeweiligen Landeswährung.</li>
<li>Alle Abos beginnen mit 7 Tagen gratis. Wird nicht mindestens 24 Stunden vor Ende der Gratis-Zeit gekündigt, beginnt das bezahlte Abo.</li>
<li>Das Abo verlängert sich automatisch um die gleiche Dauer, wenn es nicht mindestens 24 Stunden vor Ablauf gekündigt wird. Die Abrechnung erfolgt über das Konto bei Apple bzw. Google oder – beim Kauf auf mynalingua.com – per Karte über unseren Zahlungsdienst (RevenueCat/Stripe).</li>
<li>Kündigen und verwalten: in den Abo-Einstellungen von Apple (Einstellungen → Name → Abonnements) bzw. Google Play (Profil → Zahlungen und Abos); auf der Webseite gekaufte Abos unter mynalingua.com → Anmelden → Abo verwalten oder über den Link in der Bestätigungs-E-Mail. Das Löschen der App oder des Elternkontos beendet das Abo nicht.</li>
<li>Erstattungen: bei Käufen in der App nach den Regeln von Apple bzw. Google; bei Käufen auf der Webseite erstatten wir auf Anfrage an {MAIL} innerhalb von 14 Tagen nach der ersten Zahlung.</li><li>Das Abo gilt für das Elternkonto. Die Familienfreigabe von Apple ist ausgeschaltet. Andere Familien (z. B. Freundes-Familien im Mehrspieler) brauchen ein eigenes Konto und Abo.</li>
<li>Mit einem Elternkonto gilt das Abo auf allen Geräten, die mit diesem Konto angemeldet sind – egal ob es in der App oder auf der Webseite gekauft wurde.</li></ul>
<h2>4. Spielgeld</h2><p>Mond-Taler, Autos und andere Belohnungen in den Spielen sind reines Spielgeld. Sie können nicht mit echtem Geld gekauft, ausbezahlt oder getauscht werden.</p>
<h2>5. Elternbereich und Konto</h2><p>Einstellungen, Käufe, Links und das Elternkonto sind durch eine Elternsperre geschützt. Eltern sind für ihre Zugangsdaten verantwortlich und können das Konto jederzeit in der App löschen.</p>
<h2>6. Nutzung</h2><p>Die App ist für den privaten Gebrauch in der Familie bestimmt. Inhalte, Figuren (z. B. Myna) und Programmcode sind urheberrechtlich geschützt.</p>
<h2>7. Haftung</h2><p>Wir bemühen uns um eine fehlerfreie und kindgerechte App, können aber keine ununterbrochene Verfügbarkeit garantieren. Die Haftung ist im gesetzlich zulässigen Umfang auf Vorsatz und grobe Fahrlässigkeit beschränkt.</p>
<h2>8. Recht und Gerichtsstand</h2><p>Es gilt Schweizer Recht. Gerichtsstand ist Basel, soweit gesetzlich zulässig. Zwingende Verbraucherschutzrechte des Wohnsitzlandes bleiben vorbehalten.</p>
<p>Datenschutz: siehe <a href="/datenschutz/">Datenschutzerklärung</a>.</p>""")
page("en","terms","Terms of use",f"""<h1>Terms of use</h1><p>Last updated: {STAND}</p>
<h2>1. Provider</h2><p>{CO}, {ADR_EN}, UID {UID}, <a href="mailto:{MAIL}">{MAIL}</a>.</p>
<h2>2. Service</h2><p>MynaLingua is a learning app with games for reading and speaking in German and English. Some games are free. A subscription (“MynaLingua Family”, “Family Plus” or “Family Max”) unlocks all games and content.</p>
<h2>3. Subscription</h2><ul><li>Three plans: “Family” (up to 2 child profiles, 2 devices at once) CHF 10 per month or CHF 60 per year; “Family Plus” (up to 4 child profiles, 4 devices at once) CHF 16 per month or CHF 96 per year; “Family Max” (up to 6 child profiles, 6 devices at once) CHF 22 per month or CHF 132 per year. You can switch plans at any time. The subscription can be bought in the app (App Store or Google Play) or on mynalingua.com. In the app, the prices shown there in your local currency apply.</li>
<li>All plans start with a 7-day free trial. If you do not cancel at least 24 hours before the end of the trial, the paid subscription begins.</li>
<li>The subscription renews automatically for the same period unless cancelled at least 24 hours before it ends. Payment is charged to your Apple or Google account or – when bought on mynalingua.com – to your card via our payment provider (RevenueCat/Stripe).</li>
<li>Cancel and manage: in the subscription settings of Apple (Settings → your name → Subscriptions) or Google Play (Profile → Payments &amp; subscriptions); subscriptions bought on the website at mynalingua.com → Sign in → Manage subscription or via the link in the confirmation email. Deleting the app or the parent account does not cancel the subscription.</li>
<li>Refunds: for in-app purchases according to the rules of Apple or Google; for website purchases we refund on request to {MAIL} within 14 days of the first payment.</li><li>The subscription belongs to the parent account. Apple Family Sharing is turned off. Other families (e.g. friend families in multiplayer) need their own account and subscription.</li>
<li>With a parent account, the subscription applies to all devices signed in with that account – whether it was bought in the app or on the website.</li></ul>
<h2>4. Play money</h2><p>Moon coins, cars and other rewards in the games are play money only. They cannot be bought with real money, paid out or exchanged.</p>
<h2>5. Parents' area and account</h2><p>Settings, purchases, links and the parent account are protected by a parental gate. Parents are responsible for their login details and can delete the account in the app at any time.</p>
<h2>6. Use</h2><p>The app is intended for private family use. Content, characters (e.g. Myna) and code are protected by copyright.</p>
<h2>7. Liability</h2><p>We aim for an error-free, child-friendly app but cannot guarantee uninterrupted availability. Liability is limited to intent and gross negligence to the extent permitted by law.</p>
<h2>8. Law and jurisdiction</h2><p>Swiss law applies. Place of jurisdiction is Basel, to the extent permitted by law. Mandatory consumer protection rights of your country of residence remain unaffected.</p>
<p>Privacy: see <a href="/en/privacy/">Privacy policy</a>.</p>""")

# ---------------- Hilfe, Impressum, Konto löschen ----------------
page("de","support","Hilfe & Kontakt",f"""<h1>Hilfe &amp; Kontakt</h1><p>Schreib uns: <a href="mailto:{MAIL}">{MAIL}</a> – wir antworten in der Regel innerhalb von 2 Werktagen.</p>
<h2>Häufige Fragen</h2><p><b>Das Mikrofon geht nicht.</b><br>iPhone/iPad: Einstellungen → MynaLingua → Mikrofon und Spracherkennung einschalten. Android: Einstellungen → Apps → MynaLingua → Berechtigungen → Mikrofon → Zulassen. Ohne Mikrofon kann Ihr Kind auch tippen statt sprechen.</p>
<p><b>Wie spielen zwei Kinder zusammen?</b><br>Im Elternbereich mit dem Elternkonto anmelden. Auf dem zweiten Gerät mit demselben Konto anmelden oder den 6-stelligen Familien-Code eingeben. Dann in der Block-Welt „Zusammen spielen“ wählen.</p>
<p><b>Ich habe ein neues Gerät.</b><br>Mit dem Elternkonto anmelden und im Elternbereich „Käufe wiederherstellen“ tippen.</p>
<p><b>Wie kündige ich das Abo?</b><br>In den Abo-Einstellungen von Apple bzw. Google Play. Siehe <a href="/nutzungsbedingungen/">Nutzungsbedingungen</a>.</p>
<p><b>Wie lösche ich alle Daten?</b><br>Siehe <a href="/konto-loeschen/">Konto löschen</a>.</p>""")
page("en","support","Help & contact",f"""<h1>Help &amp; contact</h1><p>Write to us: <a href="mailto:{MAIL}">{MAIL}</a> – we usually reply within 2 working days.</p>
<h2>Frequently asked questions</h2><p><b>The microphone does not work.</b><br>iPhone/iPad: Settings → MynaLingua → turn on Microphone and Speech Recognition. Android: Settings → Apps → MynaLingua → Permissions → Microphone → Allow. Without a microphone your child can tap instead of speaking.</p>
<p><b>How can two children play together?</b><br>Sign in with the parent account in the parents' area. On the second device, sign in with the same account or enter the 6-digit family code. Then choose “Play together” in Block World.</p>
<p><b>I have a new device.</b><br>Sign in with the parent account and tap “Restore purchases” in the parents' area.</p>
<p><b>How do I cancel the subscription?</b><br>In the subscription settings of Apple or Google Play. See <a href="/en/terms/">Terms</a>.</p>
<p><b>How do I delete all data?</b><br>See <a href="/en/delete-account/">Delete account</a>.</p>""")
page("de","imprint","Impressum",f"""<h1>Impressum</h1><p><b>{CO}</b><br>{ADR}<br>UID: {UID}<br>Vertretungsberechtigt: Dr. med. Amjad Mallisho, Geschäftsführer<br>E-Mail: <a href="mailto:{MAIL}">{MAIL}</a></p>
<p>Haftungsausschluss: Für Inhalte externer Links sind ausschliesslich deren Betreiber verantwortlich.</p>""")
page("en","imprint","Imprint",f"""<h1>Imprint</h1><p><b>{CO}</b><br>{ADR_EN}<br>UID: {UID}<br>Authorised representative: Dr. med. Amjad Mallisho, Managing Director<br>Email: <a href="mailto:{MAIL}">{MAIL}</a></p>
<p>Disclaimer: the operators of external links are solely responsible for their content.</p>""")
page("de","delete","Konto löschen",f"""<h1>Elternkonto und Daten löschen</h1>
<h2>In der App (sofort)</h2><ol><li>MynaLingua öffnen und oben rechts auf <b>Eltern</b> tippen.</li><li>Die Elternsperre lösen.</li><li>Unter <b>Elternkonto</b> auf <b>Konto löschen</b> tippen und mit <b>LÖSCHEN</b> bestätigen.</li></ol>
<h2>Per E-Mail</h2><p>Schreiben Sie von der E-Mail-Adresse Ihres Elternkontos an <a href="mailto:{MAIL}?subject=Konto%20l%C3%B6schen">{MAIL}</a> mit dem Betreff „Konto löschen“. Wir löschen das Konto innerhalb von 30 Tagen und bestätigen es per E-Mail.</p>
<h2>Was gelöscht wird</h2><p>Elternkonto (E-Mail bzw. Apple/Google-Anmeldung), alle Kinderprofile, Spielstände und der Familien-Code. Daten, die nur auf einem Gerät gespeichert sind, verschwinden, wenn die App gelöscht wird. Kaufbelege müssen aus gesetzlichen Gründen aufbewahrt werden.</p>
<p class="note">Ein laufendes Abo wird durch das Löschen nicht beendet. Bitte zusätzlich bei Apple bzw. Google Play kündigen.</p>""")
page("en","delete","Delete account",f"""<h1>Delete parent account and data</h1>
<h2>In the app (immediately)</h2><ol><li>Open MynaLingua and tap <b>Parents</b> at the top right.</li><li>Solve the parental gate.</li><li>Under <b>Parent account</b>, tap <b>Delete account</b> and confirm with <b>DELETE</b>.</li></ol>
<h2>By email</h2><p>Write from your parent account's email address to <a href="mailto:{MAIL}?subject=Delete%20account">{MAIL}</a> with the subject “Delete account”. We delete the account within 30 days and confirm by email.</p>
<h2>What is deleted</h2><p>The parent account (email or Apple/Google sign-in), all child profiles, progress and the family code. Data stored only on a device disappears when the app is deleted. Purchase records must be kept for legal reasons.</p>
<p class="note">Deleting the account does not cancel an active subscription. Please also cancel it with Apple or Google Play.</p>""")
print("site/ gebaut:",sum(len(f) for _,_,f in os.walk(OUT)),"Dateien")

# ---------------- Preise (3 Abo-Stufen: 1 Abo = 2 Kinder) ----------------
TIERS=[("familie","Familie","Family",2,10,60),("familieplus","Familie Plus","Family Plus",4,16,96),("familiemax","Familie Max","Family Max",6,22,132)]
PR={"de":dict(t="Preise",h="Gratis ausprobieren – dann weiterlernen",free="Gratis",freeP="CHF 0",
  fl=["Die ganze Block-Welt zum Ausprobieren: Läden, Autohaus, Autos fahren und fliegen, Haus bauen, Mond-Markt","Myna auf der Schulter spricht mit","<b>10 Wörter pro Sprache</b> (Deutsch und Englisch) zum Hören, Finden und Nachsprechen","Ohne Konto, ohne Werbung"],
  ml=["<b>Alle Wörter aller Stufen</b>: Laute, erste Wörter in Themen, Sätze – weitere Stufen folgen laufend","Alle Lernspiele, Autorennen, Länder-Spiel und Myna-Lauf","Zusammen spielen im Familienraum – auch mit Freundes-Familien (nur mit Zustimmung beider Eltern)","7 Tage gratis testen"],
  kids="bis {n} Kinder",kidsL="{n} Kinderprofile, {n} Geräte gleichzeitig",mo="pro Monat",yr="pro Jahr",or_="oder",
  rule="Ein Abo gilt für 2 Kinder (2 Kinderprofile, 2 Geräte gleichzeitig). Für mehr Kinder: «Familie Plus» (4) oder «Familie Max» (6). Wechseln jederzeit.",
  how="<h2>So funktioniert es</h2><ol><li>App MynaLingua laden und gratis loslegen – mit 10 Wörtern pro Sprache.</li><li>Abo-Stufe wählen – <b>hier auf der Webseite</b> (Elternkonto mit E-Mail erstellen, mit Karte bezahlen) oder in der App über App Store bzw. Google Play. Die ersten 7 Tage sind gratis.</li><li>In der App unter <b>Eltern → Elternkonto</b> mit derselben E-Mail anmelden – alles ist offen, auf iPhone, iPad und Android.</li></ol>",buy="Jetzt abonnieren",acc="Schon ein Konto? Anmelden",best="Beliebt",
  small="Bezahlen auf mynalingua.com per Karte (RevenueCat/Stripe) oder in der App über den App Store bzw. Google Play. Ein Elternkonto für alles. Das Abo verlängert sich automatisch, wenn es nicht mindestens 24 Stunden vor Ablauf gekündigt wird; kündigen jederzeit in den Abo-Einstellungen von Apple bzw. Google. Das Abo gilt für das Elternkonto; die Familienfreigabe von Apple wird nicht genutzt. Freundes-Familien brauchen ein eigenes Konto und Abo. Mond-Taler und Autos im Spiel sind Spielgeld und nie mit echtem Geld kaufbar.",terms="Nutzungsbedingungen"),
 "en":dict(t="Prices",h="Try it free – then keep learning",free="Free",freeP="CHF 0",
  fl=["The whole Block World to try: shops, car dealer, driving and flying cars, building a house, Moon Market","Myna on your shoulder talks along","<b>10 words per language</b> (German and English) to hear, find and repeat","No account, no ads"],
  ml=["<b>All words of all levels</b>: sounds, first words in topics, sentences – more levels coming","All learning games, car race, countries game and Myna Run","Play together in the family room – also with friend families (only with both parents' consent)","7-day free trial"],
  kids="up to {n} children",kidsL="{n} child profiles, {n} devices at once",mo="per month",yr="per year",or_="or",
  rule="One subscription covers 2 children (2 child profiles, 2 devices at once). For more children: “Family Plus” (4) or “Family Max” (6). Switch any time.",
  how="<h2>How it works</h2><ol><li>Download MynaLingua and start for free – with 10 words per language.</li><li>Choose a plan – <b>right here on the website</b> (create a parent account with your email, pay by card) or in the app via the App Store or Google Play. The first 7 days are free.</li><li>In the app, go to <b>Parents → Parent account</b> and sign in with the same email – everything is unlocked on iPhone, iPad and Android.</li></ol>",buy="Subscribe now",acc="Already have an account? Sign in",best="Popular",
  small="Pay on mynalingua.com by card (RevenueCat/Stripe) or in the app via the App Store or Google Play. One parent account for everything. The subscription renews automatically unless cancelled at least 24 hours before it ends; cancel any time in your Apple or Google subscription settings. The subscription belongs to the parent account; Apple Family Sharing is not used. Friend families need their own account and subscription. Moon coins and cars in the game are play money and can never be bought with real money.",terms="Terms")}
PCSS="""<style>.kidsrow{display:flex;justify-content:center;gap:24px;margin:0 0 6px}.kidsrow img{height:260px;width:auto}.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:20px 0}.plan{background:#fff;border:4px solid #e6e1ff;border-radius:24px;padding:18px}.plan.best{border-color:#ffd36e;background:#fffbea}
.plan h3{margin:0 0 4px;font-size:1.3rem}.price{font-size:1.9rem;font-weight:900}.price small{font-size:1rem;font-weight:700;opacity:.7}.plan ul{padding-left:20px;margin:10px 0 0}.plan li{margin:4px 0}.buy{display:block;text-align:center;background:#5ee6c4;color:#2a2160;border-radius:16px;padding:10px;font-weight:900;font-size:1rem;text-decoration:none;margin:8px 0}.buy.gold{background:#ffd36e}.tag{display:inline-block;background:#5ee6c4;border-radius:12px;padding:2px 10px;font-weight:900;font-size:.85rem}.kids{font-size:1.4rem;letter-spacing:-2px}.rule{background:#fffbea;border:3px solid #ffd36e;border-radius:18px;padding:12px 16px;font-weight:800;text-align:center}.incl{background:#fff;border:3px solid #e6e1ff;border-radius:20px;padding:6px 16px}</style>"""
for lang,d in PR.items():
    cards=""
    for i,(tid,de,en,n,m,y) in enumerate(TIERS):
        nm=de if lang=="de" else en
        cards+=f"""<div class="plan{' best' if i==0 else ''}"><h3>⭐ {nm}{' <span class="tag">'+d['best']+'</span>' if i==0 else ''}</h3><div class="kids">{'🧒'*n}</div><p><b>{d['kids'].format(n=n)}</b><br><small>{d['kidsL'].format(n=n)}</small></p>
<div class="price">CHF {m} <small>{d['mo']}</small></div><a class="buy" href="{P[lang]['account']}?plan={tid}-monthly">{d['buy']}</a><div class="price">CHF {y} <small>{d['yr']}</small></div><a class="buy gold" href="{P[lang]['account']}?plan={tid}-yearly">{d['buy']}</a></div>"""
    page(lang,"pricing",d["t"],PCSS+f"""<div class="kidsrow"><img src="/img/figur.png" alt="{'Luno, Junge mit Fussball und Myna' if lang=='de' else 'Luno, boy with football and Myna'}"><img src="/img/figur-maedchen.png" alt="{'Mädchen mit Fussball und Myna' if lang=='de' else 'Girl with football and Myna'}"></div><h1>{d['h']}</h1>
<p class="rule">{d['rule']}</p><div class="plans">
<div class="plan"><h3>🎁 {d['free']}</h3><div class="price">{d['freeP']}</div><ul>{''.join('<li>'+x+'</li>' for x in d['fl'])}</ul></div>{cards}</div>
<div class="incl"><ul>{''.join('<li>'+x+'</li>' for x in d['ml'])}</ul></div>
<p style="text-align:center"><a href="{P[lang]['account']}">{d['acc']}</a></p>{d['how']}<p class="note">{d['small']} <a href="{P[lang]['terms']}">{d['terms']}</a></p>""")
print("Preise-Seiten gebaut")

# ---------------- Elternkonto: anmelden + Abo kaufen (gleiches Konto wie in der App) ----------------
KCSS="""<style>.kbox{background:#fff;border:3px solid #e6e1ff;border-radius:22px;padding:16px 18px;margin:14px 0}.kbox h2{margin-top:.2em}.kbox label{display:block;font-weight:800;margin:8px 0}
.kbox input{display:block;width:100%;font:700 1.05rem Nunito,system-ui,sans-serif;padding:12px;border-radius:14px;border:3px solid #e6e1ff;margin-top:4px}.krow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
.kbtn{display:inline-block;border:0;border-radius:16px;padding:12px 18px;font:900 1.05rem Nunito,system-ui,sans-serif;background:#5ee6c4;color:#2a2160;cursor:pointer;text-decoration:none}.kbtn.ghost{background:#efeaff}.kbtn.dark{background:#111;color:#fff}.kbtn:disabled,.kplan:disabled{opacity:.5}
.klink{border:0;background:none;color:#3d2fd0;font:700 1rem Nunito,system-ui,sans-serif;text-decoration:underline;cursor:pointer}.kerr{color:#d7263d;font-weight:800;min-height:1.2em}.ksmall{font-size:.85rem;opacity:.85}
.kplans{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.kplan{position:relative;display:flex;flex-direction:column;gap:2px;align-items:center;background:#fff;border:4px solid #e6e1ff;border-radius:22px;padding:22px 12px 16px;font:700 1rem Nunito,system-ui,sans-serif;color:#2a2160;cursor:pointer}
.kplan.best{border-color:#ffd36e;background:#fffbea}.kplan.sel{box-shadow:0 0 0 4px #5ee6c4}.kplan b{font-size:1.25rem}.kpr{font-size:2rem;font-weight:900}.kplan:hover{transform:translateY(-2px)}.ktag{position:absolute;top:-14px;background:#ffd36e;border-radius:12px;padding:2px 12px;font-weight:900;font-size:.85rem}
.kok{background:#f0fffa;border:3px solid #5ee6c4;border-radius:18px;padding:12px 16px;font-size:1.1rem}</style>"""
for lang,h,intro in [("de","Elternkonto","Ein Konto für Webseite und App: Hier anmelden, Abo kaufen – und in der App auf iPhone, iPad oder Android mit derselben E-Mail anmelden."),
                     ("en","Parent account","One account for website and app: sign in here, subscribe – then sign in with the same email in the app on iPhone, iPad or Android.")]:
    page(lang,"account",h,KCSS+f"""<h1>🔑 {h}</h1><p>{intro}</p><div id="konto"><div class="kbox">…</div></div>
<script src="/konto-config.js"></script><script src="/myna-web.js"></script><script src="/konto.js"></script>""")
import shutil as _sh
for f in ["figur.png","figur-maedchen.png"]: _sh.copy(os.path.join(os.path.dirname(__file__),f),os.path.join(OUT,"img",f))
for f in ["myna-web.js","konto.js"]: _sh.copy(os.path.join(os.path.dirname(__file__),f),os.path.join(OUT,f))
open(os.path.join(OUT,"konto-config.js"),"w").write("""/* MynaLingua Webseite – öffentliche Kennungen (keine Geheimnisse). Werte aus Firebase und RevenueCat hier eintragen. */
window.MYNA_WEB={
  firebase:{ apiKey:"HIER_FIREBASE_API_KEY", authDomain:"HIER_PROJEKT.firebaseapp.com", projectId:"HIER_PROJEKT", appId:"HIER_APP_ID" },
  revenuecatWeb:"HIER_RCB_KEY",   /* RevenueCat → Apps & providers → Web Billing → Public API key (beginnt mit rcb_) */
  entitlement:"premium",
  /* Abo-Stufen (gleiche Produkt-Kennungen wie in RevenueCat Web Billing anlegen) */
  stufen:[{id:"familie",de:"Familie",en:"Family",kinder:2,geraete:2,monat:10,jahr:60},{id:"familieplus",de:"Familie Plus",en:"Family Plus",kinder:4,geraete:4,monat:16,jahr:96},{id:"familiemax",de:"Familie Max",en:"Family Max",kinder:6,geraete:6,monat:22,jahr:132}],
  google:false, apple:false        /* true, sobald "Mit Google/Apple anmelden" in Firebase für die Webseite eingerichtet ist */
};""")
print("Elternkonto-Seiten gebaut")
