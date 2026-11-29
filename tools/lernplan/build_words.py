# Baut den Lernplan in i18n/words-de.json und words-en.json ein (eine zentrale Wortdatei pro Sprache)
import json,re,sys
sys.path.insert(0,''+__import__('os').path.dirname(__file__)+''); from data import *
L=''+__import__('os').path.abspath(__import__('os').path.dirname(__file__)+'/../..')+'/i18n/'
def slug(w): return re.sub(r'[^a-z0-9]+','-',w.lower().replace('ä','ae').replace('ö','oe').replace('ü','ue').replace('ß','ss')).strip('-')
def build(lang,themen,saetze,laute,laut_wie):
    W=json.load(open(L+f'words-{lang}.json'))
    E=[]
    for i,c in enumerate(laute):
        E.append({"id":"L-"+c,"w":c,"stufe":0,"thema":"laute","silben":c,"bild":"🔤","wie":laut_wie.get(c,""),"audio":f"audio/{lang}/laut-{slug(c) or c}.mp3","rang":i})
    r=0
    for (tid,tname,temoji,words) in themen:
        for t in words:
            w,e,sil=t[0],t[1],t[2]; fx=t[3] if len(t)>3 else ""
            E.append({"id":"W-"+slug(w),"w":w,"stufe":1,"thema":tid,"silben":sil,"bild":e,"fx":fx,"anim":ANIM.get(tid,"bounce"),"audio":f"audio/{lang}/w-{slug(w)}.mp3","rang":r}); r+=1
    for j,(s,e) in enumerate(saetze):
        E.append({"id":"S-"+slug(s)[:40],"w":s,"stufe":1,"thema":"saetze","satz":True,"bild":e,"audio":f"audio/{lang}/s-{slug(s)[:40]}.mp3","rang":100+j})
    W["LERNPLAN"]={"_info":"Lernplan: Stufe 0 Laute, Stufe 1 Themenpakete + Sätze. Stufen 2–4 sind ein Vorschlag (vorschlag-stufen-2-4-%s.json) und noch nicht aktiv."%lang,
        "themen":[{"id":t[0],"name":t[1],"bild":t[2]} for t in themen],"eintraege":E}
    # bisherige Listen aller Spiele aus demselben Lernplan ableiten
    w1=[e for e in E if e["stufe"]==1 and not e.get("satz") and e["thema"] not in ("farben","tun","colours","actions")]
    short=[e["w"] for e in w1 if len(e["w"])<=4]; long_=[e["w"] for e in w1 if len(e["w"])>4]
    W["WORDS_SHORT"]=short[:20]; W["WORDS_LONG"]=long_[:20]
    W["RG_WORDS"]=" ".join(e["w"]+e["bild"] for e in w1 if re.fullmatch(r'[A-Za-zÄÖÜäöüß]+',e["w"]))
    W["RG_SENT"]=[[s,e] for s,e in saetze]
    W["LR_W1"]=[e["w"] for e in w1 if "-" not in e["silben"]][:12]
    W["LR_W2"]=[e["silben"] for e in w1 if "-" in e["silben"]][:12]
    W["LR_S"]=[s for s,_ in saetze][:8]
    W["ROBO_POOL"]=[e["w"] for e in E if e["stufe"]==1 and not e.get("satz") and len(e["w"])<=5][:16]
    W["ROBO_S2"]=[s for s,_ in saetze]
    json.dump(W,open(L+f'words-{lang}.json','w'),ensure_ascii=False,indent=1)
    print(lang,len(E),"Einträge")
DE_WIE=json.load(open(L+'words-de.json'))["DE_WIE"]; EN_WIE=json.load(open(L+'words-en.json'))["DE_WIE"]
build("de",DE_THEMEN,DE_SAETZE,DE_LAUTE,DE_WIE); build("en",EN_THEMEN,EN_SAETZE,EN_LAUTE,EN_WIE)
