# Erzeugt site-upload/: einzelne HTML-Dateien zum Hochladen auf die bestehende Seite mynalingua.com (flache Namen, CSS eingebettet)
import os,re,shutil
R=os.path.abspath(os.path.join(os.path.dirname(__file__),"..","..")); S=os.path.join(R,"site"); O=os.path.join(R,"site-upload")
shutil.rmtree(O,ignore_errors=True); os.makedirs(O)
css=open(os.path.join(S,"style.css")).read(); shutil.copy(os.path.join(R,"tools/site/figur-maedchen.png"),os.path.join(O,"myna-maedchen.png")); shutil.copy(os.path.join(R,"tools/site/figur.png") if os.path.exists(os.path.join(R,"tools/site/figur.png")) else os.path.join(S,"img/icon.png"),os.path.join(O,"myna-kind.png"))
MAP={"":"index.html","datenschutz":"datenschutz.html","impressum":"impressum.html","nutzungsbedingungen":"nutzungsbedingungen.html","preise":"preise.html","konto-loeschen":"konto-loeschen.html","konto":"konto.html","support":"mailto:support@mynalingua.com",
     "en":"index.html","en/privacy":"en-datenschutz.html","en/account":"en-konto.html","en/imprint":"impressum.html","en/terms":"en-nutzungsbedingungen.html","en/pricing":"en-preise.html","en/delete-account":"en-konto-loeschen.html","en/support":"mailto:support@mynalingua.com"}
WANT=["preise","nutzungsbedingungen","konto-loeschen","konto","datenschutz","en/pricing","en/terms","en/delete-account","en/account","en/privacy"]
shutil.copy(os.path.join(S,"img/icon.png"),os.path.join(O,"myna-icon.png"))
for f in ["myna-web.js","konto.js","konto-config.js"]: shutil.copy(os.path.join(S,f),os.path.join(O,f))
for k in WANT:
    h=open(os.path.join(S,k,"index.html")).read()
    h=re.sub(r'<link rel="stylesheet" href="[^"]*style.css">','<style>'+css+'</style>',h)
    h=re.sub(r'(src|href)="(?:\.\./|/)*img/icon.png"',r'\1="myna-icon.png"',h)
    h=re.sub(r'src="(?:\.\./)*img/figur.png"','src="myna-kind.png"',h); h=re.sub(r'src="(?:\.\./)*img/figur-maedchen.png"','src="myna-maedchen.png"',h)
    def fix(m):
        u=m.group(1); u=re.sub(r'^(\./|(\.\./)+)','',u).strip('/')
        q=('?'+u.split('?',1)[1]) if '?' in u else ''; u=u.split('?')[0].strip('/')
        return 'href="'+MAP.get(u,u)+q+'"'
    h=re.sub(r'href="((?:\./|\.\./)[^"]*|/[^"]*)"',fix,h)
    h=re.sub(r'src="(?:\./|(?:\.\./)+)([^"]+\.js)"',r'src="\1"',h)
    open(os.path.join(O,MAP[k]),"w").write(h)
open(os.path.join(O,"LIESMICH.txt"),"w").write("""Dateien für mynalingua.com – alle in den Hauptordner der Webseite hochladen (bestehende gleichnamige Dateien ersetzen).

SEITEN
- preise.html / en-preise.html – Gratis und das Abo «MynaLingua Familie» (CHF 10/Monat oder CHF 60/Jahr, 1 Abo = 2 Kinder)
- konto.html / en-konto.html – Elternkonto: anmelden, Konto erstellen, Passwort vergessen, Abo kaufen, Abo verwalten
- datenschutz.html / en-datenschutz.html – ERSETZT die alte datenschutz.html (neu: Zahlung auf der Webseite über RevenueCat/Stripe)
- nutzungsbedingungen.html / en-nutzungsbedingungen.html – mit Web-Kauf und 14 Tagen Erstattung
- konto-loeschen.html / en-konto-loeschen.html – nötig für Google Play
- myna-kind.png – Luno (Junge mit Fussball, Myna auf der Schulter) · myna-maedchen.png – Mädchen mit Fussball und Myna (beide auch für die Startseite)

TECHNIK (für konto.html, nicht ändern)
- myna-web.js – Anmeldung (Firebase, gleiches Konto wie in der App) und Kauf (RevenueCat Web Billing)
- konto.js – Ablauf der Konto-Seite

EINMAL AUSFÜLLEN
- konto-config.js – die 4 Firebase-Werte und den RevenueCat-Web-Schlüssel (rcb_…) eintragen. Das sind öffentliche Kennungen, keine Passwörter.
  Solange dort „HIER_…“ steht, zeigt konto.html „Das Elternkonto wird gerade eingerichtet“.

WICHTIG
- Die Webseite braucht HTTPS (Schloss im Browser). Ohne HTTPS funktionieren Anmeldung und Bezahlung nicht.
- In Firebase → Authentication → Settings → Authorized domains: mynalingua.com und www.mynalingua.com eintragen.

SUCHE (Google)
- index.html, impressum.html, style.css, lang.js, myna.svg – Startseite (mit Links auf Preise und Nutzungsbedingungen)
- sitemap.xml und robots.txt – für die Google Search Console (Sitemap: https://mynalingua.com/sitemap.xml)
- Jede Seite hat eine kanonische Adresse (https://mynalingua.com/…), eigenen Titel/Beschreibung; Elternkonto-Seiten sind noindex.
""")
# Startseite und Impressum (aus dem Webseiten-Repo übernommen) dazulegen – datenschutz.html aus site/ ist neuer
import shutil, sys
L=os.path.join(os.path.dirname(os.path.abspath(__file__)),"landing")
for f in ("index.html","impressum.html","style.css","lang.js","myna.svg"): shutil.copy(os.path.join(L,f),os.path.join(O,f))
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import seo; seo.run(O)
print(sorted(os.listdir(O)))
