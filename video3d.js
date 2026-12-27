'use strict';
// Nhân vật và bối cảnh 3D cho video bài học. Tệp mp4 vẫn cho tiếng nói, chữ và thẻ hình; phần hình người
// được vẽ mới bằng một lớp canvas đặt trên video, khớp theo giờ của video. Máy không chạy được 3D thì xem hình cũ trong mp4.
// cv/<id>.json do cong-cu/khop.py ghi ra: b bối cảnh, n hai vai (trái, phải), dt đang gọi điện thoại,
//   S các đoạn [từ, đến, kiểu khung, ai, dải chữ (2 = lượt người học), thẻ hiện sau mấy khung, (kiểu 0) từ, đến, ai nói…], đơn vị là khung 1/12 giây;
//   M độ mở miệng từng khung 0-9; C [từ, đến, câu thoại thứ mấy, ai] theo giây.
const V3 = (() => {
const F = 12, W = 960, H = 720, { sin, min, max, floor } = Math;
// kiểu khung: 0 hai người, 1 cận cảnh khi nói chuyện, 2 cận cảnh khi giảng, 3 cận cảnh nhìn thẳng, 4 và 5 luyện nói (bảng chữ cao hơn)
const CAO = [520, 520, 520, 520, 330, 262];
const THE = [() => [420, 44, 120], t => [t ? 672 : 80, 86, 208], t => [t ? 672 : 80, 86, 208], () => [760, 44, 148], t => [t ? 555 : 155, 40, 249], t => [t ? 580 : 180, 32, 198]];
const mot = {};
const lay = (u, f) => mot[u] || (mot[u] = f(u).catch(e => { delete mot[u]; throw e; }));
const json = u => lay(u, async u => { const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); return r.json(); });
const anh = u => lay(u, u => new Promise((duoc, hong) => { const i = new Image(); i.onload = () => duoc(i); i.onerror = () => hong(Error(u)); i.src = u; }));

// Cử chỉ theo nội dung câu
const LUAT = [[/欢迎|请进|请坐/, 'moi'], [/^(你好|您好|大家好|早上好|晚上好|早|喂)|再见|拜拜|明天见|慢走/, 'wave'], [/谢谢|对不起|不好意思|抱歉|麻烦/, 'minh'], [/没问题|太好了|加油|真棒|恭喜/, 'good'],
  [/？/, 'hoi'], [/^(好|对|行|是的|可以|当然|嗯|没事|没关系)/, 'gat'], [/^(我|我们)/, 'minh2'], [/这|那|请|里|边|给/, 'moi']];
const cuChi = (z, dt) => { const l = LUAT.find(l => l[0].test(z)), g = l ? l[1] : 'talk'; return dt && (g === 'wave' || g === 'moi') ? 'talk' : g === 'minh2' ? (z.length > 6 ? 'talk' : 'minh') : g; };
// Tách một lượt thoại thành từng câu, chia giờ theo số chữ
function cauThoai(d, k) {
  const o = [];
  for (const [a, b, i, ai] of k.C || []) {
    const c = d.lines[i][1].match(/[^。！？]+[。！？]?/g), n = c.reduce((s, x) => s + x.length + 1, 0); let t = a;
    for (const x of c) { const e = t + (b - a) * (x.length + 1) / n, g = cuChi(x, k.dt), q = o.at(-1); if (q && q.i === i && q.b >= t - .01 && (q.g === g || e - t < .7)) q.b = e; else o.push({ a: t, b: e, g, ai, i }); t = e; }
  }
  return o;
}

// Bài phát âm: hai cô thay phiên nhau, mỗi video một màu áo
const AO = ['', '#2f4f86', '#6fb39a', '#a8455a', '#e6d3ae', '#7fa9d6', '#b59ad0', '#5d6470'];
const coGiao = id => { const i = +id.slice(1) - 1; return { id: i % 2 ? 'co2' : 'co1', mau: AO[i % AO.length] }; };

async function tai(d) {
  const k = await json(`cv/${d.id}.json`), lop = /^b\d/.test(d.id) && d.steps;
  const [nen, mo, truoc, ...ng] = await Promise.all([...(lop ? [0, 0, 0] : [anh(`cv/${k.b}.webp`), anh(`cv/${k.b}-m.webp`), k.t ? anh(`cv/${k.b}-t.webp`) : 0]), ...(lop ? [NA.tai(coGiao(d.id).id)] : k.n.map(v => GV3.tai(v)))]);
  return { d, k, lop, nen, mo, truoc, ng, cau: lop ? [] : cauThoai(d, k), doan: -1, tu: [{}, {}] };
}
const tron = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
// khoét lỗ để thấy thẻ hình của video, thêm viền trắng và bóng
function khoet(c, [x, y, w], p) {
  if (p <= 0) return; const s = p < 1 ? p * (1.7 - .7 * p) : 1, m = w * s, a = x + (w - m) / 2, b = y + (w - m) / 2, r = m * .16;
  c.save(); c.shadowColor = '#1b120a66'; c.shadowBlur = 22; c.shadowOffsetY = 7; c.fillStyle = '#fff'; tron(c, a - 3, b - 3, m + 6, m + 6, r + 3); c.fill(); c.restore();
  c.save(); c.globalCompositeOperation = 'destination-out'; tron(c, a + 2, b + 2, m - 4, m - 4, r); c.fill(); c.restore();
}
// miệng ở giờ t, nối mượt giữa các khung
function mieng(M, t) { const f = t * F - .5, i = floor(f), g = f - i; return ((+M[i] || 0) * (1 - g) + (+M[i + 1] || 0) * g) / 9; }

// Vẽ một hình ở giờ t của video vào canvas; gio là đồng hồ chạy đều (giây). Trả về false khi đoạn này để nguyên hình của video.
function ve(cv, S, t, gio, nheMay) {
  const c = cv.getContext('2d'), q = cv.width / W; c.setTransform(q, 0, 0, q, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
  return S.lop ? veLop(c, S, t, gio, nheMay, q) : veThoai(c, S, t, gio, nheMay, q);
}
// giữ cử chỉ của một người ít nhất .9 giây để tay không giật
function giu(S, i, g, gio, nhay) {
  const u = S.tu[i]; if (nhay || !u.g || g !== u.g && gio - u.luc > .9 || gio < u.luc) { if (nhay || g !== u.g) { u.g = g; u.luc = gio; } }
  return { tay: u.g, t: gio - u.luc };
}
function nguoi(c, S, i, o, q) { GV3.ve(c, S.ng[i], { noi: o.am > .02, khongBong: 1, ...o }, q); }

function veThoai(c, S, t, gio, nheMay, q) {
  const { k, d } = S, f = floor(t * F + .02), n = k.S.findIndex(s => f >= s[0] && f < s[1]); if (n < 0) { S.doan = -1; return false; }
  const s = k.S[n], [a, , kh, ai, do_, the] = s, h = CAO[kh], nhay = S.doan !== n || Math.abs(t - S.truocDo) > .6, dt = k.dt; S.doan = n; S.truocDo = t;
  const trong = x => x && t >= x[0] && t < x[1], cau = S.cau.find(x => t >= x.a - .1 && t < x.b), am = mieng(k.M, t), sau = t - a / F;
  c.save(); c.beginPath(); c.rect(0, 0, W, h); c.clip();
  // nền
  if (kh === 0) c.drawImage(S.nen, 0, 0, W, 520);
  else {
    const z = k.b === 'dienthoai' ? 2 : 1.35, x0 = [272, 680][ai], x1 = kh >= 4 ? [302, 656][ai] : kh === 3 ? 480 : [360, 600][ai], w = W / z, g = h / z, i = S.mo, r = i.width / W, l0 = k.b === 'dienthoai' ? ai * 480 : 0, l1 = k.b === 'dienthoai' ? l0 + 480 - w : W - w;
    c.imageSmoothingQuality = 'high'; c.drawImage(i, max(l0, min(l1, x0 - x1 / z)) * r, (kh >= 4 ? 40 : 10) * r, w * r, g * r, 0, 0, W, h);
  }
  const trai = ai === 0; if (the >= 0) khoet(c, THE[kh](trai), (sau - the / F + .04) / .16);
  const lai = i => S.k.lai && i === 0;
  const chon = (i, noi, cau) => lai(i) ? 'lai' : trong(d.ok) ? 'good' : trong(d.huh) ? 'think' : !noi ? 'cho' : cau ? cau.g : ['talk', 'hoi', 'talk', dt ? 'gat' : 'moi'][floor(sau / 3.4) % 4];
  if (kh === 0) {
    let noi = -1; for (let j = 6; j < s.length; j += 3) if (f >= s[j] - 1 && f <= s[j + 1] + 3) noi = s[j + 2]; if (cau) noi = cau.ai;
    for (const i of [1, 0]) {
      const m = noi === i, cc = cau && cau.ai === i ? cau : 0;
      nguoi(c, S, i, { ...giu(S, i, chon(i, m, cc), gio, nhay), am: m ? am : 0, lat: i, huong: dt || k.lai ? 4 : 15, nhin: dt ? 3 : lai(i) ? (sin(t * .7) > .3 ? 22 : 2) : m ? 24 + 5 * sin(t * .8) : 28, dt, ox: i ? 408 : 0, oy: 0, khung: { x: 272, dinh: 116, ti: 430, w: 552 - (i ? 8 : 0), h: 520 }, nhay, nheMay, gio }, q);
    }
    if (S.truoc) c.drawImage(S.truoc, 0, 0, W, 520);
  } else {
    const nghe = do_ === 2, noi = am > .02 || cau, giang = kh >= 2, K = kh === 4 ? { x: 290, dinh: 34, ti: 500, w: 580, h } : kh === 5 ? { x: 270, dinh: 26, ti: 420, w: 540, h } : { x: 370, dinh: 72, ti: 620, w: 740, h };
    const x = kh >= 4 ? [302, 656][ai] : kh === 3 ? 480 : [360, 600][ai]; S.noiLuc = noi ? gio : nhay ? -9 : S.noiLuc;
    nguoi(c, S, ai, { ...giu(S, ai, nghe ? (lai(ai) ? 'lai' : floor(sau / 3.2) % 2 && !dt ? 'listen' : 'cho') : chon(ai, noi || gio - S.noiLuc < 1.2, cau), gio, nhay), am: nghe ? 0 : am, lat: ai, huong: nghe || giang ? 3 : 9, nhin: nghe || giang ? 2 : 11, dt, ox: x - K.x, oy: 0, khung: K, nhay, nheMay, gio }, q);
  }
  c.restore(); return true;
}

// Bốn bài phát âm: cô đứng cạnh bảng, chữ trên bảng vẫn là của video
function veLop(c, S, t, gio, nheMay, q) {
  const { d, k } = S, nhay = S.doan !== 0 || Math.abs(t - S.truocDo) > .6; S.doan = 0; S.truocDo = t;
  c.save(); c.beginPath(); c.rect(0, 0, W, 520); c.clip();
  if (!S.phong || S.phong.width !== c.canvas.width) {
    const p = S.phong = document.createElement('canvas'); p.width = c.canvas.width; p.height = Math.round(520 * q); const g = p.getContext('2d'); g.scale(q, q);
    const to = (x, y, w, h, a, b, ngang) => { const m = ngang ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h); m.addColorStop(0, a); m.addColorStop(1, b); g.fillStyle = m; };
    to(0, 0, W, 440, '#f3ecdc', '#dfd2b8'); g.fillRect(0, 0, W, 440);
    const s = g.createRadialGradient(250, 60, 20, 250, 60, 620); s.addColorStop(0, '#fffaf0cc'); s.addColorStop(1, '#fffaf000'); g.fillStyle = s; g.fillRect(0, 0, W, 440);
    to(0, 440, W, 80, '#b98a5b', '#94673e'); g.fillRect(0, 440, W, 80); to(0, 432, W, 12, '#fff8ea', '#c9b48f'); g.fillRect(0, 432, W, 12);
    g.save(); g.shadowColor = '#4a2f1880'; g.shadowBlur = 26; g.shadowOffsetX = 8; g.shadowOffsetY = 12; to(330, 40, 600, 380, '#a8733f', '#7d4f28'); tron(g, 330, 40, 600, 380, 10); g.fill(); g.restore();
    g.strokeStyle = '#d6a26a'; g.lineWidth = 2; tron(g, 332, 42, 596, 376, 9); g.stroke();
    g.fillStyle = '#1f5b47'; g.fillRect(344, 54, 572, 352); g.strokeStyle = '#0d2d2388'; g.lineWidth = 3; g.strokeRect(344, 54, 572, 352);
    to(560, 416, 150, 12, '#c08a52', '#7d4f28'); tron(g, 560, 414, 150, 11, 4); g.fill(); g.fillStyle = '#fff'; tron(g, 580, 408, 34, 7, 3); g.fill(); g.fillStyle = '#ffd98a'; tron(g, 622, 408, 26, 7, 3); g.fill();
  }
  c.drawImage(S.phong, 0, 0, W, 520);
  c.save(); c.globalCompositeOperation = 'destination-out'; const nhan = t < 5.5; c.fillRect(376, nhan ? 100 : 57, 536, 300 - (nhan ? 43 : 0)); c.fillRect(424, 340, 488, 63); c.restore();
  if (nhan) { c.fillStyle = '#ffe9a8'; c.font = '700 32px "Be Vietnam Pro",system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(d.vi, 634, 89); }
  const am = mieng(k.M, t), tn = d.turns.some(x => t >= x[0] && t < x[1]), tu = d.steps.some(s => s.w.some(w => t >= w[3][0] - .5 && t < w[3][1] + .4)), b = d.steps.find(s => t >= s.t0 && t < s.t1);
  if (am > .02) S.noiLuc = gio; const noi = gio - (S.noiLuc ?? -9) < .8 && !nhay || am > .02;
  const g = t < 2.4 ? 'wave' : t > d.end - 4 ? 'thu' : tn ? 'listen' : tu ? 'point' : !noi ? 'rest' : ['talk', 'point', 'up', 'talk', 'point'][floor((b ? t - b.t0 : t) / 3.4) % 5];
  NA.ve(c, S.ng[0], { ...giu(S, 0, g, gio, nhay), am: tn ? 0 : am, mau: coGiao(d.id).mau, khung: { x: 176, dinh: 52, ti: 286, w: 520, h: 520 }, nhay, gio }, q);
  c.restore(); return true;
}

// Gắn vào khung xem: con = hàm cho biết màn hình này còn mở, daChay = đã bấm phát (trước đó để ảnh bìa)
function gan(v, S, con, daChay) {
  const cv = document.createElement('canvas'); cv.className = 'v3'; cv.setAttribute('aria-hidden', 'true'); v.after(cv);
  let truoc = 0, tb = 30, dem = 0, nhe = 0, hong = 0, cuT = -1;
  const mot = now => {
    if (hong || document.hidden) return; const qz = v.parentNode.querySelector('.ov.qz');
    if (!daChay() || qz) { if (cv.width) cv.width = 0; return; }
    const q = min(nhe ? 1 : 2, devicePixelRatio || 1), w = min(nhe ? 640 : 1440, Math.round(v.clientWidth * q)), h = Math.round(w * .75); if (!w) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const t0 = performance.now(); cuT = v.currentTime;
    try { ve(cv, S, cuT, now / 1000, nhe); } catch (e) { console.warn('Dừng vẽ 3D trên video', e); hong = 1; cv.remove(); return; }
    // máy yếu: giảm độ nét và bỏ bóng đổ
    if (now - truoc < 400) { tb = tb * .95 + max(now - truoc, performance.now() - t0) * .05; if (++dem > 60 && tb > 60 && !v.paused) nhe = 1; } truoc = now;
  };
  const khung = now => { if (!con() || !cv.isConnected) return; requestAnimationFrame(khung); if (now - truoc >= (v.paused ? 80 : 30)) mot(now); };
  requestAnimationFrame(khung);
  // đổi cảnh đúng lúc hình của video đổi
  if (v.requestVideoFrameCallback) { const kh = now => { if (!con() || hong) return; v.requestVideoFrameCallback(kh); if (S.lop) return; const f = floor(v.currentTime * F + .02), n = S.k.S.findIndex(s => f >= s[0] && f < s[1]); if (n !== S.doan) mot(performance.now()); }; v.requestVideoFrameCallback(kh); }
}
return { tai, ve, gan, coGiao };
})();
window.V3 = V3;
