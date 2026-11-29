/* MynaLingua – Elternkonto auf mynalingua.com: anmelden / Konto erstellen / Abo kaufen / Abo verwalten.
   Gleiches Konto wie in der App (Firebase). Ein Abo hier gilt in der App auf iPhone, iPad und Android (RevenueCat, gleiche Konto-Kennung). */
(function(){
  var EN=document.documentElement.lang==="en", C=window.MYNA_WEB||{}, W=window.MynaWeb, box=document.getElementById("konto");
  var t=function(de,en){ return EN?en:de; }, esc=function(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
  var plan=(new URLSearchParams(location.search).get("plan")||"").toLowerCase();
  var ready=C.firebase&&C.firebase.apiKey&&!/HIER/.test(C.firebase.apiKey);
  if(!W||!ready){ box.innerHTML='<div class="kbox"><p>'+t("Das Elternkonto wird gerade eingerichtet. Bitte versuchen Sie es in Kürze nochmal oder schreiben Sie an ","The parent account is being set up. Please try again shortly or write to ")+'<a href="mailto:support@mynalingua.com">support@mynalingua.com</a>.</p></div>'; return; }
  W.init(C.firebase);
  function err(e){ var c=(e&&e.code)||""; return /invalid-email/.test(c)?t("Die E-Mail-Adresse stimmt nicht.","The email address is not valid."):/wrong-password|invalid-credential|user-not-found/.test(c)?t("E-Mail oder Passwort stimmt nicht.","Email or password is wrong."):/email-already-in-use/.test(c)?t("Für diese E-Mail gibt es schon ein Konto – bitte anmelden.","An account with this email already exists – please sign in."):/weak-password/.test(c)?t("Das Passwort ist zu schwach.","The password is too weak."):/popup/.test(c)?t("Das Anmeldefenster wurde geschlossen.","The sign-in window was closed."):/network/.test(c)?t("Keine Internetverbindung.","No internet connection."):/too-many/.test(c)?t("Zu viele Versuche – bitte später nochmal.","Too many attempts – please try again later."):t("Das hat nicht geklappt.","That did not work.")+(c?" ("+c+")":""); }
  var APP='<div class="kbox"><h2>'+t("So spielt Ihr Kind in der App","How your child plays in the app")+'</h2><ol><li>'+t("App <b>MynaLingua</b> im App Store oder bei Google Play laden.","Download the <b>MynaLingua</b> app from the App Store or Google Play.")+'</li><li>'+t("Oben rechts auf <b>Eltern</b> tippen und die Elternsperre lösen.","Tap <b>Parents</b> at the top right and solve the parental gate.")+'</li><li>'+t("Unter <b>Elternkonto</b> mit derselben E-Mail und demselben Passwort anmelden.","Under <b>Parent account</b>, sign in with the same email and password.")+'</li><li>'+t("Fertig: Alle Kinderprofile auf allen Geräten der Familie sind freigeschaltet.","Done: all child profiles on all family devices are unlocked.")+'</li></ol></div>';
  function loginForm(){
    var soc=(C.google?'<button class="kbtn ghost" data-pop="google">G '+t("Mit Google anmelden","Sign in with Google")+'</button>':"")+(C.apple?'<button class="kbtn dark" data-pop="apple"> '+t("Mit Apple anmelden","Sign in with Apple")+'</button>':"");
    box.innerHTML='<div class="kbox"><h2>'+t("Anmelden oder Konto erstellen","Sign in or create an account")+'</h2><p>'+t("Mit einem Elternkonto kaufen Sie das Abo hier und nutzen es in der App auf allen Geräten.","With a parent account you buy the subscription here and use it in the app on all devices.")+'</p>'
      +(soc?'<div class="krow">'+soc+'</div><p class="ksmall">'+t("oder mit E-Mail:","or with email:")+'</p>':"")
      +'<label>'+t("E-Mail","Email")+'<input id="k-mail" type="email" autocomplete="email"></label><label>'+t("Passwort (mind. 8 Zeichen)","Password (min. 8 characters)")+'<input id="k-pw" type="password" autocomplete="current-password"></label>'
      +'<div class="krow"><button class="kbtn" id="k-in">'+t("Anmelden","Sign in")+'</button><button class="kbtn ghost" id="k-new">'+t("Neues Konto erstellen","Create account")+'</button><button class="klink" id="k-reset">'+t("Passwort vergessen?","Forgot password?")+'</button></div><p class="kerr" id="k-err"></p>'
      +'<p class="ksmall">'+t("Sie haben schon ein Konto in der App? Einfach mit derselben E-Mail anmelden.","Already have an account in the app? Just sign in with the same email.")+'</p></div>';
    var m=document.getElementById("k-mail"), p=document.getElementById("k-pw"), e=document.getElementById("k-err");
    function run(f){ e.textContent=""; box.querySelectorAll("button").forEach(function(b){ b.disabled=true; }); f().catch(function(x){ e.textContent=err(x); box.querySelectorAll("button").forEach(function(b){ b.disabled=false; }); }); }
    document.getElementById("k-in").onclick=function(){ run(function(){ return W.signIn(m.value.trim(),p.value); }); };
    document.getElementById("k-new").onclick=function(){ if(p.value.length<8){ e.textContent=t("Das Passwort braucht mindestens 8 Zeichen.","The password needs at least 8 characters."); return; } run(function(){ return W.signUp(m.value.trim(),p.value); }); };
    document.getElementById("k-reset").onclick=function(){ if(!m.value.trim()){ e.textContent=t("Bitte zuerst die E-Mail eintragen.","Please enter your email first."); return; } W.reset(m.value.trim()).then(function(){ e.textContent="✅ "+t("E-Mail zum Zurücksetzen wurde gesendet.","Password reset email sent."); },function(x){ e.textContent=err(x); }); };
    box.querySelectorAll("[data-pop]").forEach(function(b){ b.onclick=function(){ run(function(){ return W.popup(b.dataset.pop); }); }; });
    p.onkeydown=function(ev){ if(ev.key==="Enter") document.getElementById("k-in").click(); };
  }
  function date(d){ try{ return new Date(d).toLocaleDateString(EN?"en-GB":"de-CH"); }catch(x){ return ""; } }
  async function account(u){
    var head='<div class="kbox"><p>✅ '+t("Angemeldet als","Signed in as")+' <b>'+esc(u.email||"Apple/Google")+'</b> <button class="klink" id="k-out">'+t("Abmelden","Sign out")+'</button></p><div id="k-sub"><p>'+t("Abo wird geprüft …","Checking subscription …")+'</p></div><p class="kerr" id="k-err"></p></div>';
    box.innerHTML=head+APP; document.getElementById("k-out").onclick=function(){ W.signOut(); };
    var s=document.getElementById("k-sub"), e=document.getElementById("k-err");
    if(!C.revenuecatWeb||/HIER/.test(C.revenuecatWeb)){ s.innerHTML='<p>'+t("Der Kauf auf der Webseite wird gerade eingerichtet. Bis dahin kann das Abo in der App gekauft werden.","Buying on the website is being set up. Until then, the subscription can be bought in the app.")+'</p>'; return; }
    try{ await W.rcStart(C.revenuecatWeb,u.uid); var info=await W.info(); var ent=info.entitlements&&info.entitlements.active&&info.entitlements.active[C.entitlement||"premium"]; }
    catch(x){ s.innerHTML='<p>'+t("Das Abo konnte gerade nicht geprüft werden. Bitte Seite neu laden.","The subscription could not be checked. Please reload the page.")+'</p>'; return; }
    if(ent){ var st=ent.store, where=st==="app_store"||st==="mac_app_store"?t("im App Store (iPhone: Einstellungen → Name → Abonnements)","in the App Store (iPhone: Settings → your name → Subscriptions)"):st==="play_store"?t("bei Google Play (Profil → Zahlungen und Abos)","in Google Play (Profile → Payments & subscriptions)"):"";
      s.innerHTML='<div class="kok">⭐ <b>MynaLingua '+t("Familie ist aktiv","Family is active")+'</b>'+(ent.expirationDate?'<br>'+(ent.willRenew?t("Verlängert sich am ","Renews on "):t("Läuft bis ","Active until "))+date(ent.expirationDate):"")+'</div>'
        +(where?'<p>'+t("Gekauft ","Bought ")+where+'. '+t("Dort verwalten oder kündigen.","Manage or cancel it there.")+'</p>':info.managementURL?'<p><a class="kbtn ghost" href="'+esc(info.managementURL)+'" target="_blank" rel="noopener">'+t("Abo verwalten oder kündigen","Manage or cancel subscription")+'</a></p>':'<p>'+t("Verwalten oder kündigen: über den Link in der Bestätigungs-E-Mail oder per E-Mail an support@mynalingua.com.","Manage or cancel: via the link in the confirmation email or by writing to support@mynalingua.com.")+'</p>');
      return; }
    var pk=[]; try{ pk=await W.offerings(); }catch(x){}
    var per=function(p){ var pr=p.webBillingProduct||p.rcBillingProduct||p.product||{}; return pr.normalPeriodDuration||""; };
    var pm=pk.filter(function(p){ return p.identifier==="$rc_monthly"||/P1M/.test(per(p)); })[0], py=pk.filter(function(p){ return p.identifier==="$rc_annual"||/P1Y|P12M/.test(per(p)); })[0];
    var price=function(p,f){ var pr=p&&(p.webBillingProduct||p.rcBillingProduct||p.product); return pr&&pr.currentPrice&&pr.currentPrice.formattedPrice||f; };
    s.innerHTML='<h2>'+t("Abo wählen","Choose a plan")+'</h2><div class="kplans">'
      +'<button class="kplan best'+(plan==="monthly"?"":" sel")+'" data-k="y"'+(py?"":" disabled")+'><span class="ktag">'+t("Bester Preis","Best value")+'</span><b>'+t("Jährlich","Yearly")+'</b><span class="kpr">'+esc(price(py,"CHF 60.00"))+'</span><span>'+t("pro Jahr – nur CHF 5 pro Monat","per year – only CHF 5 per month")+'</span></button>'
      +'<button class="kplan'+(plan==="monthly"?" sel":"")+'" data-k="m"'+(pm?"":" disabled")+'><b>'+t("Monatlich","Monthly")+'</b><span class="kpr">'+esc(price(pm,"CHF 10.00"))+'</span><span>'+t("pro Monat","per month")+'</span></button></div>'
      +'<p class="ksmall">'+t("7 Tage gratis, danach automatische Verlängerung; jederzeit kündbar. Ein Abo für die ganze Familie (bis 4 Kinder) – in der App auf iPhone, iPad und Android. Bezahlung sicher per Karte über unseren Zahlungsdienst (RevenueCat/Stripe).","7 days free, then renews automatically; cancel any time. One subscription for the whole family (up to 4 children) – in the app on iPhone, iPad and Android. Secure card payment via our payment provider (RevenueCat/Stripe).")
      +' <a href="nutzungsbedingungen.html">'+t("Nutzungsbedingungen","Terms")+'</a> · <a href="datenschutz.html">'+t("Datenschutz","Privacy")+'</a></p><div id="k-pay"></div>';
    if(EN){ s.querySelectorAll('a[href="nutzungsbedingungen.html"]').forEach(function(a){ a.href="en-nutzungsbedingungen.html"; }); s.querySelectorAll('a[href="datenschutz.html"]').forEach(function(a){ a.href="en-datenschutz.html"; }); }
    if(!pm&&!py) e.textContent=t("Die Abos sind gerade nicht verfügbar. Bitte später nochmal versuchen.","Plans are not available right now. Please try again later.");
    s.querySelectorAll("[data-k]").forEach(function(b){ b.onclick=async function(){ var p=b.dataset.k==="m"?pm:py; if(!p) return; e.textContent=""; s.querySelectorAll("[data-k]").forEach(function(x){ x.disabled=true; });
      try{ await W.buy(p,u.email,EN?"en":"de"); account(u); window.scrollTo(0,0); }
      catch(x){ s.querySelectorAll("[data-k]").forEach(function(y){ y.disabled=false; }); if(!(x&&(x.errorCode===1||/cancel/i.test(x.message||"")))) e.textContent=t("Der Kauf hat nicht geklappt. Bitte nochmal versuchen.","The purchase did not work. Please try again."); } }; });
  }
  W.onUser(function(u){ if(u) account(u); else loginForm(); });
})();
