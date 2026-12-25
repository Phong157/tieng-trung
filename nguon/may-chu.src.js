// Nguồn của may-chu.js: đăng nhập Firebase, lưu tiến độ. Sửa ở đây rồi chạy "npm run build" trong thư mục nguon.
import {initializeApp} from 'firebase/app';
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,browserPopupRedirectResolver,connectAuthEmulator,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signInWithPopup,sendPasswordResetEmail,sendEmailVerification,reauthenticateWithPopup,reauthenticateWithCredential,EmailAuthProvider,GoogleAuthProvider,updatePassword,signOut,deleteUser} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,collection,doc,getDocs,setDoc,deleteDoc,getDoc,onSnapshot,runTransaction,serverTimestamp,updateDoc} from 'firebase/firestore';

const cfg=window.CAU_HINH||{},co=!!cfg.apiKey;
let auth,db,me=null,readyOk;
const ready=new Promise(r=>readyOk=r);
if(co){
  const a=initializeApp(cfg);
  auth=initializeAuth(a,{persistence:[indexedDBLocalPersistence,browserLocalPersistence],popupRedirectResolver:browserPopupRedirectResolver});
  auth.languageCode='vi';db=getFirestore(a);
  if(cfg.emu){connectAuthEmulator(auth,cfg.emu.auth,{disableWarnings:true});connectFirestoreEmulator(db,cfg.emu.fs[0],cfg.emu.fs[1])}
  onAuthStateChanged(auth,u=>{const old=me;me=u;TT.done=true;readyOk();if(old&&!u&&!TT.leaving)TT.onLost?.()});
}else{readyOk();queueMicrotask(()=>{TT.done=true})}

// ---------- kho dữ liệu, cùng dạng với window.claude của bản chạy trong Claude
const dbErr=e=>({code:{'resource-exhausted':'resource_exhausted','invalid-argument':'invalid_argument'}[e?.code]||'unavailable',message:e?.message||''});
const val=d=>{try{return JSON.parse(d.data().j)}catch{return{}}};
const snap=q=>({metadata:{fromCache:q.metadata.fromCache},docs:q.docs.map(d=>({id:d.id,data:()=>val(d)}))});
const docOf=p=>({path:p,collection:c=>colOf(p+'/'+c),set:v=>setDoc(doc(db,p),{j:JSON.stringify(v),u:serverTimestamp()}).catch(e=>{throw dbErr(e)}),delete:()=>deleteDoc(doc(db,p)).catch(e=>{throw dbErr(e)})});
const colOf=p=>({path:p,doc:id=>docOf(p+'/'+id),get:()=>getDocs(collection(db,p)).then(snap,e=>{throw dbErr(e)}),onSnapshot:(f,g)=>onSnapshot(collection(db,p),q=>f(snap(q)),e=>g?.(dbErr(e)))});
window.claude={use:async k=>(await ready,k==='db'?me?{collection:colOf,doc:docOf}:null:k==='user'?{id:async()=>me?.uid||null,can:async()=>!!me}:null)};

// ---------- thành viên: ai được học, tối đa bao nhiêu người (quy-tac-firestore.rules mới là nơi chặn thật)
// tt: 'vao' đang được học, 'cho' chờ duyệt, 'khoa' bị khóa. Chưa biết (mất mạng, máy chủ chưa có quy tắc mới) thì để null và không chặn màn hình.
const CFG=()=>doc(db,'quan-ly/cau-hinh'), TV=id=>doc(db,'thanh-vien/'+id), ms=t=>t?.toMillis?.()||0;
let tv=null,tvOff=null,tvUid=null;
const joinAs=(u,ten,tt)=>runTransaction(db,async t=>{const c=await t.get(CFG()),m=await t.get(TV(u.uid));if(m.exists())return;if(!c.exists())throw new Error('chua-cau-hinh');
  t.set(TV(u.uid),{ten,email:u.email||'',tt,t0:serverTimestamp(),gan:serverTimestamp()});if(tt==='vao')t.update(CFG(),{so:c.data().so+1})});
async function join(ten){const u=me;if(!u)return;
  if((await getDoc(TV(u.uid))).exists())return;
  await u.getIdToken();
  // Máy chủ quyết định còn chỗ hay không. Bị từ chối có thể do đủ người, hoặc do hai người vào cùng một lúc: còn chỗ thì thử lại.
  const old=(await getDoc(doc(db,`data/users/${u.uid}/settings`))).exists();
  for(let i=0;;i++)try{return await joinAs(u,ten,'vao')}catch(e){if(e?.code!=='permission-denied')throw e;
    const c=(await getDoc(CFG())).data();if(!old&&c&&c.so>=c.max)return joinAs(u,ten,'cho');if(i>=5)throw e;await new Promise(r=>setTimeout(r,200+Math.random()*600))}}
const tvStop=()=>{tvOff?.();tvOff=null;tvUid=null;tv=null};
const setTt=(id,tt)=>runTransaction(db,async t=>{const c=await t.get(CFG()),m=await t.get(TV(id));if(!m.exists()||m.data().tt===tt)return;const n=(tt==='vao')-(m.data().tt==='vao');t.update(TV(id),{tt});if(n)t.update(CFG(),{so:Math.max(0,c.data().so+n)})});

// ---------- đăng nhập
const ERR={'auth/invalid-email':'Địa chỉ email chưa đúng.','auth/missing-email':'Bạn chưa nhập email.','auth/missing-password':'Bạn chưa nhập mật khẩu.','auth/invalid-credential':'Email hoặc mật khẩu chưa đúng.','auth/wrong-password':'Mật khẩu chưa đúng.','auth/user-not-found':'Chưa có tài khoản với email này.','auth/email-already-in-use':'Email này đã có tài khoản. Bạn chọn Đăng nhập nhé.','auth/weak-password':'Mật khẩu quá ngắn, cần ít nhất 8 ký tự.','auth/password-does-not-meet-requirements':'Mật khẩu chưa đủ mạnh.','auth/too-many-requests':'Thử quá nhiều lần. Chờ vài phút rồi thử lại.','auth/network-request-failed':'Không có mạng. Kiểm tra kết nối rồi thử lại.','auth/user-disabled':'Tài khoản này đã bị khóa.','auth/operation-not-allowed':'Trang web chưa bật cách đăng nhập này.','auth/unauthorized-domain':'Địa chỉ web này chưa được cho phép đăng nhập Google.','auth/popup-blocked':'Trình duyệt chặn cửa sổ đăng nhập. Cho phép cửa sổ bật lên, hoặc dùng email và mật khẩu.','auth/popup-closed-by-user':'','auth/cancelled-popup-request':'','auth/user-mismatch':'Bạn vừa chọn một tài khoản Google khác.'};
const tr=async p=>{try{return await p}catch(e){throw new Error(e?.code in ERR?ERR[e.code]:'Chưa làm được. Thử lại sau ít phút.')}};
const gg=()=>{const p=new GoogleAuthProvider;p.setCustomParameters({prompt:'select_account'});return p};
const TT=window.TT={ready,co,done:false,leaving:false,onLost:null,
  google:!!cfg.google&&!/zalo|FBAN|FBAV|FB_IAB|Instagram|; wv\)/i.test(navigator.userAgent),
  user:()=>me&&{uid:me.uid,email:me.email||'',ok:me.emailVerified,pw:me.providerData.some(p=>p.providerId==='password')},
  signUp:(e,p)=>tr((async()=>{const r=await createUserWithEmailAndPassword(auth,e,p);me=r.user;sendEmailVerification(r.user).catch(()=>{})})()),
  signIn:(e,p)=>tr(signInWithEmailAndPassword(auth,e,p).then(r=>{me=r.user})),
  signInGoogle:()=>tr(signInWithPopup(auth,gg()).then(r=>{me=r.user})),
  forgot:e=>tr(sendPasswordResetEmail(auth,e).catch(x=>{if(x.code!=='auth/user-not-found')throw x})),
  verify:()=>tr(sendEmailVerification(me)),
  check:p=>tr(p==null?reauthenticateWithPopup(me,gg()):reauthenticateWithCredential(me,EmailAuthProvider.credential(me.email,p))),
  changePw:async(a,b)=>{await TT.check(a);await tr(updatePassword(me,b))},
  // vào danh sách thành viên nếu chưa có, rồi theo dõi trạng thái của mình
  onTv:null,tv:()=>tv,
  join:async ten=>{const u=me;if(!u)return;if(tvUid!==u.uid)tvStop();try{await join(String(ten||'').slice(0,24))}catch{return}if(me!==u||tvOff)return;tvUid=u.uid;
    await new Promise(r=>{tvOff=onSnapshot(TV(u.uid),d=>{const old=tv;tv=d.exists()?{...d.data(),gan:ms(d.data().gan)}:null;r();if(old?.tt!==tv?.tt)TT.onTv?.(tv?.tt||null)},()=>{tvOff=null;tvUid=null;r()})})},
  seen:ten=>{ten=String(ten||'').slice(0,24)||tv?.ten||'';if(!tv||!me||ten===tv.ten&&Date.now()-tv.gan<36e5)return;tv={...tv,ten,gan:Date.now()};updateDoc(TV(me.uid),{ten,gan:serverTimestamp()}).catch(()=>{})},
  // gọi sau khi đã xóa tiến độ, trước khi xóa email đăng nhập: trả lại một chỗ
  quit:async()=>{const id=me.uid;tvStop();await runTransaction(db,async t=>{const c=await t.get(CFG()),m=await t.get(TV(id));if(!m.exists())return;t.delete(TV(id));if(m.data().tt==='vao')t.update(CFG(),{so:c.data().so-1})}).catch(()=>{})},
  admin:{is:async()=>!!me&&(await getDoc(doc(db,'quan-tri/'+me.uid))).exists(),
    watch:(f,g)=>{let l=null,c=null;const go=()=>l&&c&&f({max:c.max,so:c.so,list:l}),a=onSnapshot(collection(db,'thanh-vien'),q=>{l=q.docs.map(d=>{const v=d.data({serverTimestamps:'estimate'});return{id:d.id,ten:v.ten||'',email:v.email||'',tt:v.tt,t0:ms(v.t0),gan:ms(v.gan)}});go()},g),b=onSnapshot(CFG(),d=>{c=d.data()||null;c?go():g()},g);return()=>{a();b()}},
    set:setTt,max:n=>updateDoc(CFG(),{max:n}),
    recount:()=>runTransaction(db,async t=>{const c=await t.get(CFG());t.update(CFG(),{so:(await getDocs(collection(db,'thanh-vien'))).docs.filter(d=>d.data().tt==='vao').length,max:c.data().max})})},
  leave:async()=>{TT.leaving=true;tvStop();try{await signOut(auth)}finally{me=null;TT.leaving=false}},
  remove:async()=>{TT.leaving=true;tvStop();try{await tr(deleteUser(me));me=null}finally{TT.leaving=false}}};
