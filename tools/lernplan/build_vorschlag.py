import json,re,sys,importlib
sys.path.insert(0,''+__import__('os').path.dirname(__file__)+'')
L=''+__import__('os').path.abspath(__import__('os').path.dirname(__file__)+'/../..')+'/'
def sents(t): return [x.strip() for x in re.split(r'(?<=[.!?])\s+',t.replace('\n',' ')) if x.strip()]
out_md=["# MynaLingua – Vorschlag Wortlisten Stufen 2–4\n","Zur Prüfung durch Amjad. Diese Listen sind **noch nicht im Spiel**. Nach dem OK werden sie in `i18n/words-de.json` / `words-en.json` übernommen (Reihenfolge = Reihenfolge der Themen und Wörter).\n"]
for lang in ["de","en"]:
    m=importlib.import_module("vorschlag_"+lang)
    have=set(e["w"].lower() for e in json.load(open(L+f'i18n/words-{lang}.json'))["LERNPLAN"]["eintraege"])
    res={"stufe2":{"themen":{},"saetze":sents(m.SATZ2)},"stufe3":{"themen":{},"saetze":sents(m.SATZ3)},"stufe4":{"zungenbrecher":[x.strip() for x in m.S4.strip().split("\n") if x.strip()]}}
    seen=set(have)
    for key,S in [("stufe2",m.S2),("stufe3",m.S3)]:
        for th,ws in S.items():
            lst=[]
            for w in ws.split():
                w=w.replace("-"," ") if lang=="en" else w
                if w.lower() in seen: continue
                seen.add(w.lower()); lst.append(w)
            res[key]["themen"][th]=lst
    n2=sum(len(v) for v in res["stufe2"]["themen"].values()); n3=sum(len(v) for v in res["stufe3"]["themen"].values())
    print(lang,"S2",n2,"Wörter",len(res["stufe2"]["saetze"]),"Sätze | S3",n3,"Wörter",len(res["stufe3"]["saetze"]),"Sätze | S4",len(res["stufe4"]["zungenbrecher"]))
    json.dump(res,open(L+f'i18n/vorschlag-stufen-2-4-{lang}.json','w'),ensure_ascii=False,indent=1)
    title="Deutsch" if lang=="de" else "Englisch"
    out_md.append(f"\n## {title}\n\n### Stufe 2 – {n2} Wörter, {len(res['stufe2']['saetze'])} Sätze (buchstabieren, Sätze nachsprechen)\n")
    for th,v in res["stufe2"]["themen"].items(): out_md.append(f"- **{th}** ({len(v)}): {', '.join(v)}")
    out_md.append("\n**Sätze:** "+" · ".join(res["stufe2"]["saetze"]))
    out_md.append(f"\n### Stufe 3 – {n3} Wörter, {len(res['stufe3']['saetze'])} Sätze (selbst tippen und vorlesen)\n")
    for th,v in res["stufe3"]["themen"].items(): out_md.append(f"- **{th}** ({len(v)}): {', '.join(v)}")
    out_md.append("\n**Sätze:** "+" · ".join(res["stufe3"]["saetze"]))
    out_md.append("\n### Stufe 4 – Zungenbrecher und Herausforderungen\n"); out_md+= [f"{i+1}. {z}" for i,z in enumerate(res["stufe4"]["zungenbrecher"])]
open(L+'store/Wortliste-Vorschlag-Stufen-2-4.md','w').write("\n".join(out_md)+"\n")
