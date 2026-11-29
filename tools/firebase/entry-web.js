// Quelle für site/myna-web.js (Webseite mynalingua.com → Elternkonto + Abo kaufen). Bauen: node tools/firebase/build.mjs
// Nur Firebase Auth (gleiches Konto wie in der App) + RevenueCat Web Billing. Kein Firestore, keine Analytics.
import { initializeApp } from "firebase/app";
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, onAuthStateChanged,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification, signOut,
  GoogleAuthProvider, OAuthProvider, signInWithPopup } from "firebase/auth";
import { Purchases } from "@revenuecat/purchases-js";
let app, auth, rc=null;
window.MynaWeb={
  init(cfg){ if(app) return; app=initializeApp(cfg); auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence],popupRedirectResolver:browserPopupRedirectResolver}); },
  onUser(cb){ return onAuthStateChanged(auth,u=>cb(u&&!u.isAnonymous?{uid:u.uid,email:u.email,verified:u.emailVerified}:null)); },
  signIn(e,p){ return signInWithEmailAndPassword(auth,e,p); },
  async signUp(e,p){ const r=await createUserWithEmailAndPassword(auth,e,p); try{ await sendEmailVerification(r.user); }catch(x){} return r; },
  reset(e){ return sendPasswordResetEmail(auth,e); }, signOut(){ rc=null; return signOut(auth); },
  popup(kind){ const p=kind==="apple"?new OAuthProvider("apple.com"):new GoogleAuthProvider(); if(kind==="apple"){ p.addScope("email"); } return signInWithPopup(auth,p); },
  async rcStart(key,uid){ rc=Purchases.configure({apiKey:key,appUserId:uid}); return rc; },
  async info(){ return rc.getCustomerInfo(); },
  async offerings(){ const o=await rc.getOfferings(); return o&&o.current?o.current.availablePackages:[]; },
  async buy(pkg,email,lang){ return rc.purchase({rcPackage:pkg,customerEmail:email||undefined,selectedLocale:lang,defaultLocale:lang}); }
};
