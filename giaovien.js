// Cô giáo và thầy giáo của bài giảng ngữ pháp, vẽ bằng Canvas 2D: mặt, tóc, trang phục có chuyển màu và cử động được.
// Gốc tọa độ ở giữa khuôn mặt. Tham số o: x, y, s, t (giây), mouth 0..1, blink, gaze, brow, nod, arm, k (độ hoàn thành cử chỉ).
window.GV2 = (() => {
const DA = '#fde0cd', DA2 = '#f3b99c', DA3 = '#d98f72';
const NGUOI = {
  co: { nu: 1, vai: 76, toc: ['#5a382c', '#2c1a17', '#8f5f49'], ao: ['#f7b9bd', '#e58792', '#fff3ee'], vaiMau: '#f4b1b7', moi: '#d9505a' },
  thay: { nu: 0, vai: 86, toc: ['#40332f', '#1e1716', '#6e5a50'], ao: ['#35597f', '#20395a', '#fff'], vaiMau: '#33567b', moi: '#c9705f' }
};
const TAU = Math.PI * 2;
const to = (c, mau, f) => { c.beginPath(); f(); c.fillStyle = mau; c.fill(); };
const ke = (c, mau, day, f) => { c.beginPath(); f(); c.strokeStyle = mau; c.lineWidth = day; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
const bau = (c, x, y, rx, ry, mau, q = 0) => to(c, mau, () => c.ellipse(x, y, rx, ry, q, 0, TAU));
const doc = (c, y0, y1, ...m) => { const g = c.createLinearGradient(0, y0, 0, y1); m.forEach((k, i) => g.addColorStop(i / (m.length - 1), k)); return g; };
const tron = (c, x, y, r, a, b) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

// ---------- tóc sau lưng
function tocSau(c, P, t) {
  if (!P.nu) return;
  const l = Math.sin(t * 1.3) * 2.5;
  to(c, doc(c, -80, 260, P.toc[0], P.toc[1], P.toc[0]), () => {
    c.moveTo(0, -84); c.bezierCurveTo(-52, -86, -70, -44, -66, 6); c.bezierCurveTo(-64, 60, -88, 96, -80, 150);
    c.bezierCurveTo(-74, 172, -60, 176, -40, 170);
    c.lineTo(40, 170); c.bezierCurveTo(60, 176, 76, 172 + l, 80, 150);
    c.bezierCurveTo(88, 96, 64, 60, 66, 6); c.bezierCurveTo(70, -44, 52, -86, 0, -84);
  });
}
// ---------- cổ và thân
function than(c, P) {
  const v = P.vai;
  to(c, doc(c, 50, 118, DA3, DA2, DA), () => { const w = P.nu ? 15 : 21; c.moveTo(-w, 40); c.bezierCurveTo(-w, 80, -w - 2, 92, -w - 12, 112); c.lineTo(w + 12, 112); c.bezierCurveTo(w + 2, 92, w, 80, w, 40); });
  const khung = () => {
    if (P.nu) { c.moveTo(-17, 90); c.bezierCurveTo(-34, 104, -58, 104, -v, 122); c.bezierCurveTo(-90, 134, -74, 190, -66, 214); c.bezierCurveTo(-58, 250, -54, 276, -56, 300); c.bezierCurveTo(-60, 340, -74, 380, -76, 440); c.lineTo(76, 440); c.bezierCurveTo(74, 380, 60, 340, 56, 300); c.bezierCurveTo(54, 276, 58, 250, 66, 214); c.bezierCurveTo(74, 190, 90, 134, v, 122); c.bezierCurveTo(58, 104, 34, 104, 17, 90); }
    else { c.moveTo(-24, 92); c.bezierCurveTo(-44, 106, -76, 106, -v, 124); c.bezierCurveTo(-100, 140, -84, 210, -74, 270); c.bezierCurveTo(-72, 320, -78, 380, -80, 440); c.lineTo(80, 440); c.bezierCurveTo(78, 380, 72, 320, 74, 270); c.bezierCurveTo(84, 210, 100, 140, v, 124); c.bezierCurveTo(76, 106, 44, 106, 24, 92); }
  };
  to(c, doc(c, 100, 440, P.ao[0], P.ao[1]), khung);
  c.save(); c.beginPath(); khung(); c.clip();
  // mảng sáng bên trái, mảng tối bên phải
  const g = c.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(70,10,40,.1)');
  c.fillStyle = g; c.fillRect(-120, 80, 240, 370);
  if (P.nu) {
    ke(c, 'rgba(150,50,70,.28)', 2, () => { c.moveTo(-52, 292); c.quadraticCurveTo(-20, 306, 4, 300); c.moveTo(54, 284); c.quadraticCurveTo(34, 302, 16, 304); });
    // hoa thêu chạy chéo thân áo
    for (const [x, y, r, q] of [[-38, 158, 11, 0], [-20, 182, 14, .5], [-44, 198, 9, 1], [4, 214, 10, .2], [40, 372, 15, .4], [16, 398, 11, .9], [58, 402, 10, .1], [-30, 408, 9, .6]]) hoa(c, x, y, r, q);
    ke(c, 'rgba(255,250,245,.75)', 1.8, () => { c.moveTo(-50, 146); c.bezierCurveTo(-30, 168, -34, 196, 12, 224); c.moveTo(68, 352); c.bezierCurveTo(44, 366, 34, 394, -8, 414); });
  } else {
    to(c, '#fff', () => { c.moveTo(-24, 90); c.lineTo(0, 232); c.lineTo(24, 90); });
    to(c, 'rgba(60,90,130,.16)', () => { c.moveTo(4, 110); c.lineTo(24, 92); c.lineTo(0, 232); });
    to(c, doc(c, 108, 226, '#c94a4a', '#93272f'), () => { c.moveTo(-8, 106); c.lineTo(8, 106); c.lineTo(5, 120); c.lineTo(11, 200); c.lineTo(0, 222); c.lineTo(-11, 200); c.lineTo(-5, 120); });
    for (const s of [-1, 1]) {
      to(c, s < 0 ? '#416a94' : '#294a70', () => { c.moveTo(s * 25, 92); c.lineTo(s * 48, 106); c.lineTo(s * 44, 148); c.lineTo(s * 56, 158); c.lineTo(s * 2, 240); c.lineTo(s * 22, 130); });
    }
    ke(c, 'rgba(10,25,45,.45)', 2, () => { c.moveTo(0, 240); c.lineTo(0, 440); }); bau(c, 9, 272, 4.5, 4.5, '#162a44'); bau(c, 9, 322, 4.5, 4.5, '#162a44');
    ke(c, 'rgba(255,255,255,.7)', 2.5, () => { c.moveTo(38, 196); c.lineTo(62, 192); });
  }
  c.restore();
  if (P.nu) { // cổ áo dài và hàng khuy
    to(c, doc(c, 76, 106, '#fbd0d1', P.ao[1]), () => { c.moveTo(-19, 74); c.quadraticCurveTo(0, 90, 19, 74); c.lineTo(24, 100); c.quadraticCurveTo(0, 118, -24, 100); });
    ke(c, P.ao[2], 2.2, () => { c.moveTo(-19, 74); c.quadraticCurveTo(0, 90, 19, 74); });
    ke(c, 'rgba(150,50,70,.35)', 1.8, () => { c.moveTo(3, 110); c.bezierCurveTo(20, 122, 40, 136, 64, 176); });
    for (const [x, y] of [[4, 100], [22, 121], [42, 142], [57, 164]]) bau(c, x, y, 3.2, 3.2, '#fff6ef');
  } else for (const s of [-1, 1]) to(c, s < 0 ? '#fff' : '#e9eff5', () => { c.moveTo(s * 25, 80); c.lineTo(0, 108); c.lineTo(s * 20, 126); c.lineTo(s * 36, 96); });
}
function hoa(c, x, y, r, q) {
  c.save(); c.translate(x, y); c.rotate(q);
  for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); bau(c, 0, -r * .58, r * .34, r * .5, 'rgba(255,248,243,.9)'); }
  bau(c, 0, 0, r * .22, r * .22, '#f3c566'); c.restore();
}
// ---------- tay
function ban(c, x, y, a, kieu, d) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(d, 1);
  const ngon = (x0, y0, x1, y1, w) => { ke(c, DA2, w + 1.6, () => { c.moveTo(x0, y0); c.lineTo(x1, y1); }); ke(c, DA, w, () => { c.moveTo(x0, y0); c.lineTo(x1, y1); }); };
  if (kieu === 'xoe') { ngon(8, 2, 20, -10, 7); for (const [a0, l] of [[-9, 27], [-3, 33], [3, 32], [8.5, 26]]) ngon(a0, -6, a0 * 1.45, -l, 6.2); to(c, DA, () => c.roundRect(-12.5, -12, 25, 26, 10)); }
  else if (kieu === 'chi') { ngon(-4, -6, -5, -36, 6.6); to(c, DA, () => c.roundRect(-11, -11, 23, 25, 10)); for (const i of [0, 1, 2]) ke(c, DA2, 1.6, () => { c.moveTo(1 + i * 4.4, -9 + i); c.lineTo(1 + i * 4.4, 0 + i); }); ngon(-8, 4, 3, 2, 6); }
  else if (kieu === 'cai') { ngon(-4, -6, -6, -30, 8); to(c, DA, () => c.roundRect(-12, -11, 26, 26, 10)); for (const i of [0, 1, 2]) ke(c, DA2, 1.6, () => { c.moveTo(2, -4 + i * 6); c.lineTo(12, -4 + i * 6); }); }
  else { to(c, DA, () => c.roundRect(-11, -12, 22, 28, 10)); for (const i of [-1, 0, 1]) ke(c, DA2, 1.4, () => { c.moveTo(i * 5, -11); c.lineTo(i * 5, -2); }); }
  c.restore();
}
function tay(c, P, b, den, kieu, goc, gap) {
  const sx = b * (P.vai - 11), sy = 138, [U, F] = gap ? [62, 112] : [104, 98]; const dx = den[0] - sx, dy = den[1] - sy, D = Math.max(Math.abs(U - F) + 2, Math.min(U + F - 2, Math.hypot(dx, dy))); // luôn đủ để hai đoạn tay thành tam giác
  const t = Math.atan2(dy, dx), a = Math.acos((U * U + D * D - F * F) / (2 * U * D)) * b, ex = sx + Math.cos(t + a) * U, ey = sy + Math.sin(t + a) * U, hx = sx + Math.cos(t) * D, hy = sy + Math.sin(t) * D;
  const w = P.nu ? [17, 13.5, 12] : [22, 18, 15], cx = ex + (hx - ex) * .84, cy = ey + (hy - ey) * .84;
  const g2 = Math.atan2(hy - ey, hx - ex);
  ke(c, DA2, P.nu ? 14 : 18, () => { c.moveTo(cx, cy); c.lineTo(hx, hy); });
  ban(c, hx, hy, goc ?? g2 + Math.PI / 2, kieu, b);
  const mau = c.createLinearGradient(sx, sy, ex, ey); mau.addColorStop(0, P.vaiMau); mau.addColorStop(1, P.ao[1]);
  // ống tay: hai đoạn thuôn dần nối ở khuỷu
  const doan = (x0, y0, r0, x1, y1, r1, m) => { const q = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, u = Math.cos(q), n = Math.sin(q); to(c, m, () => { c.moveTo(x0 + u * r0, y0 + n * r0); c.lineTo(x1 + u * r1, y1 + n * r1); c.lineTo(x1 - u * r1, y1 - n * r1); c.lineTo(x0 - u * r0, y0 - n * r0); }); };
  bau(c, sx, sy, w[0], w[0], P.vaiMau); doan(sx, sy, w[0], ex, ey, w[1], mau); bau(c, ex, ey, w[1], w[1], P.ao[1]);
  const m2 = c.createLinearGradient(ex, ey, cx, cy); m2.addColorStop(0, P.ao[1]); m2.addColorStop(1, P.ao[0]); doan(ex, ey, w[1], cx, cy, w[2], m2);
  const q = g2 + Math.PI / 2; ke(c, P.ao[2], P.nu ? 4 : 6, () => { c.moveTo(cx + Math.cos(q) * w[2], cy + Math.sin(q) * w[2]); c.lineTo(cx - Math.cos(q) * w[2], cy - Math.sin(q) * w[2]); });
}
// ---------- mặt
function mat(c, P, o, x, b) {
  const y = 10, nu = P.nu, m = 1 - (o.blink || 0), W = nu ? 13.4 : 12, H = (nu ? 13 : 9.8) * m, gx = (o.gaze || 0) * 3.4;
  const mi = nu ? '#2b1714' : '#2a1d1a';
  if (nu) { c.save(); c.globalAlpha = .28; bau(c, x + b, y - 7, 15, 8, tron(c, x, y - 6, 15, '#d9686c', 'rgba(217,104,108,0)')); c.restore(); }
  if (m < .25) { ke(c, mi, 3, () => { c.moveTo(x - W, y + 2); c.quadraticCurveTo(x, y + 8, x + W, y + 2); if (nu) { c.moveTo(x + b * W, y + 2); c.lineTo(x + b * (W + 5), y); } }); }
  else {
    const hinh = () => { c.moveTo(x - b * W, y + 3); c.bezierCurveTo(x - b * W * .7, y - H * 1.02, x + b * W * .45, y - H * 1.2, x + b * W, y - 1); c.bezierCurveTo(x + b * W * .72, y + H * .84, x - b * W * .5, y + H * .92, x - b * W, y + 3); };
    to(c, '#fff', hinh); c.save(); c.beginPath(); hinh(); c.clip();
    const R = nu ? 9.9 : 8.2, ix = x + gx + b * .5, iy = y - .6;
    bau(c, ix, iy, R, R * 1.12, doc(c, iy - R, iy + R, '#2a1410', '#6b3a22', '#b9743f')); bau(c, ix, iy, R * .45, R * .52, '#160a08');
    c.save(); c.globalAlpha = .5; ke(c, '#f2b872', 1.6, () => c.arc(ix, iy, R * .72, .45, Math.PI - .45)); c.restore();
    c.fillStyle = 'rgba(70,35,40,.2)'; c.fillRect(x - 20, y - H * 1.3, 40, H * .62);
    bau(c, ix - 3.2, iy - 4, 3.3, 3.8, '#fff'); bau(c, ix + 3.8, iy + 4, 1.7, 1.9, 'rgba(255,255,255,.9)'); c.restore();
    to(c, mi, () => { c.moveTo(x - b * W - b, y + 4); c.bezierCurveTo(x - b * W * .7, y - H * 1.14, x + b * W * .45, y - H * 1.34, x + b * (W + (nu ? 5 : 1)), y - (nu ? 5 : 1)); c.bezierCurveTo(x + b * W * .5, y - H * (nu ? .94 : 1), x - b * W * .6, y - H * .86, x - b * W - b, y + 4); });
    if (nu) for (const [a, l] of [[.5, 5], [.78, 6]]) ke(c, mi, 1.7, () => { const px = x + b * W * a, py = y - H * (1.12 - a * .55); c.moveTo(px, py); c.quadraticCurveTo(px + b * l * .6, py - l * .3, px + b * l, py - l); });
    ke(c, 'rgba(150,80,65,.5)', 1.2, () => { c.moveTo(x - b * W * .2, y + H * .9); c.quadraticCurveTo(x + b * W * .5, y + H * .84, x + b * W * .9, y + 2); });
    ke(c, 'rgba(165,90,72,.6)', 1.3, () => { c.moveTo(x - b * W * .75, y - H * .95 - 2); c.quadraticCurveTo(x + b * 2, y - H * 1.36 - 3, x + b * W * .98, y - H * .7 - 3); });
  }
  const by = (nu ? -17 : -14) - (o.brow || 0) * 3.5, dy = nu ? 3 : 4.4;
  to(c, nu ? '#6d463a' : '#33261f', () => { c.moveTo(x - b * 13, by - .6); c.quadraticCurveTo(x + b * 3, by - 6, x + b * 17, by + 2.6); c.quadraticCurveTo(x + b * 3, by - 5.4 + dy, x - b * 12.4, by - .6 + dy); });
}
function mieng(c, P, o, x) {
  const y = 45, m = o.mouth || 0, w = 12.5 - m * 1.5, h = m * 12;
  if (m > .06) {
    const hinh = () => { c.moveTo(x - w, y - 1); c.quadraticCurveTo(x, y + 1, x + w, y - 1); c.bezierCurveTo(x + w * .8, y + h + 3, x - w * .8, y + h + 3, x - w, y - 1); };
    to(c, '#8a2630', hinh); c.save(); c.beginPath(); hinh(); c.clip(); c.fillStyle = '#fff'; c.fillRect(x - w, y - 3, w * 2, 3.5 + h * .28); bau(c, x, y + h + 3, w * .62, h * .5, '#ee8a8a'); c.restore();
    ke(c, P.moi, P.nu ? 2.6 : 1.8, hinh);
  } else {
    if (P.nu) to(c, P.moi, () => { c.moveTo(x - 13, y - 2); c.quadraticCurveTo(x - 6, y - 4.5, x, y - 2.2); c.quadraticCurveTo(x + 6, y - 4.5, x + 13, y - 2); c.quadraticCurveTo(x, y + 13, x - 13, y - 2); });
    ke(c, P.nu ? '#9c2f3c' : '#a5523f', P.nu ? 1.6 : 2.4, () => { c.moveTo(x - 14.5, y - 3.4); c.quadraticCurveTo(x, y + 6, x + 14.5, y - 3.4); });
    if (P.nu) bau(c, x + 1, y + 4.4, 4, 1.1, 'rgba(255,255,255,.55)');
  }
}
function dau(c, P, o) {
  const nu = P.nu, fx = 3, t = o.t || 0;
  c.save(); c.translate(0, 60); c.rotate(o.tilt || 0); c.translate(0, -60 + (o.nod || 0));
  for (const s of [-1, 1]) { bau(c, s * 50, 12, 7, 12, DA2, s * -.12); if (nu) { bau(c, s * 51, 27, 3.6, 3.6, '#fff8ef'); bau(c, s * 51 - 1, 26, 1.3, 1.3, '#fff'); } }
  const mt = () => { c.moveTo(-50, -20); if (nu) { c.bezierCurveTo(-53, 20, -46, 42, -19, 60); c.quadraticCurveTo(0, 71, 19, 60); c.bezierCurveTo(46, 42, 53, 20, 50, -20); } else { c.bezierCurveTo(-52, 22, -46, 46, -21, 64); c.quadraticCurveTo(0, 74, 21, 64); c.bezierCurveTo(46, 46, 52, 22, 50, -20); } c.bezierCurveTo(50, -78, -50, -78, -50, -20); };
  to(c, DA, mt); c.save(); c.beginPath(); mt(); c.clip();
  const g = c.createLinearGradient(-50, 0, 54, 20); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(226,130,100,.32)'); c.fillStyle = g; c.fillRect(-60, -80, 120, 160);
  c.fillStyle = doc(c, -52, -8, 'rgba(200,115,90,.3)', 'rgba(200,115,90,0)'); c.fillRect(-60, -70, 120, 62); // bóng mái tóc
  for (const s of [-1, 1]) { const x = s * 31 + fx; bau(c, x, 30, 15, 10, tron(c, x, 30, 15, nu ? 'rgba(244,120,112,.34)' : 'rgba(236,120,96,.18)', 'rgba(244,112,112,0)')); }
  c.restore();
  mat(c, P, o, -24 + fx, -1); mat(c, P, o, 23 + fx, 1);
  ke(c, 'rgba(205,120,95,.85)', 1.8, () => { c.moveTo(fx + 1, 27); c.quadraticCurveTo(fx + 5, 30, fx, 31.5); }); bau(c, fx - 1, 21, 1.8, 5, 'rgba(255,255,255,.5)');
  mieng(c, P, o, fx);
  if (!nu) { c.save(); c.globalAlpha = .9; for (const s of [-1, 1]) ke(c, '#3a3f4a', 2, () => c.roundRect(s * 23.5 + fx - 17, -3, 34, 26, 11)); ke(c, '#3a3f4a', 2, () => { c.moveTo(fx - 5, 7); c.quadraticCurveTo(fx, 4, fx + 5, 7); c.moveTo(-35, 6); c.lineTo(-50, 4); c.moveTo(43, 6); c.lineTo(50, 4); }); c.restore(); }
  // ---------- tóc trước
  const m = doc(c, -90, 60, P.toc[0], P.toc[1]);
  if (nu) {
    const l = Math.sin(t * 1.3 + .5) * 1.5;
    for (const s of [-1, 1]) {
      to(c, m, () => { c.moveTo(8, -86); c.bezierCurveTo(s < 0 ? -44 : 48, -90, s * 66, -58, s * 62, -6); c.bezierCurveTo(s * 60, 34, s * 72, 74, s * 60 + l, 108); c.bezierCurveTo(s * 54, 88, s * 47, 58, s * 47, 20); c.bezierCurveTo(s * 47, -8, s * (s < 0 ? 34 : 38), -34, 8, -56); });
      ke(c, P.toc[2], 1.8, () => { c.globalAlpha = .55; c.moveTo(s * 18 + 6, -74); c.bezierCurveTo(s * 44, -58, s * 54, -28, s * 54, 10); c.bezierCurveTo(s * 53, 44, s * 60, 70, s * 59 + l, 92); }); c.globalAlpha = 1;
    }
    to(c, m, () => { c.moveTo(6, -82); c.bezierCurveTo(-6, -50, -26, -28, -49, -4); c.bezierCurveTo(-58, -30, -48, -72, 6, -82); });
    to(c, m, () => { c.moveTo(4, -82); c.bezierCurveTo(14, -52, 32, -30, 50, -6); c.bezierCurveTo(60, -32, 50, -72, 4, -82); });
    for (const [x0, x1, y1] of [[2, -10, -24], [6, 4, -30], [9, 20, -25]]) to(c, P.toc[0], () => { c.moveTo(x0 - 3, -72); c.quadraticCurveTo(x0 + (x1 - x0) * .2, -46, x1, y1); c.quadraticCurveTo(x0 + (x1 - x0) * .7 + 3, -48, x0 + 4, -72); });
    // vệt bóng trên tóc
    c.save(); c.globalAlpha = .5; to(c, doc(c, -72, -48, '#c08a6c', 'rgba(192,138,108,0)'), () => { c.moveTo(-50, -38); c.quadraticCurveTo(-34, -76, 4, -76); c.quadraticCurveTo(-22, -62, -44, -28); }); to(c, doc(c, -72, -48, '#c08a6c', 'rgba(192,138,108,0)'), () => { c.moveTo(52, -36); c.quadraticCurveTo(42, -70, 16, -76); c.quadraticCurveTo(36, -60, 47, -26); }); c.restore();
    c.save(); c.translate(-50, -34); hoa(c, 0, 0, 13, .3); hoa(c, 8, 13, 8, .9); c.restore();
  } else {
    to(c, m, () => { c.moveTo(-54, 6); c.bezierCurveTo(-66, -52, -44, -94, 4, -92); c.bezierCurveTo(50, -94, 66, -54, 54, 6); c.lineTo(48, 4); c.bezierCurveTo(50, -18, 44, -32, 36, -42); c.bezierCurveTo(14, -32, -14, -36, -30, -50); c.bezierCurveTo(-42, -38, -48, -18, -48, 4); });
    c.save(); c.globalAlpha = .5; for (const [a, b, e] of [[-34, -66, -8], [-14, -76, 14], [10, -78, 34]]) ke(c, P.toc[2], 2.2, () => { c.moveTo(a, b + 18); c.quadraticCurveTo(a + 10, b, e + 14, b + 6); }); c.restore();
  }
  c.restore();
}
function locToc(c, P, t) {
  const l = Math.sin(t * 1.3) * 2.2;
  const lon = () => { c.moveTo(-48, 30); c.bezierCurveTo(-46, 84, -30, 110, -40, 150); c.bezierCurveTo(-48, 184, -30 + l, 196, -46 + l, 232); c.bezierCurveTo(-62 + l, 224, -78, 200, -76, 168); c.bezierCurveTo(-74, 128, -76, 90, -62, 30); };
  to(c, doc(c, 30, 232, P.toc[1], P.toc[0], '#7a4d3b'), lon);
  c.save(); c.globalAlpha = .6; for (const k of [0, 9, 18]) ke(c, P.toc[2], 1.6, () => { c.moveTo(-60 + k * .5, 60); c.bezierCurveTo(-68 + k, 110, -66 + k, 140, -66 + k, 166); c.bezierCurveTo(-66 + k, 190, -52 + k * .4 + l, 200, -50 + l, 222); }); c.restore();
}
// ---------- dáng
const tron2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
function dang(o) {
  const t = o.t || 0, w = Math.sin(t * 2.6) * 5; const nghi = [96, 330];
  const D = { rest: [nghi, 'nam'], talk: [[126 + w, 236 + Math.cos(t * 2) * 6], 'xoe', .75], wave: [[128, 74], 'xoe', .12 + Math.sin(t * 7) * .24], point: [[196, 176 + w * .4], 'chi', 1.3], up: [[122, 96 + w * .4], 'chi', .1], good: [[120, 142 + w * .4], 'cai', .05], think: [[56, 70], 'nam', -.45] }[o.arm] || [nghi, 'nam'];
  return [tron2(nghi, D[0], o.k ?? 1), D[1], o.arm === 'rest' ? undefined : D[2]];
}
function ve(c, id, o) {
  const P = NGUOI[id], t = o.t || 0, th = Math.sin(t * 1.7) * 1.4;
  c.save(); c.translate(o.x, o.y); c.scale(o.s, o.s); c.translate(0, th);
  tocSau(c, P, t); tay(c, P, -1, [-94, 330], 'nam'); than(c, P); if (P.nu) locToc(c, P, t); dau(c, P, o);
  const [p, k, g] = dang(o); tay(c, P, 1, p, k, g, o.arm === 'think');
  c.restore();
}
return { ve };
})();
