// Cô (thầy) đứng bảng giảng từng điểm ngữ pháp, địa chỉ #giang-<cấp>-<điểm>.
// Lời giảng dựng từ data.json (hsk[].p[]) nên điểm ngữ pháp nào cũng có bài giảng, không cần tệp video.
// Tiếng Trung dùng tiếng thu sẵn trong audio.json; tiếng Việt dùng giọng đọc của máy, máy không có thì hiện chữ.
// app.js gọi GIANG(cầu nối)(cấp, điểm); mọi thứ mượn của app đều đi qua cầu nối M.
window.GIANG = M => {
const { $, esc, shuf, pct, hskG, go, hush, begin, log, setSave, leaveVid, auPlay, app, tep3D } = M, syn = window.speechSynthesis;
const NGUOI_GIANG = {
  co: { ten: 'cô', Ten: 'Cô', ve: 'co', giong: /ho[aà]i|linh|female|nữ/i, cao: 1.05 },
  thay: { ten: 'thầy', Ten: 'Thầy', ve: 'thay', giong: /nam ?minh|male|nam\b/i, cao: 0.75 }
};
const HAN = /[\u3400-\u9fff]/;
const chiHan = s => s.replace(/[^\u3400-\u9fff]/g, '');

// ---------- soạn lời giảng: mỗi bước gồm lời nói, dáng đứng và nội dung bảng
function soanGiang(g, so, ng) {
  const { ten } = NGUOI_GIANG[ng];
  const congThuc = { k: 'ct', t: g.t, f: g.f };
  const docCongThuc = g.f.replace(/\s*\+\s*/g, ', ').replace(/\s*\/\s*/g, ' hoặc ').replace(/；/g, '. ').replace(/^……,?\s*/, '');
  const S = [
    { noi: `Chào bạn. Hôm nay ${ten} giảng điểm ${so}: ${g.t}.`, tay: 'wave', bang: congThuc },
    { noi: `Bạn nhìn lên bảng. Công thức là: ${docCongThuc}.`, tay: 'point', bang: congThuc }
  ];
  for (const cau of g.x.split(/(?<=[.?!])\s+/)) S.push({ noi: cau, tay: 'talk', bang: congThuc });
  g.e.forEach((e, i) => {
    const bang = { k: 'vd', t: `Ví dụ ${i + 1}`, zh: e[0], py: e[1], vi: e[2] };
    S.push({ noi: i ? 'Thêm một ví dụ nữa.' : 'Ta xem một ví dụ.', zh: e[0], tay: 'point', bang });
    S.push({ noi: `Nghĩa là: ${e[2]}`, tay: 'talk', bang });
    S.push({ noi: `Bạn nghe lại rồi đọc theo ${ten}.`, zh: e[0], cham: 1, nhai: 1, tay: 'up', bang });
  });
  S.push({ noi: `Giờ ${ten} hỏi bạn một câu. Muốn nói "${g.q[0].replace(/[.]$/, '')}" thì câu nào đúng?`, tay: 'think', hoi: 1, bang: { k: 'hoi', t: g.q[0] } });
  S.push({ noi: g.q[3], sauHoi: 1, zh: g.q[1][0], tay: 'good', bang: { k: 'hoi', t: g.q[0], xong: 1 } });
  S.push({ noi: 'Vậy là xong. Bạn đọc to lại mấy câu trên bảng, mỗi câu ba lần nhé. Hẹn gặp lại bạn.', tay: 'wave', bang: { k: 'het', t: g.t, f: g.f, cau: [...g.e.map(e => e[0]), g.q[1][0]] } });
  return S;
}

// ---------- đọc lời giảng
const giongViet = ng => {
  const v = (() => { try { return (syn?.getVoices() || []).filter(v => /^vi/i.test(v.lang)); } catch { return []; } })();
  return { v: v.find(x => NGUOI_GIANG[ng].giong.test(x.name)) || v[0] || null, dung: v.some(x => NGUOI_GIANG[ng].giong.test(x.name)) };
};
const doi = ms => new Promise(r => setTimeout(r, ms));
function docMay(text, v, rate, pitch) {
  return new Promise(xong => {
    const u = docMay.u = new SpeechSynthesisUtterance(text); // giữ tham chiếu, nếu không Chrome có thể bỏ mất sự kiện kết thúc
    u.voice = v; u.lang = v.lang; u.rate = rate; u.pitch = pitch;
    const het = setTimeout(xong, 5000 + text.length * 160);
    u.onend = u.onerror = () => { clearTimeout(het); xong(); };
    syn.speak(u);
  });
}
async function docHan(z, cham, con) {
  const cat = z.replace(/^[，、？！。…]+|[，、？！。…]+$/g, ''), khoa = [z, cat].find(k => M.AU.has(k));
  const ds = khoa ? [khoa] : M.voice ? null : [...chiHan(z)].filter(c => M.AU.has(c));
  if (!ds) return docMay(cat, M.voice, cham ? .6 : .8, 1);
  for (const k of ds) {
    if (!con()) return;
    try { await auPlay(k, cham); await doi(M.AU.get(k)[2] * 1000 / (cham ? .8 : 1) + 120); }
    catch (e) { if (M.voice) await docMay(k, M.voice, cham ? .6 : .8, 1); }
  }
}
// Giọng của máy; không có thì giọng Claude (khi app mở trong Claude); không có nữa thì chờ đủ lâu để đọc phụ đề.
async function docDoan(p, v, cao) {
  if (v) return docMay(p, v, 1, cao);
  if (M.tts) try { return await M.tts.speak(p, { language: 'vi' }); } catch (e) { if (e?.code !== 'not_granted' && e?.code !== 'rate_limited') return; }
  await doi(350 + p.length * 62);
}
async function docViet(text, ng, con) {
  const { v, dung } = giongViet(ng), P = NGUOI_GIANG[ng];
  for (const p of text.split(/([\u3400-\u9fff][\u3400-\u9fff，、？！。…]*)/)) {
    if (!con()) return;
    if (HAN.test(p)) await docHan(p, 0, con);
    else if (/[\p{L}\p{N}]/u.test(p)) await docDoan(p.replace(/^[\s,.;:]+/, ''), v, dung ? 1 : P.cao);
  }
}

// ---------- vẽ lớp học, khung 960 x 560
const PH = '"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif', PV = '"Be Vietnam Pro","Noto Sans SC",sans-serif', PY = '"Noto Sans",sans-serif';
const BX = 636, BW = 548; // tâm và bề rộng dùng được của bảng
// Chữ căn giữa, tự nhỏ lại rồi mới xuống dòng; chữ Hán thuộc công thức được tô vàng. Trả về y của dòng sau.
function vietBang(c, s, y, co, { font = PV, dam = 700, mau = '#fff', to = null, min = co * .68, x = BX, w = BW, gach = 0 } = {}) {
  const dat = z => { c.font = `${dam} ${z}px ${font}`; return c.measureText(s).width; };
  while (dat(co) > w && co > min) co -= 2;
  const manh = HAN.test(s) && !/ /.test(s) ? s.match(/.[，。？！、…]*/gu) : s.split(/(?<= )/);
  // phải xuống dòng thì chia cho đều, ưu tiên ngắt sau dấu phẩy, để không rớt một chữ lẻ
  const ca = c.measureText(s).width, phay = manh.findIndex((m, i) => i < manh.length - 1 && /，$/.test(m) && [manh.slice(0, i + 1), manh.slice(i + 1)].every(d => c.measureText(d.join('')).width <= w));
  const han_ = ca <= w ? w : Math.min(w, ca / Math.ceil(ca / w) + co), dong = [''];
  manh.forEach((m, i) => { const d = dong.length - 1; (ca > w && phay >= 0 ? i === phay + 1 : c.measureText((dong[d] + m).trimEnd()).width > han_) && dong[d] ? dong.push(m) : dong[d] += m; });
  c.textBaseline = 'middle'; c.textAlign = 'left';
  for (const d of dong) {
    const rong = c.measureText(d.trimEnd()).width; let cx = x - rong / 2; y += co * .62;
    const vang = new Set();
    for (const t of to || []) for (let i = d.indexOf(t); i >= 0; i = d.indexOf(t, i + 1)) for (let j = 0; j < t.length; j++) vang.add(i + j);
    if (vang.size) [...d].forEach((ch, i) => { c.fillStyle = vang.has(i) ? '#ffe08a' : mau; c.fillText(ch, cx, y); cx += c.measureText(ch).width; });
    else { c.fillStyle = mau; c.fillText(d, cx, y); }
    if (gach) { c.fillStyle = gach; c.fillRect(x - rong / 2 - 6, y - 2, rong + 12, 5); }
    y += co * .72;
  }
  return y;
}
// Công thức thành từng khối: chữ Hán phải nhớ nằm trên khối vàng, phần thay được nằm trên khối viền; khối hiện lần lượt như đang viết.
function veCongThuc(c, f, y, X_, co = 76) {
  const khoi = [];
  for (const p of f.split(/\s*(\+|\/|；|，(?=[^\u3400-\u9fff]))\s*/)) for (const m of p.match(/[\u3400-\u9fff…、，？（）]+|[^\u3400-\u9fff…、，？（）]+/g) || []) if (m.trim()) khoi.push(m.trim());
  const dau = k => /^[+/；，]$/.test(k), do_ = z => khoi.map(k => { c.font = `700 ${z}px ${PV}`; return c.measureText(k).width + (dau(k) ? 0 : z * .7); });
  let rong, dong;
  for (; ; co -= 3) {
    rong = do_(co); dong = [[]]; let w = 0;
    khoi.forEach((k, i) => { if (w + rong[i] > BW && dong[dong.length - 1].length) { dong.push([]); w = 0; } dong[dong.length - 1].push(i); w += rong[i] + 12; });
    if (co <= 26 || dong.length * co * 2.1 < 330 && Math.max(...rong) <= BW) break;
  }
  const qua = X_.i ? 9e9 : performance.now() - X_.doiTay;
  y += Math.max(0, (300 - dong.length * co * 2.1) / 2);
  c.textBaseline = 'middle'; c.textAlign = 'center';
  for (const d of dong) {
    let x = BX - (d.reduce((a, i) => a + rong[i] + 12, -12)) / 2;
    for (const i of d) {
      const k = khoi[i], a = Math.max(0, Math.min(1, (qua - 500 - i * 380) / 260)), han = HAN.test(k);
      c.globalAlpha = a; c.font = `700 ${co}px ${PV}`;
      if (!dau(k)) { c.beginPath(); c.roundRect(x, y, rong[i], co * 1.65, 12); if (han) { c.fillStyle = '#ffe08a'; c.fill(); } else { c.lineWidth = 3; c.strokeStyle = '#ffffff8c'; c.stroke(); } }
      c.fillStyle = han ? '#173f33' : '#fff'; c.fillText(k, x + rong[i] / 2, y + co * .86);
      x += rong[i] + 12;
    }
    y += co * 2.1;
  }
  c.globalAlpha = 1;
}
function veBang(c, b, X_) {
  let y = 62;
  y = vietBang(c, b.k === 'hoi' ? `Muốn nói: ${b.t}` : b.t, y, 34, { mau: '#ffe08a' }) + 14;
  if (b.k === 'ct') veCongThuc(c, b.f, y + 20, X_);
  if (b.k === 'vd') {
    y = vietBang(c, b.zh, y + 22, 72, { font: PH, dam: 600, to: X_.to, min: 46 });
    y = vietBang(c, b.py, y + 10, 34, { font: PY, dam: 400, mau: '#cdeee0', min: 26 });
    vietBang(c, b.vi, y + 12, 34, { dam: 600, min: 26 });
  }
  if (b.k === 'hoi') X_.chon.forEach(([cau, dung], i) => {
    const y0 = y + i * 128, xong = b.xong;
    c.fillStyle = !xong ? '#ffffff14' : dung ? '#2f9e6466' : '#c8321f55'; c.beginPath(); c.roundRect(BX - BW / 2, y0, BW, 114, 14); c.fill();
    vietBang(c, 'AB'[i], y0 + 34, 38, { x: BX - BW / 2 + 38, w: 60, mau: '#ffe08a' });
    const e = vietBang(c, cau[0], y0 + 12, 46, { font: PH, dam: 600, x: BX + 28, w: BW - 110, min: 28, gach: xong && !dung ? '#ff9583' : 0 });
    vietBang(c, cau[1], e, 24, { font: PY, dam: 400, mau: '#cdeee0', x: BX + 28, w: BW - 110, min: 16 });
  });
  if (b.k === 'het') { y = vietBang(c, b.f, y, 40, { to: X_.to, min: 28 }) + 14; for (const z of b.cau) y = vietBang(c, z, y, 40, { font: PH, dam: 600, to: X_.to, min: 28 }) + 6; }
}
// Cô là ảnh chụp cử động được (nguoianh.js, na/), hai cô thay phiên và đổi màu áo theo bài; thầy là người 3D (giaovien3d.js, gv/).
// Chỉ tải khi mở bài giảng; máy không vẽ được thì dùng hình 2D.
const taiNguoi = (ng, so) => ng === 'co' ? tep3D('nguoianh.js').then(() => { const k = NA.co(so - 1); return NA.tai(k.id).then(n => ({ n, mau: k.mau })); })
  : tep3D('ba-chieu.min.js').then(() => tep3D('giaovien3d.js')).then(() => GV3.tai(ng)).then(n => ({ n, ba: 1 }));
function veLop(cv, X_, now) {
  // máy yếu (trung bình dưới 22 hình/giây): vẽ nhỏ hơn và bỏ bóng đổ
  if (X_.nguoi && X_.truoc && now - X_.truoc < 400) { X_.tb = X_.tb ? X_.tb * .96 + (now - X_.truoc) * .04 : 30; if (++X_.khung > 60 && X_.tb > 45) X_.nheMay = 1; }
  X_.truoc = now;
  const q = Math.min(X_.nheMay ? 1 : 2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * q), h = Math.round(w * 560 / 960);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = cv.getContext('2d'), t = now / 1000, s = X_.S[X_.i], noi = X_.noi, N = X_.nguoi;
  const nhe = matchMedia('(prefers-reduced-motion: reduce)').matches;
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (N) c.drawImage(N.ba ? GV3.lopHoc(w, h, 'nen') : NA.phong(w, 960, 560, 490, [332, 24, 608, 440]), 0, 0, w, h);
  c.setTransform(w / 960, 0, 0, h / 560, 0, 0);
  if (!N) {
    c.fillStyle = '#e7dfd0'; c.fillRect(0, 0, 960, 560); c.fillStyle = '#c09a68'; c.fillRect(0, 490, 960, 70);
    c.fillStyle = '#8a623c'; c.beginPath(); c.roundRect(332, 24, 608, 440, 12); c.fill();
    c.fillStyle = '#1f5a48'; c.fillRect(346, 38, 580, 412);
    c.fillStyle = '#a57a4d'; c.fillRect(346, 456, 580, 12);
  }
  veBang(c, s.bang, X_);
  // chờ bấm nút: đứng nghỉ; người học đọc to: khum tay lắng nghe; trả lời sai: động viên
  const tay = !X_.daMo ? 'rest' : X_.nghe ? 'listen' : s.sauHoi && !X_.traLoi ? 'thu' : s.tay;
  if (tay !== X_.tay) { X_.tay = tay; X_.tuLuc = now; }
  if (N && !N.ba) {
    NA.ve(c, N.n, { tay, t: (now - X_.tuLuc) / 1000, am: noi ? Math.abs(Math.sin(now / 92) * Math.sin(now / 233 + 1)) : 0, nhe, mau: N.mau, khung: { x: 170, dinh: 50, ti: 312, w: 330, h: 560 }, gio: t }, w / 960);
  } else if (N) {
    GV3.ve(c, N.n, { tay, t: (now - X_.tuLuc) / 1000, noi, nhe, nheMay: X_.nheMay, gio: t }, w / 960);
    c.drawImage(GV3.lopHoc(w, h, 'ban'), 0, 0, 960, 560);
  } else if (X_.ve2D) {
    const gio = Math.min(1, (now - X_.tuLuc) / 260);
    GV2.ve(c, NGUOI_GIANG[X_.ng].ve, {
      x: 122, y: 178, s: 1, t: nhe ? 0 : t, arm: tay === 'listen' ? 'rest' : tay === 'thu' ? 'talk' : tay, k: gio * (2 - gio),
      mouth: noi ? .12 + .62 * Math.abs(Math.sin(now / 92) * Math.sin(now / 233 + 1)) : 0, blink: t % 3.9 < .13 ? 1 : 0,
      gaze: tay === 'point' ? .9 : .1, brow: X_.nghe ? .8 : noi ? .3 : 0, nod: noi && !nhe ? Math.sin(now / 300) * 1.5 : 0
    });
  } else {
    c.fillStyle = '#6b5236'; c.font = `600 22px ${PV}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(`${NGUOI_GIANG[X_.ng].Ten} đang vào lớp…`, 164, 270);
  }
}

// ---------- màn hình bài giảng
function vGiang(n, so) {
  const G = hskG(n), g = G[so - 1];
  if (!g) return go('hsk-' + n);
  leaveVid(); hush();
  const ng = M.L.set.gv === 'thay' ? 'thay' : 'co', P = NGUOI_GIANG[ng], tiep = G[so] ? `giang-${n}-${so + 1}` : n < 3 ? `giang-${n + 1}-1` : '';
  const me = M.X = {
    giang: 1, id: 'hsk' + n, ng, i: 0, S: soanGiang(g, so, ng), chon: shuf([[g.q[1], 1], [g.q[2], 0]]), luot: 0, chay: 0, noi: 0, nghe: 0, doiTay: 0, traLoi: null, khung: 0,
    to: g.f.match(/[\u3400-\u9fff]+/g) || [], stop() { me.luot++; me.chay = me.noi = 0; }
  };
  app.innerHTML = `<div class="vw"><div class="stage gst"><canvas id="lop" role="img" aria-label="${P.Ten} giáo đứng bên bảng, giảng ${esc(g.t)}"></canvas><div class="ov" id="gov"><button class="go" id="play">Nghe ${P.ten} giảng</button></div></div>
  <div class="in vt"><div class="pb" aria-hidden="true"><i id="gpb"></i></div><p class="gcc" id="gcc"></p><div id="gopt" aria-live="polite"></div>
  <div class="row gdk"><button id="glui">Lùi</button><button id="gdung">Bắt đầu</button><button id="gtoi">Tới</button><button id="gdoi">Đổi sang ${ng === 'co' ? 'thầy' : 'cô'} giảng</button></div>
  <p class="mut" id="ggi" hidden></p><h1 class="vc">${esc(g.t)}</h1><p class="mut">Ngữ pháp HSK ${n}, điểm ${so}/${G.length}</p>
  <div class="row"><a class="bt" href="#hsk-${n}">Tất cả ngữ pháp HSK ${n}</a>${tiep ? `<a class="bt" href="#${tiep}">Điểm tiếp theo</a>` : ''}</div></div></div>`;
  const cv = $('#lop'), cuoi = me.S.length - 1, hoi = me.S.findIndex(s => s.hoi);
  const khung = now => { if (M.X !== me || !cv.isConnected) return; requestAnimationFrame(khung); if (!document.hidden) veLop(cv, me, now); };
  requestAnimationFrame(khung);
  taiNguoi(ng, so).then(n => { me.nguoi = n; }).catch(e => { console.warn('Không vẽ được giáo viên, dùng hình 2D', e); me.ve2D = 1; });
  const giong = () => {
    if (M.X !== me) return; const e = $('#ggi'); e.hidden = !!(giongViet(ng).v || M.tts);
    e.textContent = 'Máy này chưa có giọng đọc tiếng Việt nên lời giảng hiện bằng chữ, câu tiếng Trung vẫn có tiếng. Trên Windows, mở trang bằng trình duyệt Edge thường có sẵn giọng Việt.';
  };
  giong(); setTimeout(giong, 1500);
  const hien = () => {
    const s = me.S[me.i];
    $('#gcc').textContent = me.nghe ? 'Đến lượt bạn đọc to' : (s.sauHoi && me.traLoi != null ? (me.traLoi ? 'Đúng rồi. ' : 'Chưa đúng. ') : '') + s.noi;
    $('#gcc').classList.toggle('nghe', !!me.nghe);
    $('#gpb').style.width = pct(me.i + 1, me.S.length) + '%'; $('#gdung').textContent = me.chay ? 'Dừng' : me.i ? 'Nghe tiếp' : 'Bắt đầu';
    $('#glui').disabled = !me.i; $('#gtoi').disabled = me.i >= cuoi || (me.i === hoi && me.traLoi == null);
  };
  const veHoi = () => {
    $('#gopt').innerHTML = `<div class="gq">${me.chon.map(([s], i) => `<button data-i="${i}"><span class="zh" lang="zh">${'AB'[i]}. ${esc(s[0])}</span><span class="py">${esc(s[1])}</span></button>`).join('')}</div>`;
    $('#gopt').querySelectorAll('button').forEach(b => b.onclick = () => {
      const dung = me.chon[+b.dataset.i][1];
      me.traLoi = dung; log('ex', [`g${n}.${so - 1}`, dung]); if (dung) M.gDone[`g${n}.${so - 1}`] = 1;
      me.i = hoi + 1; chay();
    });
  };
  const veHet = () => {
    $('#gopt').innerHTML = `<div class="row">${tiep ? `<a class="bt go" href="#${tiep}">Điểm tiếp theo</a>` : ''}<button id="glai">Nghe lại từ đầu</button></div>`;
    $('#glai').onclick = () => { me.i = 0; me.traLoi = null; chay(); };
  };
  async function chay() {
    const my = ++me.luot, con = () => M.X === me && me.luot === my;
    hush(); begin(); $('#gov').classList.add('hide'); me.chay = me.daMo = 1;
    for (; me.i < me.S.length; me.i++) {
      const s = me.S[me.i];
      begin(); me.nghe = 0; me.doiTay = performance.now(); $('#gopt').innerHTML = ''; hien();
      if (s.hoi) veHoi();
      me.noi = 1;
      if (s.sauHoi && me.traLoi != null) await docViet(me.traLoi ? 'Đúng rồi.' : 'Chưa đúng.', ng, con);
      if (con() && s.sauHoi) await docHan(s.zh, 0, con);
      if (con()) await docViet(s.noi, ng, con);
      if (con() && s.zh && !s.sauHoi) await docHan(s.zh, s.cham, con);
      if (!con()) return;
      me.noi = 0;
      if (s.nhai) { me.nghe = 1; hien(); await doi(1200 + chiHan(s.zh).length * 330); me.nghe = 0; }
      else await doi(450);
      if (!con()) return;
      if (s.hoi) { if (me.traLoi == null) { me.chay = 0; return hien(); } }
      if (me.i === cuoi) break;
    }
    me.chay = 0; hien(); veHet();
  }
  const nhay = k => { me.i = Math.max(0, Math.min(cuoi, me.i + k)); if (me.i <= hoi) me.traLoi = null; chay(); };
  $('#play').onclick = chay;
  $('#gdung').onclick = () => { if (me.chay) { me.stop(); me.nghe = 0; hush(); hien(); } else { if (me.i === cuoi) me.i = 0, me.traLoi = null; chay(); } };
  $('#glui').onclick = () => nhay(-1); $('#gtoi').onclick = () => nhay(1);
  $('#gdoi').onclick = () => { M.L.set.gv = ng === 'co' ? 'thay' : 'co'; setSave(); vGiang(n, so); scrollTo(0, 0); };
  hien();
}
return vGiang;
};
