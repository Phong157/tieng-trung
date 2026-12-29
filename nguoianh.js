'use strict';
// Cô giáo từ ảnh tĩnh (hình do AI tạo), bốn bộ đồ: nói, chớp mắt, nhướng mày, gật và nghiêng đầu, thở, đưa tay về phía bảng.
// NA.tai(id) tải ảnh trong na/; NA.ve(c, ng, o, q) vẽ vào khung 2D, cùng cách gọi với GV3.ve.
// Đầu và mặt: chương trình điểm ảnh tính xem mỗi điểm lấy màu ở đâu trên ảnh gốc. Tay: ảnh dán lên một tấm lưới, lưới gập ở vai, khuỷu và cổ tay.
window.NA = (() => {
const { sin, cos, exp, floor, min, max, abs } = Math, kep = (x, a, b) => max(a, min(b, x));
const RONG = 1600, CAO = 1760, TAM = 690, O = 20; // cỡ ảnh, tâm người, cạnh ô lưới
// toạ độ trên ảnh, chung cho cả bốn bộ đồ: m = khoé miệng trái, giữa đường môi, khoé phải; mt, mp = mắt trái, phải [đuôi trái, đỉnh mi trên, đuôi phải, đáy mi dưới];
// mat = tâm mặt; mui = mũi so với tâm mặt; cam = đáy cằm; co = gốc cổ
const M = { m: [[737, 380], [782, 384], [816, 380]], mt: [[702, 277], [733, 263], [756, 282], [732, 286]], mp: [[806, 281], [828, 266], [845, 281], [826, 288]], mat: [765, 310], mui: [18, 28], cam: 450, co: [700, 487], dinh: 64 };
// hai tay: vai, khuỷu, cổ tay; chia = đường chia tay với thân [y, x]
const TAY = [
  { n: -1, vai: [428, 610], khuyu: [300, 905], co: [190, 1270], chia: [[540, 415], [600, 420], [700, 442], [850, 464], [1000, 440], [1200, 360], [1700, 330]] },
  { n: 1, vai: [945, 610], khuyu: [1085, 935], co: [1235, 1240], chia: [[540, 958], [600, 952], [905, 942], [1000, 990], [1100, 1050], [1200, 1118], [1440, 1130], [1700, 1100]] }
];
const CHIA3 = [[[540, 415], [600, 420], [700, 445], [860, 491], [950, 489], [1000, 483], [1200, 472], [1250, 464], [1350, 449], [1450, 430], [1520, 408], [1700, 384]], [[540, 958], [600, 954], [900, 949], [960, 921], [1000, 918], [1100, 919], [1200, 955], [1300, 978], [1400, 995], [1560, 1012], [1700, 1026]]]; // hán phục tay rộng
const VAI = `attribute vec2 a;attribute vec4 b;attribute vec2 c;varying vec2 v;varying float canh;uniform float luot;uniform vec4 K;uniform vec2 vai[2],khu[2],cot[2];uniform vec3 goc[2];uniform float lac,cao;
vec2 xoay(vec2 p,vec2 o,float g){float c=cos(g),s=sin(g);p-=o;return o+vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
void main(){v=a;canh=c.x;vec2 p=a;float w=mix(b.x,luot,c.y);
  if(w>0.){vec2 V=vai[0],E=khu[0],C=cot[0];vec3 g=goc[0];if(b.w>.5){V=vai[1];E=khu[1];C=cot[1];g=goc[1];}
    p=xoay(p,C,g.z*b.z*w);p=xoay(p,E,g.y*b.y*w);p=xoay(p,V,g.x*w);}
  float h=(cao-a.y)/cao;p.x+=lac*h*h;
  p=(p-K.xy)/K.zw*2.-1.;gl_Position=vec4(p.x,-p.y,0.,1.);}`;
const DIEM = `precision highp float;varying vec2 v;varying float canh;uniform float luot,nach;uniform sampler2D anh;
uniform vec2 m0,m1,m2,mat,mui,co;uniform vec2 tr[4],ph[4];uniform float cam,ha,hep,chop,may,xoay,nghieng,gat,tho,cuoi;
float g2(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
float mi(vec2 a,vec2 t,vec2 b,float x,float mu){float k=clamp((x-a.x)/(b.x-a.x),0.,1.),n=mix(a.y,b.y,k),c=(t.x-a.x)/(b.x-a.x),h=t.y-mix(a.y,b.y,c);float z=k<c?k/c:(1.-k)/(1.-c);return n+h*pow(max(0.,1.-(1.-z)*(1.-z)),mu);}
// chớp mắt: kéo phần da trên mí xuống che mắt
vec2 mat1(vec2 p,vec2 a,vec2 t,vec2 b,vec2 d,float c){
  float w=smoothstep(a.x-5.,a.x+5.,p.x)*smoothstep(b.x+5.,b.x-5.,p.x);if(w<=0.||c<=.001)return p;
  float u=mi(a,t,b,p.x,.72)-1.5,l=mi(a,d,b,p.x,.72)-1.,e=mix(u,max(u,l),c*w),h=10.5;
  if(p.y<u-h||p.y>l+7.)return p;
  if(p.y<e)return vec2(p.x,u-h+(p.y-(u-h))*(h/(e-(u-h))));
  float s=l+7.;return vec2(p.x,mix(p.y,mix(l+.5,s,(p.y-e)/max(.01,s-e)),smoothstep(.55,1.,c*w)));}
void main(){
  // dưới nách: lượt 0 chỉ vẽ thân, lượt 1 chỉ vẽ tay
  float bo=(luot>.5?v.y<nach||canh<0.||v.y>1612.:v.y>nach+3.&&canh>0.&&v.y<=1612.)?0.:1.;
  vec2 p=v;
  // thân: thở
  float ng=g2(p,co+vec2(0.,250.),vec2(260.,220.));p.y+=tho*ng*3.;p.x-=tho*ng*(p.x-co.x)*.006;
  // đầu: nghiêng quanh cổ, quay nhẹ nhờ độ sâu của mặt
  float wd=1.-smoothstep(cam-12.,cam+130.,p.y);float A=nghieng*wd,cA=cos(A),sA=sin(A);vec2 d=p-co;p=co+vec2(cA*d.x+sA*d.y,-sA*d.x+cA*d.y);
  float sau=g2(p,mat,vec2(118.,150.)),mu=g2(p,mat+mui,vec2(34.,48.));p.x-=xoay*(3.*wd+7.*sau+4.*mu);p.y-=gat*(4.*wd+6.*sau+3.*mu);
  // mày
  p.y+=may*5.*(g2(p,(tr[0]+tr[2])*.5+vec2(0.,-30.),vec2(34.,15.))+g2(p,(ph[0]+ph[2])*.5+vec2(0.,-32.),vec2(36.,15.)));
  p=mat1(p,tr[0],tr[1],tr[2],tr[3],chop);p=mat1(p,ph[0],ph[1],ph[2],ph[3],chop);
  // miệng: chụm hoặc bành, rồi hạ hàm dưới
  vec2 mc=vec2((m0.x+m2.x)*.5,m1.y);float gm=g2(p,mc,vec2(62.,34.));p.x=mix(p.x,mc.x+(p.x-mc.x)/hep,gm);
  float kh=sign(p.x-mc.x)*min(abs(p.x-mc.x)/44.,1.);p.y+=cuoi*3.*gm*kh*kh;
  float k=(p.x-m0.x)/(m2.x-m0.x),k1=(m1.x-m0.x)/(m2.x-m0.x),nen=mix(m0.y,m2.y,k),L=nen+(m1.y-mix(m0.y,m2.y,k1))*max(0.,1.-pow(abs((k-k1)/(k<k1?k1:1.-k1)),2.));
  float e=sqrt(max(0.,1.-pow(abs(p.x-mc.x)/((m2.x-m0.x)*.455),2.))),hx=1.-smoothstep(40.,100.,abs(p.x-mc.x));
  float up=.16*ha*e,dn=.84*ha*e,ham=.5*ha*hx;float trong_=0.;vec2 s=p;
  if(ha>.05){
    if(p.y>=L+dn){float f=mix(dn,ham,smoothstep(L+dn+2.,L+dn+34.,p.y));f*=1.-smoothstep(cam-6.,cam+62.,p.y);s.y=max(p.y-f,L);}
    else if(p.y<=L-up)s.y=min(L,p.y+up*(1.-smoothstep(0.,24.,L-up-p.y)));
    else trong_=1.;
  }
  vec2 uv=s/vec2(1600.,1760.);
  vec4 c=texture2D(anh,uv);
  if(trong_>.5){
    float gap=up+dn,y=p.y-(L-up),x=abs(p.x-mc.x)/((m2.x-m0.x)*.455);
    vec3 t=mix(vec3(.23,.07,.07),vec3(.12,.03,.035),smoothstep(0.,gap*.6,y));
    float r=min(8.5,gap*.52)*(1.-.3*x*x);float rg=smoothstep(r+.9,r-.9,y)*smoothstep(1.02,.7,x);vec3 rang=vec3(.83,.785,.74)*(1.-.5*x*x)*mix(.72,1.,smoothstep(0.,3.5,y));
    rang*=1.-.10*smoothstep(.42,.5,abs(fract((p.x-mc.x)/8.4)-.5));t=mix(t,rang,rg);
    float lu=smoothstep(gap*.62,gap*.95,y)*smoothstep(6.,13.,gap)*smoothstep(.85,.4,x);t=mix(t,vec3(.62,.27,.27),lu*.75);
    float bo=min(y,gap-y);c=vec4(mix(vec3(.50,.20,.19),t,smoothstep(0.,1.6,bo)),1.);
  }
  gl_FragColor=vec4(c.rgb*c.a,c.a)*bo;}`;
let G, cv, P, phan;
function boVe() {
  if (G) return G; cv = document.createElement('canvas'); const o = { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }; const g = cv.getContext('webgl2', o) || cv.getContext('webgl', o); if (!g) throw Error('không có WebGL');
  P = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, VAI], [g.FRAGMENT_SHADER, DIEM]]) { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(P, h); }
  g.bindAttribLocation(P, 0, 'a'); g.bindAttribLocation(P, 1, 'b'); g.bindAttribLocation(P, 2, 'c'); g.linkProgram(P); g.useProgram(P); g.enableVertexAttribArray(0); g.enableVertexAttribArray(1); g.enableVertexAttribArray(2);
  const cot = RONG / O + 1, hang = CAO / O + 1, ds = [[], [], []]; // cả người, rồi riêng nửa trái, nửa phải cho hai tay
  for (let y = 0; y < hang - 1; y++) for (let x = 0; x < cot - 1; x++) { const i = y * cot + x, o = [i, i + 1, i + cot, i + 1, i + cot + 1, i + cot]; ds[0].push(...o); if (y * O > 780) ds[x * O < TAM ? 1 : 2].push(...o); }
  const k = new Uint16Array(ds.flat()); let dau = 0; phan = ds.map(d => { const o = [d.length, dau * 2]; dau += d.length; return o; }); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, k, g.STATIC_DRAW);
  return G = g;
}
const muot = (a, b, x) => { x = kep((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const noi = (ds, y) => { let i = 0; while (i < ds.length - 2 && y > ds[i + 1][0]) i++; const [a, b] = [ds[i], ds[i + 1]]; return a[1] + (b[1] - a[1]) * kep((y - a[0]) / (b[0] - a[0]), 0, 1); };
// mỗi đỉnh lưới: toạ độ, rồi độ theo của vai, khuỷu, cổ tay và tay nào
function luoi(chia, nach, gap) {
  const g = boVe(), o = [];
  for (let y = 0; y <= CAO; y += O) for (let x = 0; x <= RONG; x += O) {
    const j = x < TAM ? 0 : 1, T = TAY[j], d = (x - noi(chia[j], y)) * T.n, doc = (a, b, c) => ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / Math.hypot(b[0] - a[0], b[1] - a[1]) / c;
    o.push(x, y, muot(-75, 75, d) * muot(470, 560, y), muot(-1, 1, doc(T.khuyu, T.co, gap)), muot(-1, 1, doc(T.co, [2 * T.co[0] - T.khuyu[0], 2 * T.co[1] - T.khuyu[1]], 40)), j, d, muot(nach, nach + 130, y));
  }
  const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(o), g.STATIC_DRAW); return b;
}
const nho = {}, U = n => nho[n] ??= G.getUniformLocation(P, n);
function dan(i) {
  const t = G.createTexture(); G.bindTexture(G.TEXTURE_2D, t); G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); const lon = G instanceof (window.WebGL2RenderingContext || Array); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, G.RGBA, G.UNSIGNED_BYTE, i);
  for (const [k, v] of [[G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE], [G.TEXTURE_MIN_FILTER, lon ? G.LINEAR_MIPMAP_LINEAR : G.LINEAR], [G.TEXTURE_MAG_FILTER, G.LINEAR]]) G.texParameteri(G.TEXTURE_2D, k, v); if (lon) G.generateMipmap(G.TEXTURE_2D); return t;
}
const layAnh = async u => { const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };
const kho = {};
const tai = id => kho[id] ??= (async () => { boVe(); const [a, phim] = await Promise.all([layAnh(`na/${id}.webp`), taiPhim(id)]); return { phim, id, anh: dan(a), ...(id === 'co3' ? { nach: 900, luoi: luoi(CHIA3, 900, 150) } : { nach: 890, luoi: luoi(TAY.map(t => t.chia), 890, 120) }), lx: {}, i: 0, chop: 1.5 }; })().catch(e => { delete kho[id]; throw e; });
// lò xo tắt dần
function lx(n, k, dich, dt, w) { const s = n.lx[k] ??= { x: dich, v: 0 }, a = w * w * (dich - s.x) - 2 * w * s.v; s.v += a * dt; s.x += s.v * dt; return s.x; }

// Tay chỉ xoay nhẹ quanh dáng có sẵn trong ảnh (0 = đúng như ảnh): một tấm ảnh không gập khuỷu nhiều được, gập mạnh là tay cong như ống.
const DANG = { rest: [-.17, -.08, 0, -.15, -.07, 0], point: [.02, .05, .06, -.15, -.07, 0], talk: [-.1, .02, 0, -.13, -.07, 0], up: [-.03, .05, .04, -.13, -.05, 0], thu: [-.12, 0, 0, -.06, -.02, 0] };
Object.assign(DANG, { wave: DANG.up, good: DANG.up, moi: DANG.up, hoi: DANG.talk, minh: DANG.thu });
// o: gio (giây, chạy đều), am 0..1 độ mở miệng, tay (cử chỉ đang làm, đổi thành nét mặt và dáng đầu), t, 
//    khung {x, dinh, ti, w, h}: giữa người, đỉnh đầu, số đơn vị cho một mét như GV3; ox, oy góc khung
function ve(c, n, o, q) {
  if (n.phim && vePhim(c, n, o)) return;
  const g = boVe(); let dt = kep(o.gio - (n.luc ?? o.gio), 0, .1); n.luc = o.gio; const am = o.am || 0, t = o.t || 0, i = n.i += dt;
  if (o.nhay) n.lx = {};
  const nhip = am > .05 ? max(0, sin(i * 3.1) * .6 + sin(i * 1.27 + 1) * .4) : 0;
  const T = { wave: { ngh: .035, xoay: 0, gat: 2.5 * exp(-t * 1.3) * sin(t * 5), may: .5, cuoi: 1 }, point: { ngh: -.012, xoay: 1.3, gat: 0, may: .15, cuoi: .3 }, up: { ngh: .018, xoay: .2, gat: .3, may: .8, cuoi: .3 }, listen: { ngh: .05, xoay: -.5, gat: .8 + .8 * sin(t * 3), may: .5, cuoi: .8 }, think: { ngh: .035, xoay: -.9, gat: -.8, may: .4, cuoi: 0 }, good: { ngh: .02, xoay: 0, gat: 2 * exp(-t * .8) * sin(t * 6), may: .5, cuoi: 1.2 }, thu: { ngh: .045, xoay: .3, gat: .8, may: .7, cuoi: .4 } }[o.tay] || { ngh: 0, xoay: 0, gat: 0, may: 0, cuoi: .5 };
  // tay phải (phía bảng) rồi tay trái: góc vai, khuỷu, cổ tay; dương là đưa ra ngoài
  const Q = DANG[o.tay] || DANG.rest, dua = nhip * .06 * (am > .05), vay = o.tay === 'wave' ? .12 * sin(t * 7) * exp(-t * .5) : 0;
  // nói thì đầu động theo nhịp; miệng đổi giữa tròn, bành và há
  const am_ = kep(am, 0, 1), k = floor(i * 6.2), loai = [1, .86, 1.06, .95, 1.1][k * 7919 % 13 % 5];
  const D = {}; for (let z = max(1, Math.ceil(dt / .017)), j = 0; j < z; j++) { const d = dt / z;
    D.ha = lx(n, 'ha', am_ > .03 ? 3 + am_ * 15 : 0, d, 34); D.hep = lx(n, 'hep', am_ > .03 ? loai : 1, d, 16);
    D.may = lx(n, 'may', T.may + nhip * .6, d, 8); D.cuoi = lx(n, 'cuoi', T.cuoi * (am_ > .03 ? .4 : 1), d, 7);
    Q.forEach((x, z) => { D['q' + z] = lx(n, 'q' + z, x + (z === 0 ? dua * .5 : z === 1 ? dua : z === 2 ? vay : 0), d, 6.5); });
    D.xoay = lx(n, 'xoay', T.xoay + .55 * sin(i * .63) + .35 * sin(i * 1.1 + 1), d, 5); D.ngh = lx(n, 'ngh', T.ngh + .011 * sin(i * .8) + .012 * nhip, d, 5); D.gat = lx(n, 'gat', T.gat + .35 * sin(i * .9 + 2) + 1.1 * nhip, d, 8); }
  if (i > n.chop + .24) n.chop = i + (k % 5 === 4 ? .1 : 2.1 + (k * 37 % 23) / 9);
  const f = i - n.chop, chop = f > 0 ? (f < .08 ? f / .08 : f < .12 ? 1 : max(0, 1 - (f - .12) / .12)) : 0;
  const K = o.khung, tl = K.ti / 640, w = Math.round(K.w * q), h = Math.round(K.h * q);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } g.viewport(0, 0, w, h); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.bindTexture(g.TEXTURE_2D, n.anh); g.bindBuffer(g.ARRAY_BUFFER, n.luoi); g.vertexAttribPointer(0, 2, g.FLOAT, false, 32, 0); g.vertexAttribPointer(1, 4, g.FLOAT, false, 32, 8); g.vertexAttribPointer(2, 2, g.FLOAT, false, 32, 24);
  g.uniform4f(U('K'), TAM - K.x / tl, M.dinh - K.dinh / tl, K.w / tl, K.h / tl);
  M.m.forEach((p, z) => g.uniform2f(U('m' + z), ...p)); g.uniform2f(U('mat'), ...M.mat); g.uniform2f(U('mui'), ...M.mui); g.uniform2f(U('co'), ...M.co); g.uniform2fv(U('tr'), M.mt.flat()); g.uniform2fv(U('ph'), M.mp.flat());
  for (const [z, x] of Object.entries({ cam: M.cam, ha: max(0, D.ha), hep: D.hep, chop, may: D.may, xoay: D.xoay, nghieng: D.ngh, gat: D.gat, tho: .5 + .5 * sin(i * 1.5), cao: CAO, lac: 5 * sin(i * .45) + 2 * sin(i * .83 + 1), cuoi: D.cuoi })) g.uniform1f(U(z), x);
  g.uniform2fv(U('vai'), TAY.flatMap(t => t.vai)); g.uniform2fv(U('khu'), TAY.flatMap(t => t.khuyu)); g.uniform2fv(U('cot'), TAY.flatMap(t => t.co));
  g.uniform3f(U('goc[0]'), D.q3, D.q4, D.q5); g.uniform3f(U('goc[1]'), -D.q0, -D.q1, -D.q2); g.uniform1f(U('nach'), n.nach);
  phan.forEach(([so, dau], z) => { g.uniform1f(U('luot'), z ? 1 : 0); g.drawElements(g.TRIANGLES, so, g.UNSIGNED_SHORT, dau); });
  c.drawImage(cv, o.ox || 0, o.oy || 0, K.w, K.h);
}

// Bộ đồ nào có đoạn phim na/<id>.mp4 (cô cử động thật) thì dùng phim thay ảnh. Mỗi hình của phim: nửa trái là màu, nửa phải là độ trong.
// Phim gồm: đoạn nói 0..noi (lặp được), rồi hạ tay xuống, rồi đứng chờ từ cho đến het (lặp được). Máy không phát được phim thì vẫn có ảnh.
// dinh, giua: đỉnh đầu và giữa người trong hình; dai: một vòng nói; khep: khoảng trong vòng mà tay đang khép, để nối êm với đoạn chờ
const PHIM = { co1: { noi: 14.5, cho: 15.17, het: 33.1, dai: 3.625, khep: [2.1, 3.4], w: 520, h: 704, dinh: 42, giua: 190, cao: 662 } }, CHO = .4, MO = .18;
let F, fc;
function boPhim() {
  if (F) return F; const k = document.createElement('canvas'), g = k.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true }), p = g.createProgram(); fc = k;
  for (const [l, m] of [[g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}'], [g.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D s;void main(){float x=clamp(v.x,.004,.996)*.5;float a=clamp((texture2D(s,vec2(x+.5,v.y)).r-.04)/.92,0.,1.);gl_FragColor=vec4(texture2D(s,vec2(x,v.y)).rgb*a,a);}']]) { const h = g.createShader(l); g.shaderSource(h, m); g.compileShader(h); g.attachShader(p, h); }
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error('phim'); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b);
  return F = g;
}
const taiPhim = id => new Promise(xong => {
  const P = PHIM[id]; if (!P) return xong(); let v, het = 0; const thoi = r => { if (het) return; het = 1; clearTimeout(dong); if (!r) { v?.remove(); v?.removeAttribute('src'); } xong(r); };
  const dong = setTimeout(() => thoi(), 7000);
  try {
    boPhim(); v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; for (const a of ['muted', 'playsinline', 'aria-hidden']) v.setAttribute(a, a === 'aria-hidden' ? 'true' : ''); v.tabIndex = -1;
    v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1';
    v.onerror = () => thoi(); const xem = () => v.play().then(() => { v.currentTime = P.cho; const tam = [0, 0].map(() => { const k = document.createElement('canvas'); k.width = P.w; k.height = P.h; return k; }); thoi({ v, P, nay: tam[0], cu: tam[1], che: 'cho', im: 9, mo: 0, co: 0, doi: 1 }); }).catch(() => thoi());
    v.oncanplay = () => { v.oncanplay = null; xem(); }; document.body.append(v); v.src = `na/${id}.mp4`; v.load();
  } catch (e) { thoi(); }
});
// trả về false khi chưa có hình nào, lúc đó vẽ bằng ảnh
function vePhim(c, n, o) {
  const f = n.phim, { v, P } = f, dt = kep(o.gio - (f.gio ?? o.gio), 0, .1); f.gio = o.gio; if (v.error) { n.phim = 0; return false; }
  clearTimeout(f.nghi); f.nghi = setTimeout(() => v.pause(), 700); if (v.paused) v.play().catch(e => { if (e.name !== 'AbortError') n.phim = 0; });
  const nhayDen = t => { f.cu.getContext('2d').clearRect(0, 0, P.w, P.h); f.cu.getContext('2d').drawImage(f.nay, 0, 0); f.mo = f.co ? 1 : 0; f.doi = 1; v.currentTime = t; };
  // ngắt giọng ngắn thì vẫn nói tiếp; im lâu hơn mới đứng chờ
  f.im = o.am > .03 && !o.nhe ? 0 : f.im + dt; const noi = f.im < CHO, t = v.currentTime;
  if (!f.doi) {
    const u = t % P.dai, khep = u > P.khep[0] && u < P.khep[1];
    if (noi && f.che === 'cho') { f.che = 'noi'; nhayDen(t < P.noi + .2 ? .6 : 2.6); }
    else if (!noi && f.che === 'noi') { f.che = 'cho'; nhayDen(khep ? P.noi + .5 : P.noi + .02); }
    else if (f.che === 'noi' ? t > P.noi - .12 : t > P.het - .15 || v.ended) nhayDen(f.che === 'noi' ? .01 : P.cho);
  }
  if (f.doi && !v.seeking && v.readyState > 1) f.doi = 0;
  if (!f.doi && v.readyState > 1) { const g = boPhim(); if (fc.width !== P.w) { fc.width = P.w; fc.height = P.h; } g.viewport(0, 0, P.w, P.h); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); const x = f.nay.getContext('2d'); x.clearRect(0, 0, P.w, P.h); x.drawImage(fc, 0, 0); f.co = 1; if (f.mo > 0) f.mo = max(0, f.mo - dt / MO); }
  if (!f.co) return false;
  const K = o.khung, s = (K.h - K.dinh + 2) / P.cao, e = f.tron ??= document.createElement('canvas'), w = P.w * s, h = P.h * s, x = (o.ox || 0) + K.x - P.giua * s - 38, y = (o.oy || 0) + K.dinh - P.dinh * s;
  let m = f.nay; if (f.mo > 0) { if (e.width !== P.w) { e.width = P.w; e.height = P.h; } const g = e.getContext('2d'); g.globalCompositeOperation = 'copy'; g.globalAlpha = 1 - f.mo; g.drawImage(f.nay, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = f.mo; g.drawImage(f.cu, 0, 0); m = e; }
  c.imageSmoothingQuality = 'high'; c.drawImage(m, x, y, w, h); return true;
}

// bốn bộ đồ thay phiên theo số thứ tự bài: vest xanh, áo kem, hán phục, sườn xám
const co = i => 'co' + (i % 4 + 1);

// phòng học: tường, chân tường và bảng B = [x, y, rộng, cao]; W x H là khung vẽ, san là y của chân tường
let cu = {};
function phong(rong, W, H, san, [x, y, w, h]) {
  const khoa = [rong, W, H, san, x, y, w, h].join(); if (cu.khoa === khoa) return cu.p;
  const p = document.createElement('canvas'), q = rong / W, g = p.getContext('2d'); p.width = rong; p.height = Math.round(H * q); g.scale(q, q);
  const to = (y0, cao, a, b) => { const m = g.createLinearGradient(0, y0, 0, y0 + cao); m.addColorStop(0, a); m.addColorStop(1, b); g.fillStyle = m; };
  const tron = (...a) => { g.beginPath(); g.roundRect(...a); };
  to(0, san, '#f3ecdc', '#dfd2b8'); g.fillRect(0, 0, W, san);
  const s = g.createRadialGradient(250, 60, 20, 250, 60, 620); s.addColorStop(0, '#fffaf0cc'); s.addColorStop(1, '#fffaf000'); g.fillStyle = s; g.fillRect(0, 0, W, san);
  to(san, H - san, '#b98a5b', '#94673e'); g.fillRect(0, san, W, H - san); to(san - 8, 12, '#fff8ea', '#c9b48f'); g.fillRect(0, san - 8, W, 12);
  g.save(); g.shadowColor = '#4a2f1880'; g.shadowBlur = 26 * q; g.shadowOffsetX = 8 * q; g.shadowOffsetY = 12 * q; to(y, h, '#a8733f', '#7d4f28'); tron(x, y, w, h, 10); g.fill(); g.restore();
  g.strokeStyle = '#d6a26a'; g.lineWidth = 2; tron(x + 2, y + 2, w - 4, h - 4, 9); g.stroke();
  g.fillStyle = '#1f5b47'; g.fillRect(x + 14, y + 14, w - 28, h - 28); g.strokeStyle = '#0d2d2388'; g.lineWidth = 3; g.strokeRect(x + 14, y + 14, w - 28, h - 28);
  const k = x + w / 2 - 70, d = y + h; to(d - 6, 12, '#c08a52', '#7d4f28'); tron(k, d - 6, 150, 11, 4); g.fill(); g.fillStyle = '#fff'; tron(k + 20, d - 12, 34, 7, 3); g.fill(); g.fillStyle = '#ffd98a'; tron(k + 62, d - 12, 26, 7, 3); g.fill();
  cu = { khoa, p }; return p;
}
return { tai, ve, co, phong, DANG };
})();
