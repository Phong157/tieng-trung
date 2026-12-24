/*
 * nut.js: chuyển động của nút bấm và nút chuyển đổi trong app Tiếng Trung cơ khí.
 * Viết lại bằng JavaScript thuần từ các thành phần Button, Segmented Control, Toggle Group và Switch
 * của affectUI, https://github.com/flohoeller/affectui, dùng theo giấy phép MIT dưới đây.
 *
 * MIT License
 *
 * Copyright (c) 2026 Florian Höller (adfects)
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(()=>{'use strict';
const NHANH='cubic-bezier(.25,1,.5,1)',RM=matchMedia('(prefers-reduced-motion:reduce)'),now=()=>performance.now();

/* Viên trượt: hai mép chạy lệch nhịp, mép phía đích đi trước nên viên hơi giãn rồi khép lại */
function lay(khung){const v=document.createElement('i');v.className='vien';v.setAttribute('aria-hidden','true');khung.append(v);khung.classList.add('nut');return{khung,v,x:null,w:0,het:0}}
function dat(o,el,truot){const{khung,v}=o;if(!el||!el.offsetWidth){v.style.opacity=0;o.x=null;return}
  const x=el.offsetLeft,w=el.offsetWidth;if(o.x===x&&o.w===w)return;
  const ngay=o.x===null||!truot&&now()>o.het;
  if(ngay)v.style.transition='none';else{v.dataset.huong=x>o.x?'phai':'trai';o.het=now()+440}
  v.style.opacity=1;v.style.left=x+'px';v.style.right=khung.clientWidth-x-w+'px';v.style.setProperty('--t',el.offsetTop+'px');v.style.setProperty('--c',el.offsetHeight+'px');
  if(ngay){v.offsetWidth;v.style.transition=''}
  o.x=x;o.w=w}

/* Thanh chọn một trong vài mục (.seg.tr). Trang thường vẽ lại sau khi bấm, nên nhớ chỗ cũ để viên trượt tiếp từ đó */
const nho=new Map(),THANH=new WeakMap(),nutCua=t=>[...t.querySelectorAll('button')],chon=t=>t.querySelector('[aria-pressed=true]'),khoa=t=>nutCua(t).map(b=>b.textContent).join('|');
function thanh(t){if(THANH.has(t))return;const o=lay(t);THANH.set(t,o);
  const c=nho.get(khoa(t)),cu=c&&now()-c.luc<1500&&nutCua(t)[c.i];nho.delete(khoa(t));
  if(cu&&cu!==chon(t)){dat(o,cu);dat(o,chon(t),1);const m0=getComputedStyle(cu).color,m1=getComputedStyle(chon(t)).color;if(!RM.matches){cu.animate([{color:m1},{color:m0}],{duration:220});chon(t).animate([{color:m0},{color:m0,offset:.35},{color:m1}],{duration:260})}
    if(!RM.matches)for(let s=t.nextElementSibling,k=0;s&&k<14;s=s.nextElementSibling,k++)s.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:280,easing:NHANH});
    if(c.phim&&document.activeElement===document.body)chon(t).focus({preventScroll:true})}else dat(o,chon(t));
  const vua=()=>{dat(o,chon(t));t.classList.toggle('tran',t.scrollWidth>t.clientWidth+1)};new ResizeObserver(()=>requestAnimationFrame(vua)).observe(t);
  t.addEventListener('click',e=>{const b=e.target.closest('button');if(b)nho.set(khoa(t),{i:o.den??nutCua(t).indexOf(chon(t)),luc:now(),phim:e.detail===0&&!o.keo});o.den=null},true);
  // giữ viên rồi kéo sang mục khác, thả ra là chọn
  t.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||e.button||b!==chon(t)||t.classList.contains('tran'))return;let den=b,keo=0;const x0=e.clientX,ds=nutCua(t);t.classList.add('nhan');
    const di=e=>{if(!keo&&Math.abs(e.clientX-x0)<6)return;keo=1;t.classList.add('keo');let xa=1/0;for(const n of ds){const r=n.getBoundingClientRect(),d=Math.max(r.left-e.clientX,e.clientX-r.right,0);if(d<xa&&!n.disabled){xa=d;den=n}}ds.forEach(n=>n.classList.toggle('den',n===den));dat(o,den,1)};
    const tha=e=>{removeEventListener('pointermove',di);removeEventListener('pointerup',tha);removeEventListener('pointercancel',tha);t.classList.remove('nhan','keo');ds.forEach(n=>n.classList.remove('den'));if(!keo||den===b)return;if(e.type==='pointerup'){o.den=ds.indexOf(den);o.keo=1;den.click();o.keo=0}else dat(o,b,1)};
    addEventListener('pointermove',di);addEventListener('pointerup',tha);addEventListener('pointercancel',tha)})}

/* Chữ trên nút đổi thì nút co giãn tới cỡ mới, chữ mới hiện dần. Đổi mỗi con số (đang tải 12%) thì thôi */
const bo=s=>s.replace(/\d+/g,'#');
function doiChu(b,cu){const moi=b.textContent;if(RM.matches||!cu||!moi||bo(cu)===bo(moi)||b.childElementCount||!b.offsetWidth)return;
  b.getAnimations().forEach(a=>a.id==='rong'&&a.cancel());const w1=b.offsetWidth,h1=b.offsetHeight;b.textContent=cu;const w0=b.offsetWidth,h0=b.offsetHeight;
  const s=document.createElement('span');s.className='chu';s.textContent=moi;b.replaceChildren(s);
  s.animate([{opacity:0,filter:'blur(3px)',transform:'translateY(25%)'},{opacity:1,filter:'blur(0)',transform:'none'}],{duration:420,easing:NHANH});
  if(Math.abs(w0-w1)>1&&h0===h1){b.classList.add('dan');const a=b.animate([{width:w0+'px'},{width:w1+'px'}],{duration:420,easing:NHANH});a.id='rong';a.onfinish=a.oncancel=()=>b.classList.remove('dan')}}

/* Theo dõi trang: gắn thanh mới, chạy viên khi mục đang chọn đổi */
const nav=document.querySelector('nav'),NV=nav&&lay(nav),muc=()=>[...nav.querySelectorAll('[aria-current]')].find(a=>a.offsetWidth);
const xem=new MutationObserver(ds=>{let dn=0;const doi=new Map();
  for(const d of ds){const t=d.target;
    if(d.type==='attributes'){if(d.attributeName==='aria-current'){if(nav?.contains(t))dn=1}else{const s=t.closest('.seg.tr');if(s&&THANH.has(s)&&!s.classList.contains('keo'))dat(THANH.get(s),chon(s),1)}continue}
    for(const n of d.addedNodes)if(n.nodeType===1){if(n.matches('.seg.tr'))thanh(n);n.querySelectorAll('.seg.tr').forEach(thanh)}
    if(t.nodeName==='BUTTON'){if(d.removedNodes.length&&!doi.has(t))doi.set(t,[...d.removedNodes].map(n=>n.textContent).join(''))}
    else if(t.id==='ov'){const tim=l=>[...l].find(n=>n.id==='play'),a=tim(d.removedNodes),b=tim(d.addedNodes);if(a&&b)doi.set(b,a.textContent)}}
  if(dn)dat(NV,muc(),1);doi.forEach((cu,b)=>b.isConnected&&doiChu(b,cu));xem.takeRecords()});
xem.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','aria-current']});
document.querySelectorAll('.seg.tr').forEach(thanh);
if(nav){dat(NV,muc());new ResizeObserver(()=>requestAnimationFrame(()=>dat(NV,muc()))).observe(nav);document.fonts?.ready.then(()=>dat(NV,muc()))}

/* Mũi tên trái, phải, Home, End đi giữa các nút trong một nhóm */
document.addEventListener('keydown',e=>{const t=e.target.closest?.('.seg');if(!t||e.altKey||e.ctrlKey||e.metaKey||e.target.nodeName!=='BUTTON')return;const ds=nutCua(t).filter(b=>!b.disabled),i=ds.indexOf(e.target),n=ds.length,j={ArrowRight:(i+1)%n,ArrowLeft:(i-1+n)%n,Home:0,End:n-1}[e.key];if(j===undefined)return;e.preventDefault();ds[j].focus()});

/* Sang trang khác thì trang mới hiện dần; đổi mục trong thanh chọn thì chỉ phần dưới thanh đổi */
let truoc=null;
window.NUT={vao(app,h){const moi=truoc!==null&&h!==truoc;truoc=h;if(!moi||RM.matches||[...nho.values()].some(c=>now()-c.luc<1500))return;app.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:300,easing:NHANH})}};
})();
