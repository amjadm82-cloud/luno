# Version stempeln (vor jedem Commit, der ins Spiel geht): python3 tools/version.py [1.0.2]
# - schreibt version.json (Version aus app/package.json + Stand Datum/Uhrzeit)
# - setzt <meta name="myna-version"> in index.html und hängt ?v=<stand> an alle eigenen Skripte,
#   damit Browser (iPad/iPhone-Safari) nie eine alte Datei aus dem Zwischenspeicher nehmen
import json, os, re, sys, datetime, subprocess
R = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
pj = os.path.join(R, "app", "package.json"); pkg = json.load(open(pj))
if len(sys.argv) > 1:
    subprocess.run(["node", os.path.join(R, "app/scripts/set-version.mjs"), sys.argv[1]], check=True); pkg = json.load(open(pj))
try:
    from zoneinfo import ZoneInfo; now = datetime.datetime.now(ZoneInfo("Europe/Zurich"))
except Exception: now = datetime.datetime.now()
stand = now.strftime("%Y%m%d%H%M")
info = {"version": pkg["version"], "stand": stand, "text": "%s · Stand %s" % (pkg["version"], now.strftime("%d.%m.%Y %H:%M"))}
json.dump(info, open(os.path.join(R, "version.json"), "w"), ensure_ascii=False); open(os.path.join(R, "version.json"), "a").write("\n")
p = os.path.join(R, "index.html"); h = open(p, encoding="utf-8").read()
meta = '<meta name="myna-version" content="%s" data-stand="%s">' % (info["text"], stand)
if re.search(r'<meta name="myna-version"[^>]*>', h): h = re.sub(r'<meta name="myna-version"[^>]*>', meta, h)
else: h = h.replace("<head>", "<head>\n" + meta, 1)
h = re.sub(r'(<script src="(?:js|i18n)/[^"?]+\.js)(?:\?v=\d+)?"', r'\1?v=%s"' % stand, h)
open(p, "w", encoding="utf-8").write(h)
print("Version", info["text"])
