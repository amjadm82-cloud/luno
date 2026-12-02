import json,re
L='/home/claude/luno/i18n/'
W=json.load(open(L+'words-de.json'))
E={}
E['WORDS_SHORT']=["Dog","Ball","Cat","Sun","Car","Moon","Tree","Duck","Cow","Fish","Bus","Cake","Egg","Bed","Pig","Box","Frog"]
E['WORDS_LONG']=["Rocket","Tiger","Zebra","Apple","Horse","Bird","Star","Flower","Banana","Giraffe","Penguin","Dolphin","Planet","Rabbit"]
E['ROBO_POOL']=["tree","house","blue","fast","ball","fish","moon","loud","small","hat","green","star","bed","table"]
E['ROBO_S2']=["The dog plays.","The sun is shining.","The car is red.","I eat an apple.","The bird sings.","We play football.","Mum reads a book.","I have a cat.","The ball is round.","Dad makes soup."]
E['ROBO_S3']=["The little dog plays in the garden.","Today we go to the park.","The rocket flies to the moon.","My brother builds a big tower.","In winter white snow falls.","I like to drink cold milk.","The train goes fast over the bridge.","We build a castle out of sand."]
E['LR_W1']=["Ball","Dog","Cat","Sun","Moon","Bus","Hat","Fish","Tree","Cow"]
E['LR_W2']=["Ap-ple","Ti-ger","Ba-na-na","Ro-bot","Pan-da","Ze-bra","Mon-key","Rab-bit","Lem-on","Pen-cil"]
E['LR_S']=["The dog plays.","The sun is hot.","The car is red.","The ball is round.","I like ice cream.","The cat is small.","The fish can swim.","Mum is happy."]
E['LR_LET']="AMOSLEINUTRHBD"
E['DE_LETTER']={"A":"Ay","B":"Bee","C":"See","D":"Dee","E":"Ee","F":"Eff","G":"Gee","H":"Aitch","I":"Eye","J":"Jay","K":"Kay","L":"Ell","M":"Em","N":"En","O":"Oh","P":"Pee","Q":"Cue","R":"Ar","S":"Ess","T":"Tee","U":"You","V":"Vee","W":"Double you","X":"Ex","Y":"Why","Z":"Zee"}
E['LETTER_TRY']={"A":["A.","Ay!","The letter A."],"E":["E.","Ee!","The letter E."],"I":["I.","Eye!","The letter I."],"O":["O.","Oh!","The letter O."],"U":["U.","You!","The letter U."],"Y":["Y.","Why!","The letter Y."],"W":["W.","The letter W."]}
E['DE_WIE']={"A":"apple","B":"ball","C":"cat","D":"dog","E":"egg","F":"fish","G":"goat","H":"hat","I":"igloo","J":"jam","K":"kite","L":"lion","M":"moon","N":"nose","O":"orange","P":"pig","Q":"queen","R":"rocket","S":"sun","T":"tiger","U":"umbrella","V":"van","W":"whale","X":"x-ray","Y":"yo-yo","Z":"zebra"}
E['RG_SENT']=[["The house is red.","🏠"],["I drive fast.","🚗"],["The dog is nice.","🐶"],["The sun is hot.","☀️"],["I like ice cream.","🍦"],["The moon is bright.","🌙"],["We play ball.","⚽"],["The cat is asleep.","🐱"],
 ["I am strong.","💪"],["The car is blue.","🚙"],["The tree is big.","🌳"],["I eat an apple.","🍎"],["We build a house.","🧱"],["The dragon flies high.","🐉"],["I drink juice.","🧃"],["The flower is yellow.","🌼"],
 ["My friend is here.","🤝"],["The train is fast.","🚂"],["I jump high.","🦘"],["The castle sparkles.","🏰"],["The fish can swim.","🐟"],["I see a star.","⭐"]]
C={"Afrika":"Africa","Südamerika":"South America","Australien":"Australia","Europa":"Europe","Asien":"Asia","Nordamerika":"North America"}
N={"eg":("Egypt","Cairo"),"ar":("Argentina","Buenos Aires"),"au":("Australia","Canberra"),"dz":("Algeria","Algiers"),"br":("Brazil","Brasília"),"be":("Belgium","Brussels"),"cn":("China","Beijing"),"cl":("Chile","Santiago"),
"de":("Germany","Berlin"),"dk":("Denmark","Copenhagen"),"ee":("Estonia","Tallinn"),"fr":("France","Paris"),"fi":("Finland","Helsinki"),"gr":("Greece","Athens"),"gh":("Ghana","Accra"),"is":("Iceland","Reykjavík"),
"it":("Italy","Rome"),"in":("India","New Delhi"),"ie":("Ireland","Dublin"),"jp":("Japan","Tokyo"),"jo":("Jordan","Amman"),"ca":("Canada","Ottawa"),"ke":("Kenya","Nairobi"),"hr":("Croatia","Zagreb"),
"co":("Colombia","Bogotá"),"lb":("Lebanon","Beirut"),"lu":("Luxembourg","Luxembourg"),"mx":("Mexico","Mexico City"),"ma":("Morocco","Rabat"),"no":("Norway","Oslo"),"nl":("Netherlands","Amsterdam"),
"nz":("New Zealand","Wellington"),"at":("Austria","Vienna"),"pt":("Portugal","Lisbon"),"pl":("Poland","Warsaw"),"ru":("Russia","Moscow"),"ch":("Switzerland","Bern"),"es":("Spain","Madrid"),"sy":("Syria","Damascus"),
"se":("Sweden","Stockholm"),"tr":("Turkey","Ankara"),"tn":("Tunisia","Tunis"),"th":("Thailand","Bangkok"),"us":("USA","Washington"),"ua":("Ukraine","Kyiv"),"hu":("Hungary","Budapest"),"vn":("Vietnam","Hanoi"),"cy":("Cyprus","Nicosia")}
AL={"nl":["holland"],"us":["america","united states","u s a"],"tr":["turkiye"]}
LD=[]
for r in W['LD_DATA']:
    r=list(r); n,cap=N[r[1]]; r[0]=n; r[2]=cap; r[3]=C[r[3]]
    while len(r)<9: r.append(None)
    r[8]=AL.get(r[1],[]); LD.append(r)
E['LD_DATA']=LD
E['RG_WORDS']=("Dog🐶 Cat🐱 Mouse🐭 Cow🐮 Horse🐴 Sheep🐑 Goat🐐 Duck🦆 Hen🐔 Rabbit🐰 Hedgehog🦔 Fox🦊 Wolf🐺 Bear🐻 Lion🦁 Tiger🐯 Monkey🐒 Zebra🦓 Fish🐟 Whale🐳 Shark🦈 Bee🐝 Ladybird🐞 Frog🐸 Bird🐦 Owl🦉 Snake🐍 Snail🐌 Caterpillar🐛 Spider🕷️ "
 "Ball⚽ Car🚗 Bus🚌 Train🚂 Boat⛵ Bike🚲 House🏠 Tree🌳 Flower🌸 Sun☀️ Moon🌙 Star⭐ Cloud☁️ Rain🌧️ Snow❄️ Apple🍎 Pear🍐 Banana🍌 Cherry🍒 "
 "Bread🍞 Milk🥛 Cheese🧀 Egg🥚 Tomato🍅 Carrot🥕 Pizza🍕 Cake🍰 Cookie🍪 Juice🧃 Chair🪑 Table🪑 Bed🛏️ Door🚪 Lamp💡 Clock⏰ Book📖 Pencil✏️ School🏫 "
 "Hat🎩 Shoe👟 Jacket🧥 Cap🧢 Sock🧦 Hand✋ Foot🦶 Nose👃 Ear👂 Eye👁️ Mouth👄 Tooth🦷 Heart❤️ Castle🏰 Crown👑 Ring💍 Money💰 Treasure💎 Dragon🐉 "
 "Knight🛡️ King🤴 Rocket🚀 Candle🕯️ Bell🔔 Drum🥁 Guitar🎸 Doll🪆 Robot🤖 Mushroom🍄 Leaf🍃 Mountain⛰️ Sea🌊 Island🏝️ Fire🔥 Bridge🌉 Stone🪨 Sand🏖️ Tent⛺ Crane🏗️ Goal🥅 Pirate🏴‍☠️ Witch🧹 Nest🪺 Camel🐫")
E['LETTER_HEAR']={"A":["a","ay","eh","hey"],"B":["b","bee","be"],"C":["c","see","sea","she"],"D":["d","dee","the"],"E":["e","ee"],"F":["f","ef","eff"],"G":["g","gee","jee"],"H":["h","aitch","age","each"],"I":["i","eye","aye"],"J":["j","jay"],"K":["k","kay","ok","okay"],"L":["l","el","ell","elle"],"M":["m","em","um"],"N":["n","en","and","in"],"O":["o","oh","owe"],"P":["p","pee","pea"],"Q":["q","cue","queue","kyu"],"R":["r","are","ar","our"],"S":["s","es","ess","yes"],"T":["t","tea","tee"],"U":["u","you","yu"],"V":["v","vee","we"],"W":["w","double you","double u"],"X":["x","ex","ax"],"Y":["y","why","wife"],"Z":["z","zee","zed"]}
# words-en.json wird jetzt von lp/build_words.py (Lernplan) gepflegt
exec(open('en1.py').read()); exec(open('en2.py').read())
D=dict(EN); D.update(EN2)
import os
if os.path.exists('en3.py'): exec(open('en3.py').read()); D.update(EN3)
if os.path.exists("en4.py"): exec(open("en4.py").read()); D.update(EN4)
for _f,_v in [("en5.py","EN5"),("en6.py","EN6"),("en7.py","EN7"),("en8.py","EN8"),("en9.py","EN9")]:
    if os.path.exists(_f): exec(open(_f).read()); D.update(globals()[_v])
D2={"_info":"MynaLingua – englische Texte. Schlüssel = deutscher Originaltext im Code, Wert = Übersetzung.",**{k:v for k,v in sorted(D.items())}}
json.dump(D2,open(L+'ui-en.json','w'),ensure_ascii=False,indent=1)
DE={"_info":"MynaLingua – deutsche Texte (Original). Wert ändern, um einen Text ohne Code-Änderung anzupassen.",**{k:k for k in sorted(D)}}
json.dump(DE,open(L+'ui-de.json','w'),ensure_ascii=False,indent=1)
words=set(re.findall(r'[A-Za-z]+',json.dumps(E,ensure_ascii=False)))
print(len(D),'collisions',[(w,D[w]) for w in words if w in D and D[w]!=w])
