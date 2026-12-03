# SEO für mynalingua.com (läuft am Ende von export_upload.py über site-upload/)
# - genau ein <link rel="canonical"> pro Seite: immer https://mynalingua.com, ohne www, ohne index.html (Startseite = "/", sonst /name.html)
# - interne Links einheitlich (kein http, kein www, kein index.html)
# - eindeutiger <title> und <meta name="description"> auf Deutsch (englische Seiten auf Englisch) + hreflang de/en/x-default bei Seitenpaaren
# - interne/technische Seiten (Elternkonto, Kauf-Rückkehr) mit noindex, nicht in der Sitemap
# - sitemap.xml und robots.txt
import os, re, sys, datetime
BASE = "https://mynalingua.com"
SEITEN = {
  "index.html": {"t": "MynaLingua – Lernspiele für Kinder: Lesen & Sprechen lernen", "d": "MynaLingua ist ein Lernspiel für Kinder ab 4 Jahren: Buchstaben finden, Wörter sprechen und Deutsch & Englisch spielerisch lernen – ohne Werbung, ohne Chat, sicher für Kinder."},
  "preise.html": {"t": "Preise – MynaLingua Familie: 7 Tage gratis testen", "d": "MynaLingua Familie kostet CHF 10 pro Monat oder CHF 60 pro Jahr, 7 Tage gratis testen. Ein Abo gilt für 2 Kinder und 2 Geräte gleichzeitig.", "en": "en-preise.html"},
  "datenschutz.html": {"t": "Datenschutzerklärung – MynaLingua", "d": "Datenschutz bei MynaLingua: welche Daten das Elternkonto nutzt, keine Werbung, kein Tracking, Sprachaufnahmen werden nicht gespeichert.", "en": "en-datenschutz.html"},
  "nutzungsbedingungen.html": {"t": "Nutzungsbedingungen – MynaLingua", "d": "Nutzungsbedingungen von MynaLingua (Medisonia GmbH, Basel): Abo, Kündigung, Erstattung und Regeln für die Nutzung der Lern-App.", "en": "en-nutzungsbedingungen.html"},
  "konto-loeschen.html": {"t": "Konto löschen – MynaLingua", "d": "So löschen Sie Ihr MynaLingua-Elternkonto und alle Daten: in der App im Elternbereich oder per E-Mail an den Support.", "en": "en-konto-loeschen.html"},
  "impressum.html": {"t": "Impressum – MynaLingua (Medisonia GmbH, Basel)", "d": "Impressum von MynaLingua: Medisonia GmbH, Im langen Loh 147A, 4054 Basel, Schweiz. Kontakt: support@mynalingua.com."},
  "konto.html": {"t": "Elternkonto – MynaLingua", "d": "Elternkonto von MynaLingua: anmelden, Abo verwalten.", "noindex": True, "en": "en-konto.html"},
  "en-preise.html": {"t": "Pricing – MynaLingua Family: 7-day free trial", "d": "MynaLingua Family costs CHF 10 per month or CHF 60 per year, with a 7-day free trial. One subscription covers 2 children and 2 devices at the same time.", "de": "preise.html"},
  "en-datenschutz.html": {"t": "Privacy policy – MynaLingua", "d": "Privacy at MynaLingua: what data the parent account uses, no ads, no tracking, voice recordings are not stored.", "de": "datenschutz.html"},
  "en-nutzungsbedingungen.html": {"t": "Terms of use – MynaLingua", "d": "Terms of use for MynaLingua (Medisonia GmbH, Basel): subscription, cancellation, refunds and rules for using the learning app.", "de": "nutzungsbedingungen.html"},
  "en-konto-loeschen.html": {"t": "Delete account – MynaLingua", "d": "How to delete your MynaLingua parent account and all data: in the app's parent area or by email to support.", "de": "konto-loeschen.html"},
  "en-konto.html": {"t": "Parent account – MynaLingua", "d": "MynaLingua parent account: sign in, manage your subscription.", "noindex": True, "de": "konto.html"},
}
def url(f): return BASE + "/" if f == "index.html" else BASE + "/" + f
def esc(s): return s.replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")
def links(h):
    # absolute Links auf die eigene Domain → relativ; index.html → "/"; http/www entfernen
    h = re.sub(r'(href|src)="(?:https?:)?//(?:www\.)?mynalingua\.com/?', r'\1="/', h)
    h = re.sub(r'href="(?:\./|/)?index\.html(#[^"]*)?"', lambda m: 'href="/' + (m.group(1) or "") + '"', h)
    h = re.sub(r'href="/(?=[a-z0-9-]+\.html)', 'href="', h)
    return h
def process(path, f):
    h = open(path, encoding="utf-8").read()
    info = SEITEN.get(f)
    if not info: return None
    h = links(h)
    # alte SEO-Angaben entfernen (genau eine neue Fassung)
    h = re.sub(r'\s*<link rel="canonical"[^>]*>', "", h)
    h = re.sub(r'\s*<link rel="alternate" hreflang="[^"]*"[^>]*>', "", h)
    h = re.sub(r'\s*<meta name="robots"[^>]*>', "", h)
    h = re.sub(r'\s*<meta name="description"[^>]*>', "", h)
    h = re.sub(r'<title>.*?</title>', "<title>" + esc(info["t"]) + "</title>", h, count=1, flags=re.S)
    lang = "en" if f.startswith("en-") else "de"
    h = re.sub(r'<html[^>]*>', '<html lang="%s">' % lang, h, count=1)
    tags = ['<meta name="description" content="%s">' % esc(info["d"]), '<link rel="canonical" href="%s">' % url(f)]
    if info.get("noindex"): tags.append('<meta name="robots" content="noindex, follow">')
    de_f = info.get("de") or (f if lang == "de" else None); en_f = info.get("en") or (f if lang == "en" else None)
    if de_f and en_f and not info.get("noindex"):
        tags += ['<link rel="alternate" hreflang="de" href="%s">' % url(de_f), '<link rel="alternate" hreflang="en" href="%s">' % url(en_f), '<link rel="alternate" hreflang="x-default" href="%s">' % url(de_f)]
    tags += ['<meta property="og:title" content="%s">' % esc(info["t"]), '<meta property="og:description" content="%s">' % esc(info["d"]), '<meta property="og:url" content="%s">' % url(f), '<meta property="og:type" content="website">', '<meta property="og:locale" content="%s">' % ("en_GB" if lang == "en" else "de_CH")]
    h = re.sub(r'\s*<meta property="og:[^"]*"[^>]*>', "", h)
    h = re.sub(r'(</title>)', r'\1\n' + "\n".join(tags), h, count=1)
    open(path, "w", encoding="utf-8").write(h)
    return info
def run(out):
    today = datetime.date.today().isoformat(); urls = []
    for f in sorted(os.listdir(out)):
        if not f.endswith(".html"): continue
        info = process(os.path.join(out, f), f)
        if info is None: print("SEO: unbekannte Seite", f, file=sys.stderr); continue
        if not info.get("noindex"): urls.append((f, info))
    urls.sort(key=lambda x: (x[0] != "index.html", x[0].startswith("en-"), x[0]))
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for f, info in urls:
        sm.append("  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>" % (url(f), today))
        de_f = info.get("de") or (None if f.startswith("en-") else f); en_f = info.get("en") or (f if f.startswith("en-") else None)
        if de_f and en_f:
            for hl, ff in (("de", de_f), ("en", en_f), ("x-default", de_f)): sm.append('    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (hl, url(ff)))
        sm.append("    <priority>%s</priority>\n  </url>" % ("1.0" if f == "index.html" else "0.6"))
    sm.append("</urlset>")
    open(os.path.join(out, "sitemap.xml"), "w").write("\n".join(sm) + "\n")
    open(os.path.join(out, "robots.txt"), "w").write("User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n" % BASE)
    print("SEO: %d Seiten in der Sitemap" % len(urls))
if __name__ == "__main__":
    run(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "..", "site-upload"))
