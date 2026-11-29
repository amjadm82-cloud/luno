# Erzeugt site-upload/: einzelne HTML-Dateien zum Hochladen auf die bestehende Seite mynalingua.com (flache Namen, CSS eingebettet)
import os,re,shutil
R=os.path.abspath(os.path.join(os.path.dirname(__file__),"..","..")); S=os.path.join(R,"site"); O=os.path.join(R,"site-upload")
shutil.rmtree(O,ignore_errors=True); os.makedirs(O)
css=open(os.path.join(S,"style.css")).read(); shutil.copy(os.path.join(S,"img/icon.png"),os.path.join(O,"myna-kind.png"))
MAP={"":"index.html","datenschutz":"datenschutz.html","impressum":"impressum.html","nutzungsbedingungen":"nutzungsbedingungen.html","preise":"preise.html","konto-loeschen":"konto-loeschen.html","support":"mailto:support@mynalingua.com",
     "en":"index.html","en/privacy":"datenschutz.html","en/imprint":"impressum.html","en/terms":"en-nutzungsbedingungen.html","en/pricing":"en-preise.html","en/delete-account":"en-konto-loeschen.html","en/support":"mailto:support@mynalingua.com"}
WANT=["preise","nutzungsbedingungen","konto-loeschen","en/pricing","en/terms","en/delete-account"]
for k in WANT:
    h=open(os.path.join(S,k,"index.html")).read()
    h=re.sub(r'<link rel="stylesheet" href="[^"]*style.css">','<style>'+css+'</style>',h)
    h=re.sub(r'(src|href)="(?:\.\./)*img/icon.png"',r'\1="myna-kind.png"',h)
    def fix(m):
        u=m.group(1); u=re.sub(r'^(\./|(\.\./)+)','',u).strip('/')
        u=u.split('?')[0]
        return 'href="'+MAP.get(u,u)+'"'
    h=re.sub(r'href="((?:\./|\.\./)[^"]*|/[^"]*)"',fix,h)
    open(os.path.join(O,MAP[k]),"w").write(h)
open(os.path.join(O,"LIESMICH.txt"),"w").write("""Dateien für mynalingua.com (einfach in den Hauptordner der Webseite hochladen):
- preise.html / en-preise.html  – Preise: gratis 10 Wörter, MynaLingua Familie CHF 10/Monat oder CHF 60/Jahr
- nutzungsbedingungen.html / en-nutzungsbedingungen.html
- konto-loeschen.html / en-konto-loeschen.html  – nötig für Google Play
- myna-kind.png – neues Bild (Kind mit Fussball und Myna), kann auch auf der Startseite verwendet werden
Die Links zeigen auf deine bestehenden Seiten datenschutz.html und impressum.html.
Bitte im Menü der Startseite einen Link auf preise.html ergänzen.
""")
print(sorted(os.listdir(O)))
