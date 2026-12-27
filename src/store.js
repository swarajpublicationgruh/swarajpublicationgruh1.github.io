// Firebase: प्रश्न Firestore मध्ये, लॉगिन Authentication मध्ये.
// papers/{इयत्ता_परीक्षा_पेपर} = {qs:[...]}, meta/index = प्रश्नसंख्या, img/{id} = {d: चित्र}
import {initializeApp} from 'firebase/app';
import {initializeAuth,browserLocalPersistence,inMemoryPersistence,onAuthStateChanged,signInWithEmailAndPassword,signOut,connectAuthEmulator} from 'firebase/auth';
import {getFirestore,doc,getDoc,setDoc,deleteDoc,runTransaction,connectFirestoreEmulator} from 'firebase/firestore/lite';
let db,au;
const cnt=(qs,subs)=>Object.fromEntries(subs.map(s=>[s,qs.filter(x=>x.s==s).length]));
const newId=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
async function change(pid,subs,fn){return runTransaction(db,async tx=>{const r=doc(db,'papers',pid),s=await tx.get(r),qs=fn(s.exists()?s.data().qs:[]);tx.set(r,{qs});tx.set(doc(db,'meta','index'),{v:{[pid]:cnt(qs,subs)}},{merge:true});return qs})}
window.Store={newId,
init(cfg){const a=initializeApp(cfg);db=getFirestore(a);au=initializeAuth(a,{persistence:[browserLocalPersistence,inMemoryPersistence]});
 if(cfg.emulator){connectFirestoreEmulator(db,'127.0.0.1',8080);connectAuthEmulator(au,'http://127.0.0.1:9099',{disableWarnings:true})}},
onUser:cb=>onAuthStateChanged(au,u=>cb(!!u)),
login:(e,p)=>signInWithEmailAndPassword(au,e,p),logout:()=>signOut(au),
async index(){const s=await getDoc(doc(db,'meta','index'));return s.exists()?s.data().v||{}:{}},
async paper(pid){const s=await getDoc(doc(db,'papers',pid));return s.exists()?s.data().qs:[]},
async image(id){const s=await getDoc(doc(db,'img',id));return s.exists()?s.data().d:''},
async putImage(d,id=newId()){await setDoc(doc(db,'img',id),{d});return id},
delImage:id=>deleteDoc(doc(db,'img',id)),
save:(pid,subs,q,max)=>change(pid,subs,qs=>{const i=qs.findIndex(x=>x.id==q.id);if(i>=0)qs[i]=q;else{if(qs.filter(x=>x.s==q.s).length>=max)throw{code:'full'};qs.push(q)}return qs}),
remove:(pid,subs,id)=>change(pid,subs,qs=>qs.filter(x=>x.id!=id)),
async importPaper(pid,subs,j){for(const [id,d] of Object.entries(j.img))await setDoc(doc(db,'img',id),{d});return change(pid,subs,old=>{if(old.length)throw{code:'exists'};return j.qs})}};
