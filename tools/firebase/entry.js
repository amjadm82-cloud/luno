// Quelle für vendor/firebase.js (gebaut mit: node tools/firebase/build.mjs) – nur Auth + Firestore, KEINE Analytics
import { initializeApp } from "firebase/app";
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendPasswordResetEmail, signOut, deleteUser, signInAnonymously, OAuthProvider, GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, memoryLocalCache, doc, getDoc, setDoc, deleteDoc, collection, getDocs } from "firebase/firestore";
let app, auth, db;
window.MynaFB={
  init(cfg){ if(app) return; app=initializeApp(cfg);
    auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]});
    try{ db=initializeFirestore(app,{localCache:persistentLocalCache()}); }catch(e){ db=initializeFirestore(app,{localCache:memoryLocalCache()}); } },
  onUser(cb){ return onAuthStateChanged(auth,u=>cb(u?{uid:u.uid,email:u.email,isAnonymous:u.isAnonymous}:null)); },
  uid(){ return auth.currentUser&&auth.currentUser.uid; },
  async get(p){ const s=await getDoc(doc(db,p)); return s.exists()?s.data():null; },
  async set(p,d){ await setDoc(doc(db,p),d); }, async merge(p,d){ await setDoc(doc(db,p),d,{merge:true}); }, async del(p){ await deleteDoc(doc(db,p)); },
  async list(p){ const s=await getDocs(collection(db,p)); return s.docs.map(d=>Object.assign({id:d.id},d.data())); },
  anon(){ return auth.currentUser?Promise.resolve():signInAnonymously(auth); },
  signIn(e,p){ return signInWithEmailAndPassword(auth,e,p); }, signUp(e,p){ return createUserWithEmailAndPassword(auth,e,p); },
  reset(e){ return sendPasswordResetEmail(auth,e); }, signOut(){ return signOut(auth); },
  deleteUser(){ return deleteUser(auth.currentUser); },
  signInWithCredential(kind,c){ const cred=kind==="apple"?new OAuthProvider("apple.com").credential({idToken:c.idToken,rawNonce:c.rawNonce}):GoogleAuthProvider.credential(c.idToken,c.accessToken); return signInWithCredential(auth,cred); }
};
