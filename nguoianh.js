'use strict';
// Nhân vật từ một tấm ảnh (hình do AI tạo): nói, chớp mắt, nhướng mày, gật và nghiêng đầu, thở; áo khoác đổi màu được.
// NA.tai(id) tải ảnh trong na/; NA.ve(c, ng, o, q) vẽ vào khung 2D, cùng cách gọi với GV3.ve.
// Mọi cử động là phép kéo ảnh trong một chương trình WebGL: với mỗi điểm trên màn hình, tính xem nó lấy màu ở đâu trên ảnh gốc.
window.NA = (() => {
const { sin, exp, floor, min, max, PI, abs } = Math, kep = (x, a, b) => max(a, min(b, x));
// toạ độ đo trên ảnh gốc 864 x 1152: m = khoé miệng trái, giữa đường môi, khoé phải; mt, mp = mắt trái, phải [khoé ngoài, đỉnh mi trên, khoé trong, đáy mi dưới]; mat = tâm mặt; cam = đáy cằm
const MAU = {
  co1: { m: [[371, 369], [411, 377.5], [457, 374]], mt: [[348, 281], [371, 270], [393, 287], [370, 288]], mp: [[440, 290], [464, 273], [494, 290.5], [465, 292]], mat: [418, 300], cam: 443, co: [425, 480], dinh: 103, day: 1152 },
  co2: { m: [[367, 370], [405, 379.5], [451, 377]], mt: [[345, 281], [367, 269.5], [388, 287.5], [370, 288]], mp: [[434, 290.5], [457, 274.5], [489, 292], [458, 293]], mat: [413, 302], cam: 445, co: [425, 480], dinh: 103, day: 1152 }
};
const RONG = 864, CAO = 1152;
const DINH = `attribute vec2 a;varying vec2 v;uniform vec4 K;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5)*K.zw+K.xy;gl_Position=vec4(a,0.,1.);}`;
const DIEM = `precision highp float;varying vec2 v;uniform sampler2D anh,ao;
uniform vec2 m0,m1,m2,mat,co;uniform vec2 tr[4],ph[4];uniform float cam,ha,hep,chop,may,xoay,nghieng,gat,tho,lac,cuoi;uniform vec4 mau;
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
  vec2 p=v;
  // thân: đong đưa và thở
  float cao=(1152.-p.y)/1152.;p.x-=lac*cao*cao;float ng=g2(p,vec2(430.,760.),vec2(300.,230.));p.y+=tho*ng*3.;p.x-=tho*ng*(p.x-430.)*.006;
  // đầu: nghiêng quanh cổ, quay nhẹ nhờ độ sâu của mặt
  float wd=1.-smoothstep(425.,600.,p.y);float A=nghieng*wd,cA=cos(A),sA=sin(A);vec2 d=p-co;p=co+vec2(cA*d.x+sA*d.y,-sA*d.x+cA*d.y);
  float sau=g2(p,mat,vec2(118.,150.)),mui=g2(p,mat+vec2(-4.,35.),vec2(34.,48.));p.x-=xoay*(3.*wd+7.*sau+4.*mui);p.y-=gat*(4.*wd+6.*sau+3.*mui);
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
  vec2 uv=s/vec2(864.,1152.);if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){gl_FragColor=vec4(0.);return;}
  vec4 c=texture2D(anh,uv);float M=texture2D(ao,uv).r*mau.a;
  float l=dot(c.rgb,vec3(.299,.587,.114))/.725;c.rgb=mix(c.rgb,clamp(mau.rgb*pow(l,1.12)+vec3(.035)*smoothstep(1.,1.3,l),0.,1.),M);
  if(trong_>.5){
    float gap=up+dn,y=p.y-(L-up),x=abs(p.x-mc.x)/((m2.x-m0.x)*.455);
    vec3 t=mix(vec3(.23,.07,.07),vec3(.12,.03,.035),smoothstep(0.,gap*.6,y));
    float r=min(8.5,gap*.52)*(1.-.3*x*x);float rg=smoothstep(r+.9,r-.9,y)*smoothstep(1.02,.7,x);vec3 rang=vec3(.83,.785,.74)*(1.-.5*x*x)*mix(.72,1.,smoothstep(0.,3.5,y));
    rang*=1.-.10*smoothstep(.42,.5,abs(fract((p.x-mc.x)/8.4)-.5));t=mix(t,rang,rg);
    float lu=smoothstep(gap*.62,gap*.95,y)*smoothstep(6.,13.,gap)*smoothstep(.85,.4,x);t=mix(t,vec3(.62,.27,.27),lu*.75);
    float bo=min(y,gap-y);c=vec4(mix(vec3(.50,.20,.19),t,smoothstep(0.,1.6,bo)),1.);
  }
  gl_FragColor=vec4(c.rgb*c.a,c.a);}`;
let G, cv, P;
function boVe() {
  if (G) return G; cv = document.createElement('canvas'); G = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!G) throw Error('không có WebGL');
  P = G.createProgram(); for (const [k, s] of [[G.VERTEX_SHADER, DINH], [G.FRAGMENT_SHADER, DIEM]]) { const h = G.createShader(k); G.shaderSource(h, s); G.compileShader(h); if (!G.getShaderParameter(h, G.COMPILE_STATUS)) throw Error(G.getShaderInfoLog(h)); G.attachShader(P, h); }
  G.linkProgram(P); G.useProgram(P); G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), G.STATIC_DRAW); G.enableVertexAttribArray(0); G.bindAttribLocation(P, 0, 'a'); G.linkProgram(P); G.useProgram(P); G.vertexAttribPointer(0, 2, G.FLOAT, false, 0, 0);
  G.uniform1i(G.getUniformLocation(P, 'anh'), 0); G.uniform1i(G.getUniformLocation(P, 'ao'), 1); return G;
}
const nho = {}, U = n => nho[n] ??= G.getUniformLocation(P, n);
function dan(i) {
  const t = G.createTexture(); G.bindTexture(G.TEXTURE_2D, t); G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, G.RGBA, G.UNSIGNED_BYTE, i);
  for (const [k, v] of [[G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE], [G.TEXTURE_MIN_FILTER, G.LINEAR], [G.TEXTURE_MAG_FILTER, G.LINEAR]]) G.texParameteri(G.TEXTURE_2D, k, v); return t;
}
const layAnh = async u => { const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };
const kho = {};
const tai = id => kho[id] ??= (async () => { boVe(); const [a, b] = await Promise.all([layAnh(`na/${id}.webp`), layAnh(`na/${id}-ao.webp`)]); return { id, M: MAU[id], anh: dan(a), ao: dan(b), lx: {}, i: 0, chop: 1.5 }; })().catch(e => { delete kho[id]; throw e; });
// lò xo tắt dần
function lx(n, k, dich, dt, w) { const s = n.lx[k] ??= { x: dich, v: 0 }, a = w * w * (dich - s.x) - 2 * w * s.v; s.v += a * dt; s.x += s.v * dt; return s.x; }
const so = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

// o: gio (giây, chạy đều), am 0..1 độ mở miệng, tay (cử chỉ đang làm, đổi thành nét mặt và dáng đầu), t, mau '#rrggbb' màu áo hoặc bỏ trống,
//    khung {x, dinh, ti, w, h}: giữa người, đỉnh đầu, số đơn vị cho một mét như GV3; ox, oy góc khung
function ve(c, n, o, q) {
  const g = boVe(), M = n.M; let dt = kep(o.gio - (n.luc ?? o.gio), 0, .1); n.luc = o.gio; const am = o.am || 0, t = o.t || 0, i = n.i += dt;
  if (o.nhay) n.lx = {};
  const nhip = am > .05 ? max(0, sin(i * 3.1) * .6 + sin(i * 1.27 + 1) * .4) : 0;
  const T = { wave: { ngh: .035, xoay: 0, gat: 2.5 * exp(-t * 1.3) * sin(t * 5), may: .5, cuoi: 1 }, point: { ngh: -.012, xoay: 1.3, gat: 0, may: .15, cuoi: .3 }, up: { ngh: .018, xoay: .2, gat: .3, may: .8, cuoi: .3 }, listen: { ngh: .05, xoay: -.5, gat: .8 + .8 * sin(t * 3), may: .5, cuoi: .8 }, think: { ngh: .035, xoay: -.9, gat: -.8, may: .4, cuoi: 0 }, good: { ngh: .02, xoay: 0, gat: 2 * exp(-t * .8) * sin(t * 6), may: .5, cuoi: 1.2 }, thu: { ngh: .045, xoay: .3, gat: .8, may: .7, cuoi: .4 } }[o.tay] || { ngh: 0, xoay: 0, gat: 0, may: 0, cuoi: .5 };
  // nói thì đầu động theo nhịp; miệng đổi giữa tròn, bành và há
  const am_ = kep(am, 0, 1), k = floor(i * 6.2), loai = [1, .86, 1.06, .95, 1.1][k * 7919 % 13 % 5];
  const D = {}; for (let z = max(1, Math.ceil(dt / .017)), j = 0; j < z; j++) { const d = dt / z;
    D.ha = lx(n, 'ha', am_ > .03 ? 3 + am_ * 15 : 0, d, 34); D.hep = lx(n, 'hep', am_ > .03 ? loai : 1, d, 16);
    D.may = lx(n, 'may', T.may + nhip * .6, d, 8); D.cuoi = lx(n, 'cuoi', T.cuoi * (am_ > .03 ? .4 : 1), d, 7);
    D.xoay = lx(n, 'xoay', T.xoay + .55 * sin(i * .63) + .35 * sin(i * 1.1 + 1), d, 5); D.ngh = lx(n, 'ngh', T.ngh + .011 * sin(i * .8) + .012 * nhip, d, 5); D.gat = lx(n, 'gat', T.gat + .35 * sin(i * .9 + 2) + 1.1 * nhip, d, 8); }
  if (i > n.chop + .24) n.chop = i + (k % 5 === 4 ? .1 : 2.1 + (k * 37 % 23) / 9);
  const f = i - n.chop, chop = f > 0 ? (f < .08 ? f / .08 : f < .12 ? 1 : max(0, 1 - (f - .12) / .12)) : 0;
  const K = o.khung, tl = K.ti / 640, w = Math.round(K.w * q), h = Math.round(K.h * q);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } g.viewport(0, 0, w, h); g.disable(g.BLEND);
  g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, n.anh); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, n.ao);
  g.uniform4f(U('K'), 428 - K.x / tl, M.dinh - K.dinh / tl, K.w / tl, K.h / tl);
  M.m.forEach((p, z) => g.uniform2f(U('m' + z), ...p)); g.uniform2f(U('mat'), ...M.mat); g.uniform2f(U('co'), ...M.co); g.uniform2fv(U('tr'), M.mt.flat()); g.uniform2fv(U('ph'), M.mp.flat());
  for (const [z, x] of Object.entries({ cam: M.cam, ha: max(0, D.ha), hep: D.hep, chop, may: D.may, xoay: D.xoay, nghieng: D.ngh, gat: D.gat, tho: .5 + .5 * sin(i * 1.5), lac: 5 * sin(i * .45) + 2 * sin(i * .83 + 1), cuoi: D.cuoi })) g.uniform1f(U(z), x);
  g.uniform4f(U('mau'), ...(o.mau ? [...so(o.mau), 1] : [0, 0, 0, 0])); g.drawArrays(g.TRIANGLES, 0, 3);
  c.drawImage(cv, o.ox || 0, o.oy || 0, K.w, K.h);
}

// hai cô thay phiên nhau theo số thứ tự bài, mỗi bài một màu áo; hết một vòng màu thì hai cô đổi màu cho nhau
const AO = ['', '#2f4f86', '#6fb39a', '#a8455a', '#e6d3ae', '#7fa9d6', '#b59ad0', '#5d6470'];
const co = i => ({ id: i % 2 ? 'co2' : 'co1', mau: AO[(i + floor(i / AO.length)) % AO.length] });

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
return { tai, ve, co, phong, MAU };
})();
