// Thử quy-tac-firestore.rules trên máy chủ giả lập: npm test
import {test,before,beforeEach,after} from 'node:test';
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {doc,getDoc,getDocs,setDoc,updateDoc,deleteDoc,collection,writeBatch,serverTimestamp} from 'firebase/firestore';
let env;
before(async()=>{env=await initializeTestEnvironment({projectId:'demo-tt',firestore:{rules:readFileSync('../quy-tac-firestore.rules','utf8'),host:'127.0.0.1',port:8080}})});
after(()=>env.cleanup());
const as=u=>env.authenticatedContext(u,{email:u+'@x.vn'}).firestore();
const raw=f=>env.withSecurityRulesDisabled(c=>f(c.firestore()));
const mem=(u,tt)=>({ten:u,email:u+'@x.vn',tt,t0:serverTimestamp(),gan:serverTimestamp()});
const put=(tt,...us)=>raw(async d=>{for(const u of us)await setDoc(doc(d,'thanh-vien/'+u),mem(u,tt))});
const cfg=(max,so)=>raw(d=>setDoc(doc(d,'quan-ly/cau-hinh'),{max,so}));
const prog={j:'{}',u:serverTimestamp()};
const join=(u,tt,so,m={})=>{const d=as(u),b=writeBatch(d);b.set(doc(d,'thanh-vien/'+u),{...mem(u,tt),...m});if(so!=null)b.update(doc(d,'quan-ly/cau-hinh'),{so});return b.commit()};
const setTt=(by,u,tt,so)=>{const d=as(by),b=writeBatch(d);b.update(doc(d,'thanh-vien/'+u),{tt});if(so!=null)b.update(doc(d,'quan-ly/cau-hinh'),{so});return b.commit()};
beforeEach(async()=>{await env.clearFirestore();await cfg(2,0);await raw(d=>setDoc(doc(d,'quan-tri/sep'),{ten:'Sếp'}))});

test('còn chỗ thì vào được, đủ người thì chỉ được chờ',async()=>{
  await assertSucceeds(join('a','vao',1));await assertSucceeds(join('b','vao',2));
  await assertFails(join('c','vao',3));await assertSucceeds(join('c','cho'))});
test('không vào được nếu không tăng số đếm, tăng sai, hay chỉ sửa số đếm',async()=>{
  await assertFails(join('a','vao'));await assertFails(join('a','vao',2));await assertFails(join('a','cho',1));
  await assertFails(updateDoc(doc(as('a'),'quan-ly/cau-hinh'),{so:1}));await assertFails(updateDoc(doc(as('a'),'quan-ly/cau-hinh'),{max:99}))});
test('không giả email, không ghi hộ người khác',async()=>{
  await assertFails(join('a','vao',1,{email:'sep@x.vn'}));
  const d=as('a'),b=writeBatch(d);b.set(doc(d,'thanh-vien/z'),{...mem('z','vao'),email:'a@x.vn'});b.update(doc(d,'quan-ly/cau-hinh'),{so:1});await assertFails(b.commit())});
test('người đã có tiến độ được vào dù đủ người, tiến độ còn nguyên',async()=>{
  await cfg(2,2);await raw(d=>setDoc(doc(d,'data/users/cu/settings'),{j:'{"goal":60}',u:1}));
  await assertSucceeds(join('cu','vao',3));
  const s=await assertSucceeds(getDoc(doc(as('cu'),'data/users/cu/settings')));if(s.data().j!=='{"goal":60}')throw new Error('mất tiến độ')});
test('chỉ người đang được vào mới ghi tiến độ; ai cũng đọc và xóa được của mình',async()=>{
  await put('vao','a');await put('cho','b');await put('khoa','c');
  await assertSucceeds(setDoc(doc(as('a'),'data/users/a/s1'),prog));await assertSucceeds(setDoc(doc(as('a'),'data/users/a/acc-x/ses/s1'),prog));
  for(const u of['b','c','la']){await assertFails(setDoc(doc(as(u),`data/users/${u}/s1`),prog));await assertSucceeds(getDocs(collection(as(u),`data/users/${u}`)));await assertSucceeds(deleteDoc(doc(as(u),`data/users/${u}/s1`)))}
  await assertFails(getDoc(doc(as('b'),'data/users/a/s1')));await assertFails(setDoc(doc(as('a'),'data/users/b/s1'),prog));await assertFails(getDoc(doc(as('sep'),'data/users/a/s1')))});
test('không tự duyệt, không tự mở khóa, không xóa bản ghi khi bị khóa',async()=>{
  await cfg(5,0);await put('cho','b');await put('khoa','c');
  await assertFails(setTt('b','b','vao',1));await assertFails(setTt('c','c','vao',1));await assertFails(deleteDoc(doc(as('c'),'thanh-vien/c')));
  await assertSucceeds(updateDoc(doc(as('b'),'thanh-vien/b'),{ten:'Bê',gan:serverTimestamp()}));await assertSucceeds(deleteDoc(doc(as('b'),'thanh-vien/b')))});
test('quản trị duyệt, khóa, mở, đổi số tối đa; số đếm phải khớp',async()=>{
  await put('cho','b');
  await assertFails(setTt('sep','b','vao'));await assertSucceeds(setTt('sep','b','vao',1));await assertFails(setTt('sep','b','khoa',1));
  await assertSucceeds(setTt('sep','b','khoa',0));await assertSucceeds(setTt('sep','b','vao',1));
  await assertSucceeds(updateDoc(doc(as('sep'),'quan-ly/cau-hinh'),{max:80}));await assertFails(updateDoc(doc(as('sep'),'quan-ly/cau-hinh'),{max:0}));
  await assertSucceeds(getDocs(collection(as('sep'),'thanh-vien')));await assertFails(getDocs(collection(as('b'),'thanh-vien')));
  await assertFails(setDoc(doc(as('b'),'quan-tri/b'),{ten:'b'}))});
test('xóa tài khoản trả lại chỗ, nhưng phải xóa tiến độ trước',async()=>{
  await cfg(2,1);await put('vao','a');await raw(d=>setDoc(doc(d,'data/users/a/settings'),prog));
  const quit=()=>{const d=as('a'),b=writeBatch(d);b.delete(doc(d,'thanh-vien/a'));b.update(doc(d,'quan-ly/cau-hinh'),{so:0});return b.commit()};
  await assertFails(quit());await assertFails(updateDoc(doc(as('a'),'quan-ly/cau-hinh'),{so:0}));
  await assertSucceeds(deleteDoc(doc(as('a'),'data/users/a/settings')));await assertSucceeds(quit())});
test('chưa đăng nhập thì không đọc ghi gì',async()=>{const d=env.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(d,'quan-ly/cau-hinh')));await assertFails(getDocs(collection(d,'thanh-vien')));await assertFails(setDoc(doc(d,'data/users/a/s1'),prog))});
