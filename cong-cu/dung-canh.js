// Dựng 20 bối cảnh 3D cho video bài học rồi chụp thành ảnh cv/<cảnh>.webp (nền) và cv/<cảnh>-t.webp (đồ vật phía trước người).
// Chạy trong trang có ba-chieu.min.js; chup-canh.mjs mở trang này bằng Chromium và lưu ảnh.
// Toạ độ: 9,6 x 5,2 trên mặt tường z = 0, y đi xuống như trong ảnh.
'use strict';
window.dungCanh = (() => {
const T = B3, D = Math.PI / 180;
const vat = (mau, nham = .7, them = {}) => new T.MeshStandardMaterial({ color: mau, roughness: nham, ...them });
let g; // nhóm đang dựng
const dat = (m, x, y, z, bong = 1) => { m.position.set(x, -y, z); m.castShadow = !!bong; m.receiveShadow = true; g.add(m); return m; };
const hop = (w, h, d, x, y, z, mau, r = .04, nham = .7) => dat(new T.Mesh(new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), vat(mau, nham)), x, y, z);
const cau = (r, x, y, z, mau, nham = .6) => dat(new T.Mesh(new T.SphereGeometry(r, 28, 20), vat(mau, nham)), x, y, z);
const tru = (r1, r2, h, x, y, z, mau, nham = .5) => dat(new T.Mesh(new T.CylinderGeometry(r1, r2, h, 32), vat(mau, nham)), x, y, z);
const vong = (r, t, x, y, z, mau, a = Math.PI * 2) => dat(new T.Mesh(new T.TorusGeometry(r, t, 12, 48, a), vat(mau, .5)), x, y, z);
const phang = (w, h, x, y, z, m) => dat(new T.Mesh(new T.PlaneGeometry(w, h), typeof m === 'string' ? vat(m, 1) : m), x, y, z, 0);
const sang = (w, h, x, y, z, mau) => phang(w, h, x, y, z, new T.MeshBasicMaterial({ color: mau }));
function ve(w, h, x, y, z, ham, sangLen) {
  const c = document.createElement('canvas'), q = 200; c.width = w * q; c.height = h * q; const k = c.getContext('2d'); k.scale(q, q); ham(k, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return phang(w, h, x, y, z, sangLen ? new T.MeshBasicMaterial({ map: t, transparent: true }) : vat('#fff', .95, { map: t, transparent: true }));
}
const chu = (k, s, x, y, co, mau, dam = 700, canh = 'center') => { k.fillStyle = mau; k.font = `${dam} ${co}px "Noto Sans SC","Noto Sans CJK SC","Be Vietnam Pro",sans-serif`; k.textAlign = canh; k.textBaseline = 'middle'; k.fillText(s, x, y); };
// ---------- mảnh dùng chung
const tuong = mau => phang(18, 9, 4.8, 2, 0, mau);
const san = (mau, y = 4.7) => { const m = phang(18, 8, 4.8, y, 3.9, mau); m.rotation.x = -Math.PI / 2; };
const len = (mau = '#fbf5ea', y = 4.6) => hop(18, .18, .1, 4.8, y, .05, mau);
const troi = (k, w, h, a = '#8fcdec', b = '#dff2fa') => { const q = k.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(1, b); k.fillStyle = q; k.fillRect(0, 0, w, h); };
const pho = (k, w, h, goc = 0, mau = ['#9fbccb', '#b4ccd8', '#8eafc1']) => { let x = -.1, i = goc; while (x < w) { const r = .32 + (i * 37 % 5) * .07, c = h * (.32 + (i * 53 % 7) * .06); k.fillStyle = mau[i % 3]; k.fillRect(x, h - c, r, c); k.fillStyle = '#e9f5fa'; for (let a = h - c + .1; a < h - .1; a += .2) for (let b = x + .07; b < x + r - .08; b += .13) k.fillRect(b, a, .06, .09); x += r + .04; i++; } };
function cuaSo(x, y, w, h, khung = '#ffffff', goc = 0) {
  ve(w, h, x, y, .02, (k, a, b) => { troi(k, a, b); k.fillStyle = '#ffffffcc'; k.beginPath(); k.ellipse(a * .3, b * .22, .32, .1, 0, 0, 7); k.ellipse(a * .42, b * .18, .22, .1, 0, 0, 7); k.fill(); pho(k, a, b, goc); }, 1);
  for (const [a, b, p, q] of [[w + .2, .12, x, y - h / 2], [w + .2, .12, x, y + h / 2], [.12, h, x - w / 2, y], [.12, h, x + w / 2, y], [.07, h, x, y]]) hop(a, b, .16, p, q, .08, khung, .02);
  hop(w + .4, .07, .3, x, y + h / 2 + .08, .16, khung, .02);
}
function cay(x, y, z, s = 1, chau = '#d8874f') {
  tru(.19 * s, .14 * s, .3 * s, x, y - .15 * s, z, chau); tru(.17 * s, .17 * s, .02, x, y - .3 * s, z, '#5a4030');
  for (let i = 0; i < 11; i++) { const a = i * 2.4, m = new T.Mesh(new T.SphereGeometry(.2 * s, 14, 10), vat(['#4f9d4a', '#66b357', '#3f8a45'][i % 3], .7)); m.scale.set(.32, 1, .12); m.rotation.set(Math.sin(a) * .6, a, Math.cos(a) * .75); dat(m, x - Math.cos(a) * .16 * s * -1, y - (.5 + (i % 4) * .07) * s, z + Math.sin(a) * .1 * s); }
}
function den(x, y, mau) { tru(.012, .012, y + 1, x, (y - 1) / 2, .9, '#4a3a30'); const m = new T.Mesh(new T.SphereGeometry(.3, 32, 16, 0, 7, 0, Math.PI / 2), vat(mau, .4, { side: 2 })); dat(m, x, y + .12, .9); cau(.1, x, y + .1, .9, '#fff2c0').material = new T.MeshBasicMaterial({ color: '#fff3c8' }); }
function quay(mat, than, y = 4.32, day = .11) { hop(12, day, 1.15, 4.8, y + day / 2, 1.75, mat, .035, .4); hop(11.8, 2, .95, 4.8, y + 1.1, 1.7, than, .03); }
function banNho(mau, than) { hop(3.5, .13, 1, 4.8, 4.42, 1.75, mau, .05, .45); hop(3, 1.2, .8, 4.8, 5.05, 1.7, than, .04); }
function tach(x, y, z, mau = '#ffffff') { tru(.2, .2, .025, x, y - .012, z, mau); tru(.11, .085, .17, x, y - .11, z, mau); tru(.095, .095, .01, x, y - .192, z, '#6b4027'); vong(.05, .015, x + .13, y - .11, z, mau); }
function ke(x, y, w, mau = '#d9c9ae') { hop(w, .07, .42, x, y, .22, mau, .02); }
function khung(x, y, w, h, vien, ham) { hop(w + .16, h + .16, .08, x, y, .04, vien, .02); ve(w, h, x, y, .09, ham); }
const sachChong = (x, y, z, ms) => ms.forEach((m, i) => { hop(.55 - i * .04, .09, .4, x + (i % 2) * .03, y - .045 - i * .092, z, m, .02).rotation.y = [.15, -.1, .25][i % 3]; });
function laptop(x, y, z, quayDi = 1) { hop(.72, .035, .46, x, y - .018, z, '#c9ced6', .015, .35); const m = hop(.72, .48, .03, x, y - .25, z + (quayDi ? .22 : -.2), '#b9c0ca', .015, .35); m.rotation.x = quayDi ? .22 : -.22; }
const den_ong = () => { for (const x of [1.2, 4.2, 7.2]) sang(1.6, .1, x, .52, .3, '#fffbe6'); };
const cayTo = (x, y, z, s) => { tru(.1 * s, .14 * s, 1 * s, x, y - .5 * s, z, '#7d5738'); for (const [a, b, r] of [[0, 1.45, .62], [-.42, 1.15, .45], [.42, 1.18, .46], [0, 1.95, .44], [-.25, 1.75, .4], [.28, 1.7, .42]]) cau(r * s, x + a * s, y - b * s, z + (r - .4) * .4, ['#5aa552', '#4b9447', '#68b35c'][(a * 10 + 10 | 0) % 3], .95); };
const troiTo = (a, b) => ve(18, 9, 4.8, 2, -3.2, (k, w, h) => troi(k, w, h * .75, a, b), 1);
const may = (x, y, s = 1) => { for (const [a, b, r] of [[0, 0, .3], [.32, .05, .24], [-.32, .06, .22], [.12, -.12, .24]]) { const m = cau(r * s, x + a * s, y + b * s, -2.6, '#ffffff', 1); m.material = new T.MeshBasicMaterial({ color: '#ffffff' }); m.scale.y = .7; m.castShadow = false; } };
const thung = (x, y, z, s = 1) => { hop(.42 * s, .36 * s, .36 * s, x, y - .18 * s, z, '#c9955c', .015, .9); hop(.08 * s, .365 * s, .365 * s, x, y - .18 * s, z, '#e6c79a', .005, .9); };

const CANH = {
  cafe() {
    tuong('#ecd9c0'); san('#a9764a'); len('#8a5f3c'); cuaSo(2.35, 2, 2.9, 2.4, '#7a5236');
    khung(7.2, 1.75, 3.1, 1.6, '#5b3d29', (k, w, h) => { k.fillStyle = '#3a2c25'; k.fillRect(0, 0, w, h); chu(k, '咖啡', .62, .42, .4, '#ffe2a0'); [['拿铁', 25], ['美式', 20], ['红茶', 18]].forEach(([a, b], i) => { chu(k, a, 1.75, .36 + i * .42, .27, '#fff4de', 600); chu(k, b, 2.6, .36 + i * .42, .27, '#ffd98a'); }); });
    ke(7.2, 3.2, 3); [5.95, 6.35, 8, 8.4].forEach((x, i) => tru(.11, .09, .2, x, 3.06, .24, ['#fff', '#d96a5b', '#f0c45c', '#5f9e8f'][i])); tru(.16, .16, .36, 7.2, 2.98, .24, '#8a5f3c');
    den(4.3, .62, '#f0b03f'); den(5.15, .36, '#d9483b'); cay(.35, 4.6, .6, 1.5); cay(9.35, 4.6, .6, 1.4);
    return () => { banNho('#b07a4b', '#8a5a35'); tach(4, 4.42, 1.8); tach(5.6, 4.42, 1.8); tru(.07, .09, .26, 4.8, 4.29, 1.7, '#fff'); cau(.1, 4.8, 4.1, 1.7, '#e2665b'); cau(.08, 4.88, 4.13, 1.75, '#f3a0a0'); };
  },
  nhahang() {
    tuong('#f2dcb5'); phang(18, 2.4, 4.8, 4.2, .01, '#c4813f'); hop(18, .1, .12, 4.8, 3, .06, '#a62419'); hop(18, .75, .5, 4.8, .1, .2, '#a62419'); for (let i = 0; i < 16; i++) hop(.3, .22, .06, .3 + i * .62, .56, .4, '#e8a93c', .08);
    khung(4.8, 1.8, 2.9, 1.65, '#e0a13a', (k, w, h) => { k.fillStyle = '#8e1c12'; k.fillRect(0, 0, w, h); [['牛肉面', 25], ['饺 子', 18], ['炒 饭', 20]].forEach(([a, b], i) => { chu(k, a, 1.02, .38 + i * .45, .32, '#ffe9bd'); chu(k, b, 2.3, .38 + i * .45, .32, '#ffd37a'); }); });
    for (const x of [1, 8.6]) { tru(.01, .01, 1, x, .4, .7, '#e0a13a'); const l = cau(.42, x, 1.3, .7, '#d62f22', .5); l.scale.y = 1.12; for (const s of [-1, 1]) tru(.2, .2, .1, x, 1.3 + s * .46, .7, '#e8b04a'); for (let i = -2; i <= 2; i++) vong(.42 * Math.cos(i * .45), .012, x, 1.3 + .47 * Math.sin(i * .45), .7, '#b5241a').rotation.x = Math.PI / 2; tru(.02, .05, .4, x, 1.98, .7, '#e8b04a'); }
    ke(1.9, 2.75, 1.7, '#8a4a22'); [1.4, 1.8, 2.3].forEach((x, i) => tru(.13, .1, .24, x, 2.6, .24, ['#c94f43', '#f5efe2', '#3d6f8f'][i])); ke(7.7, 2.75, 1.7, '#8a4a22'); [7.3, 7.75, 8.2].forEach((x, i) => tru(.15, .09, .17, x, 2.64, .24, ['#fff', '#e8b04a', '#fff'][i]));
    return () => { quay('#b56a35', '#7f3d1c'); tru(.24, .15, .17, 6.9, 4.235, 1.85, '#fff'); tru(.21, .21, .02, 6.9, 4.15, 1.85, '#d98a3a'); for (const a of [-.06, .06]) { const m = tru(.011, .011, .6, 7.02 + a, 4.02, 1.85, '#8a4a22'); m.rotation.z = -.9; } cau(.2, 4.8, 4.14, 1.8, '#c8321f', .35); tru(.02, .05, .2, 5.04, 4.14, 1.8, '#c8321f').rotation.z = -.9; vong(.13, .02, 4.8, 3.99, 1.8, '#7a1c10', Math.PI); tru(.1, .08, .2, 2.4, 4.22, 1.85, '#5c3a22'); for (const a of [-.03, .03]) tru(.012, .012, .45, 2.4 + a, 4, 1.85, '#d8a86a').rotation.z = a * 5; };
  },
  trasua() {
    tuong('#e2f1e4'); phang(18, 2.4, 4.8, 4.2, .01, '#bcdcc3'); for (let i = 0; i < 14; i++) { const m = hop(.72, .75, .9, .1 + i * .72, .35, .5, i % 2 ? '#ffffff' : '#5f9e74', .12); m.rotation.x = -.35; }
    khung(4.8, 1.95, 3.3, 1.6, '#c9a36b', (k, w, h) => { k.fillStyle = '#2f5a44'; k.fillRect(0, 0, w, h); [['奶茶', 15], ['绿茶', 12], ['果茶', 18]].forEach(([a, b], i) => { chu(k, a, .95, .36 + i * .44, .33, '#fff6e0'); chu(k, b, 2.1, .36 + i * .44, .33, '#ffe08a'); }); });
    for (const s of [1.5, 8.1]) { ke(s, 2.55, 2.3, '#c9a36b'); }
    [['#e8503c', .5], ['#f6a623', .95], ['#f3d13c', 1.4], ['#e8503c', 7.3], ['#7cb342', 7.75], ['#f6a623', 8.25], ['#f3d13c', 8.7]].forEach(([m, x]) => { cau(.17, x, 2.36, .25, m, .45); tru(.012, .012, .08, x, 2.17, .25, '#5a7a3a'); });
    [1.95, 2.35].forEach((x, i) => { tru(.15, .13, .36, x, 2.34, .25, i ? '#e8c9a0' : '#cfe6d4', .25); tru(.155, .155, .04, x, 2.15, .25, '#5f9e74'); }); cay(9.1, 4.4, .5, 1.2);
    return () => { quay('#fbfaf5', '#5f9e74'); const ly = (x, m) => { tru(.17, .125, .48, x, 4.08, 1.85, m, .25); for (let i = 0; i < 9; i++) cau(.035, x + Math.sin(i * 2) * .1, 4.25 - (i % 3) * .05, 1.97, '#3a2417', .3); tru(.178, .178, .04, x, 3.83, 1.85, '#fff'); tru(.022, .022, .5, x + .03, 3.7, 1.85, '#e2574c').rotation.z = -.12; }; ly(4.55, '#d9a877'); ly(5.05, '#f0c3b5'); hop(.36, .5, .05, 7.9, 4.08, 1.85, '#2a2f38', .03).rotation.x = -.2; };
  },
  cho() {
    ve(18, 9, 4.8, 2, -3.2, (k, w, h) => { troi(k, w, h, '#1d2150', '#5a4a86'); k.translate(0, 3.5); pho(k, w, 2.6, 4, ['#353a6e', '#40467c', '#2d3162']); }, 1);
    hop(9.4, 2.7, .1, 4.8, 3, -.3, '#f7e2ba'); for (let i = 0; i < 13; i++) { const m = hop(.76, .8, .9, .2 + i * .76, 1.35, .2, ['#e0483a', '#fdf6e8', '#f2b23c', '#fdf6e8', '#4a90c4', '#fdf6e8'][i % 6], .08); m.rotation.x = -.42; }
    const c = new T.CatmullRomCurve3([-.5, 1.6, 3.6, 5.6, 7.6, 10].map((x, i) => new T.Vector3(x, -(i % 2 ? .75 : .3), .7))); g.add(new T.Mesh(new T.TubeGeometry(c, 60, .012, 6), vat('#22253c')));
    for (let i = 1; i < 14; i++) { const p = c.getPoint(i / 14); cau(.075, p.x, -p.y + .1, .7, '#fff').material = new T.MeshBasicMaterial({ color: '#ffe9a6' }); }
    hop(9.2, .05, .05, 4.8, 2.1, 0, '#8a623c'); const ao = (x, m) => { hop(.5, .62, .08, x, 2.62, .05, m, .08); for (const s of [-1, 1]) hop(.24, .24, .08, x + s * .32, 2.44, .05, m, .06).rotation.z = s * -.6; vong(.09, .012, x, 2.2, .05, '#7a7f88'); };
    ao(.75, '#5fb84a'); ao(1.75, '#e8776a'); ao(4.4, '#f2b23c'); ao(5.3, '#4a90c4'); ao(8.2, '#c8568f'); ao(9.1, '#3fa796');
    return () => { quay('#c98d4d', '#94602e'); [['#5fb84a', 4.1], ['#e2574c', 4.75], ['#4a90c4', 5.4]].forEach(([m, x]) => { for (let i = 0; i < 3; i++) hop(.52, .075, .4, x, 4.28 - i * .08, 1.85, i % 2 ? '#fdf6e8' : m, .03); }); tru(.13, .13, .03, 8.6, 4.3, 1.9, '#f0c23c', .3); tru(.13, .13, .03, 8.68, 4.27, 1.85, '#e0ae2a', .3); };
  },
  sieuthi() {
    tuong('#eef4f3'); hop(18, .56, .3, 4.8, .2, .15, '#2f8f7c'); ve(3, .5, 4.8, .22, .32, k => chu(k, '超 市', 1.5, .25, .38, '#fff'));
    for (let r = 0; r < 3; r++) { const y = 1.55 + r * .88; ke(4.8, y, 9.4, '#9fb8b6'); for (let i = 0; i < 17; i++) { const x = .35 + i * .555, m = ['#e2574c', '#f2b23c', '#7cb342', '#4a90c4', '#c98d4d', '#9b6bb3', '#f3d13c'][(i * 3 + r * 2) % 7]; if (r === 1) { cau(.14, x, y - .17, .22, m, .45); cau(.13, x + .2, y - .16, .3, m, .45); } else if ((i + r) % 3 === 0) hop(.32, .44, .22, x, y - .26, .22, m, .03); else if ((i + r) % 3 === 1) { tru(.13, .13, .4, x, y - .24, .22, m, .35); tru(.08, .08, .08, x, y - .48, .22, '#fff'); } else { hop(.36, .3, .26, x, y - .19, .22, '#fbf3e2', .03); hop(.37, .1, .27, x, y - .19, .22, m, .02); } } }
    return () => { quay('#eef1f0', '#2f8f7c'); hop(.8, .1, .5, 7.4, 4.27, 1.85, '#3a444c', .03); const m = hop(.72, .46, .05, 7.4, 3.98, 1.9, '#2a3238', .03); m.rotation.x = .25; tru(.14, .12, .4, 4.2, 4.12, 1.85, '#f7fbff', .25); hop(.5, .28, .26, 4.85, 4.18, 1.85, '#d9a05b', .1); hop(.42, .5, .22, 8.6, 4.07, 1.85, '#4a90c4', .03); vong(.1, .016, 8.6, 3.8, 1.85, '#4a90c4', Math.PI); };
  },
  taxi() {
    ve(18, 9, 4.8, 2, -3.2, (k, w, h) => { troi(k, w, h, '#8fcfee', '#e2f4fb'); k.translate(0, 2.6); pho(k, w, 2.4, 2); }, 1); { const m = phang(18, 3, 4.8, 3.5, -2, '#7d848c'); m.rotation.x = -1.2; }
    cayTo(4.8, 3.2, -1.8, 1); hop(18, .8, .8, 4.8, -.12, .2, '#262b33', .1); for (const [x, r] of [[-.2, .18], [9.8, -.18]]) hop(.55, 6, .5, x, 2, .2, '#262b33', .1).rotation.z = r; hop(1.3, .34, .14, 4.8, .55, .7, '#1b1f26', .1); hop(1.12, .22, .02, 4.8, .55, .78, '#9fc4d6', .04, .2);
    hop(18, 2.6, .9, 4.8, 4.8, -.2, '#343b45', .15);
    for (const x of [2.72, 6.88]) { hop(2.3, 3, .55, x, 4.1, .4, '#4a525e', .3); hop(1.15, .95, .42, x, 2.1, .4, '#4a525e', .2); }
    return x => { hop(18, 1.5, .8, 4.8, 5.45, 2.3, '#20252d', .12); const m = vong(1, .075, 3.17, 4.75, 2.75, '#15181d'); m.rotation.x = -.35; hop(1.7, .16, .07, 3.17, 4.75, 2.75, '#20252d', .05); cau(.2, 3.17, 4.75, 2.79, '#f2b23c', .4).scale.z = .4; };
  },
  pho() {
    troiTo('#7cc4ea', '#e6f5fb'); may(2.2, .55); may(6.9, .5, 1.2); ve(18, 3, 4.8, 2.3, -3, (k, w, h) => pho(k, w, h, 3), 1); phang(22, 1.5, 4.8, 4.45, -2.9, '#a9c48f');
    { const m = phang(22, 9, 4.8, 4.35, 1, '#cfd2cf'); m.rotation.x = -Math.PI / 2; } { const m = phang(22, 2.4, 4.8, 4.33, 2.6, '#6f7780'); m.rotation.x = -Math.PI / 2; } for (let i = 0; i < 8; i++) { const m = phang(.8, .09, i * 1.5, 4.32, 2.5, '#fbf7e8'); m.rotation.x = -Math.PI / 2; }
    hop(3, 2.7, 1.2, 1.2, 3.1, -1.4, '#d98a5e', .03); hop(3.2, .5, 1.3, 1.2, 1.75, -1.35, '#b95532', .04); ve(2, .5, 1.2, 1.76, -.68, k => chu(k, '商场', 1, .25, .36, '#fff')); for (const x of [.35, 2.05]) hop(.7, .7, .1, x, 2.75, -.8, '#bfe3f0', .03, .2); hop(.8, 1, .1, 1.2, 3.9, -.8, '#6a4128', .03);
    hop(2.8, 2.9, 1.2, 8.5, 3, -1.4, '#efe3c8', .03); for (const x of [7.7, 8.5, 9.3]) for (const y of [2.1, 3]) hop(.48, .55, .1, x, y, -.8, '#a9d6e8', .03, .2); cayTo(3.7, 4.4, -.6, .85); cayTo(6.5, 4.4, -.6, .85);
    tru(.05, .05, 3.4, 4.85, 2.8, .2, '#5d6670'); hop(1.7, .62, .08, 4.85, 1.35, .28, '#1565a8', .06); ve(1.6, .56, 4.85, 1.35, .33, k => chu(k, '地铁 →', .8, .28, .32, '#fff'));
    return null;
  },
  khachsan() {
    tuong('#5a382a'); for (let i = 0; i < 20; i++) hop(.06, 4, .06, .1 + i * .5, 1.4, .03, '#6b4433', .01); phang(18, 2.4, 4.8, 4.25, .06, '#d9c39c'); hop(18, .1, .14, 4.8, 3.05, .08, '#e0b25c');
    ve(4, .7, 4.8, .68, .1, k => chu(k, '★ 大酒店 ★', 2, .35, .46, '#f4cf7c')); for (const [x, a, n] of [[1.5, 2, '北京'], [4.8, 1, '越南'], [8.1, -3, '伦敦']]) { const y = 1.75; tru(.45, .45, .08, x, y, .1, '#e0b25c').rotation.x = Math.PI / 2; ve(.8, .8, x, y, .15, k => { k.fillStyle = '#fffdf6'; k.beginPath(); k.arc(.4, .4, .38, 0, 7); k.fill(); k.strokeStyle = '#2a2a2a'; k.lineCap = 'round'; k.lineWidth = .04; k.beginPath(); k.moveTo(.4, .4); k.lineTo(.4 + .16 * Math.sin(a), .4 - .16 * Math.cos(a)); k.stroke(); k.lineWidth = .025; k.beginPath(); k.moveTo(.4, .4); k.lineTo(.4, .12); k.stroke(); }); ve(1, .3, x, 2.42, .1, k => chu(k, n, .5, .15, .21, '#f4dfb0', 600)); }
    cay(.35, 4.5, .6, 1.7, '#e6e0d4'); cay(9.3, 4.5, .6, 1.7, '#e6e0d4');
    return () => { quay('#f6efe2', '#6f4431'); { const m = new T.Mesh(new T.SphereGeometry(.17, 28, 12, 0, 7, 0, Math.PI / 2), vat('#e6b23a', .25)); dat(m, 4.7, 4.28, 1.9); tru(.19, .19, .04, 4.7, 4.3, 1.9, '#3a2a22'); cau(.03, 4.7, 4.09, 1.9, '#e6b23a', .3); } laptop(7.4, 4.32, 1.8); tru(.12, .09, .3, 8.7, 4.17, 1.8, '#dfeaf0', .2); [['#e8708a', 0], ['#f3a6c0', .14], ['#fbe08a', -.13]].forEach(([m, x]) => { cau(.12, 8.7 + x, 3.88 - Math.abs(x) * .3 + .05, 1.8, m); }); };
  },
  vanphong() {
    tuong('#e8edf2'); phang(18, 2, 4.8, 4.2, .01, '#cfd8e0'); cuaSo(2.45, 2, 3.7, 2.5, '#ffffff', 1);
    khung(7.25, 1.8, 3.2, 1.75, '#c3ccd4', (k, w, h) => { k.fillStyle = '#fff'; k.fillRect(0, 0, w, h); k.fillStyle = '#0e4c80'; k.fillRect(0, 0, w, .36); chu(k, '工作计划', w / 2, .19, .22, '#fff'); [['#8fc3d8', 2.1], ['#f2b23c', 1.4], ['#5f9e74', 2.5], ['#e2574c', 1]].forEach(([m, r], i) => { k.fillStyle = m; k.beginPath(); k.roundRect(.25, .55 + i * .28, r, .12, .06); k.fill(); }); });
    ke(7.3, 3.35, 2.4, '#c9a36b'); [6.4, 6.55, 6.72, 6.9].forEach((x, i) => hop(.13, .5 - (i % 2) * .08, .3, x, 3.07 + (i % 2) * .04, .24, ['#e2574c', '#3d7ea6', '#f0b429', '#5f9e74'][i], .015)); cay(8, 3.31, .24, .75); 
    return () => { quay('#c08a57', '#8f6237'); laptop(4.8, 4.32, 1.8); sachChong(3.6, 4.32, 1.8, ['#3d7ea6', '#c94f6d', '#7cb342']); tach(6.1, 4.32, 1.85); cay(5.6, 4.32, 1.5, .55, '#e6e0d4'); };
  },
  nhathuoc() {
    tuong('#eaf5f0'); hop(18, .58, .3, 4.8, .2, .15, '#2a9d6b'); ve(3, .5, 4.8, .22, .32, k => { chu(k, '药 店', 1.6, .25, .38, '#fff'); k.fillStyle = '#fff'; k.fillRect(.68, .06, .13, .38); k.fillRect(.555, .185, .38, .13); });
    for (let r = 0; r < 3; r++) { const y = 1.55 + r * .88; ke(4.8, y, 9.4, '#b9d6cb'); for (let i = 0; i < 21; i++) { const x = .3 + i * .45, m = ['#8fc3d8', '#f3a99c', '#a9d49a', '#ffffff', '#f5dc8c', '#c9b8e0'][(i * 5 + r) % 6]; if ((i + r) % 4 === 3) { tru(.11, .11, .32, x, y - .2, .22, m, .3); tru(.09, .09, .09, x, y - .4, .22, '#fff'); } else { const h = .34 + (i * 7 % 3) * .07; hop(.32, h, .22, x, y - .035 - h / 2, .22, '#fdfefe', .015); hop(.325, .12, .225, x, y - .035 - h * .6, .22, m, .01); } } }
    return () => { quay('#fbfdfc', '#2a9d6b'); hop(.42, .3, .3, 4.3, 4.17, 1.85, '#fff', .02); hop(.43, .1, .31, 4.3, 4.17, 1.85, '#e2574c', .01); { const m = new T.Mesh(new T.SphereGeometry(.1, 20, 14), vat('#e2574c', .3)); m.scale.x = 1.8; m.rotation.z = .4; dat(m, 4.95, 4.24, 1.95); } tru(.13, .13, .36, 5.6, 4.14, 1.8, '#bfe3f0', .2); tru(.05, .05, .1, 5.6, 3.92, 1.8, '#fff'); hop(.2, .05, .06, 5.53, 3.86, 1.8, '#fff', .02); };
  },
  dienthoai() {
    phang(9, 9, .3, 2, 0, '#cfe0ee'); phang(9, 9, 9.3, 2, 0, '#f6dccf'); { const m = hop(.14, 9, .2, 4.8, 2.4, .1, '#ffffff', .02); m.rotation.z = -.07; }
    phang(9, 2, .3, 4.9, .012, '#a9bfd2'); phang(9, 2, 9.3, 4.9, .012, '#e2b7a2'); cuaSo(1.3, 1.6, 1.8, 1.7, '#fff', 2); cuaSo(8.7, 1.6, 1.5, 1.7, '#fff', 5);
    ke(3.9, 2.9, 1.1, '#8fa9bf'); [3.65, 3.8, 3.97].forEach((x, i) => hop(.13, .46, .3, x, 2.64, .24, ['#7cb342', '#c94f6d', '#3d7ea6'][i], .015)); khung(5.55, 1.25, .8, .8, '#d08a3f', (k, w, h) => { troi(k, w, h); k.fillStyle = '#6fb55f'; k.beginPath(); k.moveTo(0, h); k.lineTo(.3, .4); k.lineTo(.55, .65); k.lineTo(.68, .5); k.lineTo(w, h); k.fill(); k.fillStyle = '#ffd86b'; k.beginPath(); k.arc(.6, .2, .1, 0, 7); k.fill(); }); cay(5.3, 4.8, .6, 1.6); cay(.3, 4.8, .6, 1.4, '#f5f2ea');
    return null;
  },
  cua() {
    tuong('#dfe6d6'); san('#b79a78'); khung(1.8, 1.3, 1.5, 1.1, '#ffffff', (k, w, h) => { k.fillStyle = '#e2574c'; k.fillRect(0, 0, w, h); k.fillStyle = '#ffd86b'; k.beginPath(); k.arc(.75, .5, .28, 0, 7); k.fill(); k.fillStyle = '#2f8f7c'; k.beginPath(); k.moveTo(0, h); k.lineTo(.5, .5); k.lineTo(.8, .8); k.lineTo(1.05, .55); k.lineTo(w, h); k.fill(); }); ke(3.6, 2.5, 1, '#8a623c'); vong(.07, .02, 3.6, 2.6, .4, '#e6b23a');
    hop(.35, 5.4, .3, 4.75, 2.2, .15, '#7b5338'); hop(5, .35, .3, 7.2, .0, .15, '#7b5338'); hop(4.8, 5.4, .06, 7.35, 2.5, .02, '#b9c4cc', .01); for (let i = 0; i < 9; i++) hop(4.6, .03, .05, 7.35, .6 + i * .48, .06, '#a3b0ba', .005); ve(1.2, .5, 8.7, 1.2, .1, k => chu(k, '305', .6, .25, .4, '#7b5338')); hop(.2, .3, .1, 5.3, 2, .1, '#f5f2ea', .03); cay(.35, 4.7, .6, 1.6);
    return null;
  },
  ga() {
    tuong('#e3e9ee'); hop(18, .72, .3, 4.8, .2, .15, '#153a5e'); ve(5, .5, 5.2, .3, .32, k => chu(k, 'G102  上海  09:30  3站台', 2.5, .25, .32, '#ffd37a'), 1);
    ve(8.8, 2, 4.8, 2.1, .02, (k, w, h) => { troi(k, w, h); pho(k, w, h - .4, 6); k.fillStyle = '#8b959e'; k.fillRect(0, h - .42, w, .42); }, 1); for (const [a, b, x, y] of [[9.1, .16, 4.8, 1.08], [9.1, .16, 4.8, 3.12], [.16, 2.1, .32, 2.1], [.16, 2.1, 9.28, 2.1], [.1, 2.1, 4.8, 2.1]]) hop(a, b, .2, x, y, .2, '#aab6c0', .03);
    for (const x of [2.6, 7.4]) { const m = hop(2.8, .55, .1, x, 2.55, .08, '#f7fafc', .2, .3); hop(2.75, .1, .11, x, 2.72, .08, '#2b7fc4', .03); for (let i = -4; i < 4; i++) hop(.2, .16, .11, x + i * .3 + .1, 2.46, .085, '#4b5b6b', .03, .2); }
    return () => { quay('#f3f6f8', '#274f86'); hop(.5, .02, .26, 4.7, 4.31, 1.95, '#f0a53c', .01).rotation.y = .2; hop(.5, .02, .26, 5.05, 4.3, 1.9, '#f7c56b', .01).rotation.y = -.3; hop(.75, .5, .06, 8.3, 4.02, 1.8, '#2a3238', .03).rotation.x = .2; hop(.2, .14, .16, 8.3, 4.26, 1.8, '#2a3238', .02); };
  },
  congvien() {
    troiTo('#74c3ee', '#e9f7ea'); may(2.4, .7, 1.1); may(5.6, 1, .9); { const m = cau(.45, 8.1, .8, -2.7, '#fff'); m.material = new T.MeshBasicMaterial({ color: '#ffd95e' }); m.castShadow = false; }
    for (const [x, r, c, m] of [[1, 3.4, 5.4, '#a5d38f'], [8.8, 3.9, 6, '#98ca82'], [4.6, 4.4, 6.9, '#b6dc9f']]) { const k = cau(r, x, c, -2.4, m, 1); k.scale.z = .3; k.castShadow = false; } { const m = phang(22, 10, 4.8, 4.5, 1.6, '#8cc474'); m.rotation.x = -Math.PI / 2; } { const m = phang(2.4, 10, 4.8, 4.48, 1.6, '#e8d3a4'); m.rotation.x = -Math.PI / 2; }
    cayTo(.7, 4.3, -.6, 1.35); cayTo(8.95, 4.4, -.6, 1.3); tru(.5, .25, .22, 4.8, 3.45, -.8, '#d3d6d6'); tru(.1, .14, .8, 4.8, 3.9, -.8, '#c3c7c7'); tru(.07, .07, .4, 4.8, 3.2, -.8, '#d3d6d6'); for (let i = 0; i < 8; i++) cau(.06, 4.8 + Math.cos(i * .8) * .28, 3.08 + Math.sin(i * 1.3) * .1, -.7, '#bfe6f5', .1);
    for (let i = 0; i < 18; i++) cau(.05, (i * 2.37) % 9.6, 4.75 + (i % 3) * .12, 1 + i % 3, ['#fff', '#f7a6b8', '#ffd86b'][i % 3]); hop(1.5, .08, .4, 2.9, 3.85, -.4, '#b07a4b'); hop(1.5, .3, .06, 2.9, 3.5, -.55, '#b07a4b'); for (const x of [2.3, 3.5]) hop(.07, .5, .3, x, 4.1, -.4, '#4a525e');
    return null;
  },
  hop() {
    tuong('#e6eaee'); phang(18, 2, 4.8, 4.2, .01, '#c4ccd4'); cuaSo(2.9, 1.65, 5, 2.3, '#ffffff', 2);
    khung(7.7, 1.5, 2.6, 1.6, '#232f3a', (k, w, h) => { k.fillStyle = '#f7fafc'; k.fillRect(0, 0, w, h); [[.55, '#0e4c80'], [.8, '#0e4c80'], [1.25, '#c8321f'], [1.05, '#0e4c80']].forEach(([a, m], i) => { k.fillStyle = m; k.fillRect(.4 + i * .5, h - .16 - a, .32, a); }); k.strokeStyle = '#f0b429'; k.lineWidth = .05; k.beginPath(); k.moveTo(.4, .9); k.lineTo(1.1, .65); k.lineTo(1.6, .3); k.lineTo(2.2, .35); k.stroke(); }); cay(9.2, 4.5, .5, 1.6, '#e6e0d4');
    return () => { quay('#96623a', '#6a4226'); hop(.5, .015, .66, 4.6, 4.31, 1.9, '#ffffff', .005).rotation.y = .15; hop(.5, .015, .66, 4.75, 4.3, 1.86, '#eef3f7', .005).rotation.y = -.12; const b = tru(.018, .018, .5, 3.9, 4.29, 2, '#0e4c80'); b.rotation.z = Math.PI / 2; b.rotation.y = .5; tach(5.7, 4.32, 1.85); laptop(8.2, 4.32, 1.8); };
  },
  nhamay() {
    tuong('#dbe1e6'); hop(18, .6, .4, 4.8, .1, .2, '#8794a0'); den_ong(); for (const x of [1.6, 4.8, 8]) hop(.18, 5, .16, x, 2.6, .06, '#b3c0ca', .02); san('#98a3ab', 4.35); for (let i = 0; i < 22; i++) { const m = hop(.3, .16, .04, i * .46, 4.02, .1, i % 2 ? '#f2c21c' : '#4a525a', .005); }
    hop(2.4, 2.1, .9, 1.5, 2.8, .4, '#2b7fc4', .1); hop(1.3, .9, .06, 1.35, 2.55, .87, '#bfe3f0', .05, .15); hop(.4, 1.2, .06, 2.4, 2.7, .87, '#1c4f7a', .03); for (let i = 0; i < 4; i++) cau(.05, 2.4, 2.3 + i * .22, .92, ['#e2574c', '#7cb342', '#f2b23c', '#fff'][i]); ve(1, .4, 1.35, 3.45, .87, k => chu(k, 'CNC', .5, .2, .3, '#fff'));
    const br = (x, y, r, m) => { const q = tru(r, r, .14, x, y, .3, m, .35); q.rotation.x = Math.PI / 2; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; hop(.14, .14, .14, x + Math.cos(a) * r, y + Math.sin(a) * r, .3, m, .02, .35).rotation.z = -a; } const z = tru(r * .4, r * .4, .16, x, y, .31, '#6b7682', .3); z.rotation.x = Math.PI / 2; }; br(4.5, 1.65, .42, '#a9b4bf'); br(5.15, 2.3, .27, '#c3ccd4');
    hop(2.9, .14, .6, 8.3, 2.75, .5, '#5d6975', .04); for (let i = 0; i < 8; i++) { const r = tru(.09, .09, .62, 7 + i * .37, 2.68, .5, '#c3ccd4', .3); r.rotation.x = Math.PI / 2; } for (const x of [7.2, 9.4]) hop(.12, 1.5, .12, x, 3.5, .5, '#5d6975', .02); thung(7.7, 2.6, .5); thung(8.8, 2.6, .5, 1.15);
    return () => { quay('#7f8c97', '#5a6670'); { const q = tru(.17, .17, .1, 4.5, 4.26, 1.9, '#b9c4cc', .3); } tru(.09, .09, .12, 4.5, 4.25, 1.9, '#6b7682', .3); { const m = hop(.62, .06, .1, 5.15, 4.29, 1.95, '#a9b4bf', .02, .3); m.rotation.y = .5; } hop(.5, .3, .32, 8.4, 4.17, 1.8, '#d9402f', .04); vong(.1, .02, 8.4, 4, 1.8, '#8a1f14', Math.PI); };
  },
  congtruong() {
    tuong('#dfe5ea'); hop(18, .6, .4, 4.8, .1, .2, '#8794a0'); den_ong(); san('#ab9c88', 4.2); for (let i = 0; i < 22; i++) hop(.3, .16, .04, i * .46, 3.88, .1, i % 2 ? '#f2c21c' : '#4a525a', .005);
    tru(.03, .03, 1.7, 4.8, .7, .8, '#333c46'); for (const s of [-1, 1]) { const m = tru(.025, .025, 1.45, 4.8 + s * .6, 1.8, .8, '#333c46'); m.rotation.z = s * .98; } hop(2.7, 1.6, 1, 4.8, 2.9, .7, '#1f6fb5', .1); hop(1.1, .75, .05, 4.35, 2.75, 1.21, '#bfe3f0', .04, .15); { const m = tru(.27, .27, .1, 5.6, 2.7, 1.2, '#20303e'); m.rotation.x = Math.PI / 2; }
    for (const [w, h, x, y] of [[.2, 2.3, .85, 2.85], [1.4, .16, 1.15, 1.75]]) hop(w, h, .2, x, y, .3, '#f2a81c', .03); for (let i = 0; i < 6; i++) hop(.26, .05, .22, .85, 2.05 + i * .33, .3, '#c9841a', .01).rotation.z = i % 2 ? .6 : -.6; tru(.015, .015, .5, 1.6, 2.05, .3, '#333c46'); hop(.6, .16, .2, 1.6, 2.4, .3, '#d9402f', .03); hop(1.2, .16, .5, .85, 4.02, .3, '#d9402f', .04); hop(.8, .5, .4, 8.75, 3.95, .7, '#d9402f', .06); vong(.14, .03, 8.75, 3.68, .7, '#8a1f14', Math.PI); thung(9.4, 4.15, .3, 1.3);
    return null;
  },
  tructuyen() {
    phang(18, 9, 4.8, 2, -.4, '#1b2530'); hop(4.55, 4.4, .08, 2.45, 2.35, -.3, '#cfe0ee', .06, 1); hop(4.55, 4.4, .08, 7.15, 2.35, -.3, '#eadfcd', .06, 1); cuaSo(1.25, 1.5, 1.4, 1.4, '#fff', 1); ke(4, 2, .9, '#8fa9bf'); [3.8, 3.95, 4.1].forEach((x, i) => hop(.13, .44, .28, x, 1.75, .24, ['#7cb342', '#c94f6d', '#3d7ea6'][i], .015)); khung(8.5, 1.1, 1.3, .9, '#ffffff', (k, w, h) => { k.fillStyle = '#f6f2fa'; k.fillRect(0, 0, w, h); k.strokeStyle = '#2b7fc4'; k.lineWidth = .06; k.beginPath(); k.moveTo(.2, .7); k.lineTo(.5, .45); k.lineTo(.75, .55); k.lineTo(1.1, .2); k.stroke(); }); cay(5.35, 3.9, .3, 1.3);
    return () => { hop(18, 2, .1, 4.8, 5.62, .9, '#1b2530', .01); hop(.16, 6, .1, 4.8, 2, .9, '#1b2530', .01); for (const [x, m] of [[4.1, '#46525f'], [4.8, '#d9402f'], [5.5, '#46525f']]) { const q = tru(.2, .2, .06, x, 4.86, .98, m); q.rotation.x = Math.PI / 2; } };
  },
  phongkhach() {
    tuong('#f3e4cb'); san('#c39a66', 4.5); len('#fffaf0', 4.4); cuaSo(1.8, 1.7, 2.4, 2, '#ffffff', 3); for (const x of [.35, 3.25]) for (let i = 0; i < 4; i++) tru(.12, .15, 2.9, x + (i - 1.5) * .15, 1.95, .35, i % 2 ? '#e8857a' : '#dd7469', .9); tru(.03, .03, 3.6, 1.8, .5, .35, '#8a623c').rotation.z = Math.PI / 2; den(4.55, .5, '#f0b03f');
    hop(3.4, 1.1, .5, 4.8, 3.4, .5, '#5f9a78', .22, .9); hop(3.2, .45, .9, 4.8, 3.95, .9, '#6fab88', .18, .9); for (const s of [-1, 1]) hop(.42, .9, 1, 4.8 + s * 1.75, 3.75, .8, '#558c6c', .18, .9); hop(.62, .5, .2, 4.1, 3.4, .85, '#f0c45c', .12, .9).rotation.z = .2; hop(.62, .5, .2, 5.5, 3.4, .85, '#e8857a', .12, .9).rotation.z = -.2;
    ke(7.9, 2, 2.1, '#a9764a'); cau(.17, 7.2, 1.78, .24, '#c98d4d', .95); cau(.12, 7.2, 1.55, .24, '#c98d4d', .95); for (const s of [-1, 1]) cau(.045, 7.2 + s * .09, 1.44, .24, '#a9703a', .95); cay(7.9, 1.97, .24, .6); { const q = tru(.2, .2, .1, 8.6, 1.74, .24, '#d9402f', .4); q.rotation.x = Math.PI / 2; const w = tru(.16, .16, .11, 8.6, 1.74, .245, '#fff', .4); w.rotation.x = Math.PI / 2; } hop(1.6, .5, .6, 8.4, 4.15, .5, '#8a5a35', .04); hop(1.4, .95, .1, 8.4, 3.35, .5, '#20262d', .04, .3); hop(1.28, .82, .02, 8.4, 3.35, .56, '#8fcdec', .02, .15); cay(9.4, 4.5, .9, 1.4);
    return () => { banNho('#b07a4b', '#8a5a35'); cau(.17, 4.3, 4.27, 1.8, '#c8321f', .35); tru(.02, .045, .17, 4.5, 4.27, 1.8, '#c8321f').rotation.z = -.9; tru(.26, .16, .12, 5.3, 4.36, 1.8, '#fff'); [['#7a4a9e', 0, 0], ['#7a4a9e', .1, .02], ['#e8503c', -.12, .01], ['#f6a623', .02, -.1]].forEach(([m, x, y]) => cau(.1, 5.3 + x, 4.25 + y, 1.82, m, .4)); };
  },
  lophoc() {
    tuong('#eaf0e4'); phang(18, 2, 4.8, 4.3, .01, '#cbdcc4'); san('#c39a66', 4.6); for (const x of [.95, 8.65]) cuaSo(x, 1.6, .95, 1.8, '#ffffff', x | 0);
    khung(4.8, 1.6, 5.3, 2.1, '#8a5f3c', (k, w, h) => { const q = k.createRadialGradient(w * .4, h * .4, .2, w / 2, h / 2, 3); q.addColorStop(0, '#2a6b57'); q.addColorStop(1, '#174a3c'); k.fillStyle = q; k.fillRect(0, 0, w, h); chu(k, '爱', w / 2, .72, .8, '#ffe9b0'); chu(k, '学汉语', w / 2, 1.6, .38, '#e2f2ea', 500); });
    return () => { quay('#c9975e', '#99693a'); sachChong(6.3, 4.32, 1.8, ['#3d7ea6', '#c94f6d', '#7cb342']); { const m = hop(.5, .03, .4, 4.35, 4.3, 1.85, '#fff', .01); m.rotation.y = .1; const n = hop(.5, .03, .4, 4.85, 4.3, 1.85, '#f7fafc', .01); n.rotation.y = -.1; } const b = tru(.022, .022, .5, 5.5, 4.29, 1.95, '#f0a53c'); b.rotation.z = Math.PI / 2; b.rotation.y = .6; tru(.1, .14, .08, 1.1, 4.28, 1.8, '#8a623c'); cau(.24, 1.1, 3.98, 1.8, '#3d9fd0', .4); cau(.17, 1.02, 3.95, 1.89, '#5fb84a', .6); };
  }
};
const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
return (ten, phan, w = 1920, h = 1040) => {
  const canh = new T.Scene(), sau = new T.Group(), truoc = new T.Group(); canh.add(sau, truoc);
  g = sau; const f = CANH[ten](); g = truoc; f && f();
  const dem = ten === 'cho'; canh.add(new T.HemisphereLight(dem ? 0xffe9d0 : 0xfff8ec, dem ? 0x6a5a86 : 0xc9ab86, dem ? 1.5 : 1.8));
  const n = new T.DirectionalLight(dem ? 0xffdfae : 0xfff0d8, dem ? 1.9 : 2.3); n.position.set(-.5, 4.4, 8.5); n.target.position.set(4.8, -3, 0); n.castShadow = true; n.shadow.mapSize.set(4096, 4096); Object.assign(n.shadow.camera, { left: -10, right: 10, top: 8, bottom: -8, near: .5, far: 30 }); n.shadow.radius = 6; n.shadow.normalBias = .02; canh.add(n, n.target);
  const an = (nh, k) => nh.traverse(o => { if (o.material) { o.material.colorWrite = k; o.material.depthWrite = k; } });
  if (phan === 'truoc') { if (!f) return ''; sau.visible = false; } else an(truoc, false);
  const may = new T.PerspectiveCamera(24, w / h, 1, 40); may.position.set(4.8, -2.6, 2.6 / Math.tan(12 * D)); may.lookAt(4.8, -2.6, 0);
  R.setSize(w, h, false); R.render(canh, may); return R.domElement.toDataURL('image/png');
};
})();
dungCanh.ten = 'cafe nhahang trasua cho sieuthi taxi pho khachsan vanphong nhathuoc dienthoai cua ga congvien hop nhamay congtruong tructuyen phongkhach lophoc'.split(' ');
