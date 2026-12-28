// Nhân vật 3D của bài giảng ngữ pháp (giang.js) và của video bài học (video3d.js). Chỉ được tải khi cần.
// GV3.tai('co'|'thay'|vai trong VAI) tải mẫu; GV3.nen/GV3.ban vẽ lớp học và bàn giáo viên; GV3.ve vẽ người theo cử chỉ.
//
// Hệ trục của người: x = sang trái của người đó (bên phải người xem, phía bảng), y = lên, z = ra trước mặt.
// Mỗi cử chỉ chỉ nói bàn tay ở đâu, ngón hướng nào, lòng bàn tay hướng nào; khuỷu tay do phép giải hai khớp tự tính,
// và mọi giá trị đi qua lò xo tắt dần nên cử chỉ này chuyển sang cử chỉ kia luôn mượt.
'use strict';
window.GV3 = (() => {
const { Vector3: V, Quaternion: Q, Matrix4 } = B3, D = Math.PI / 180;
const RONG = 480, CAO = 560; // phần khung 960x560 dành cho người
const v3 = a => new V(a[0], a[1], a[2]), kep = (x, a, b) => Math.max(a, Math.min(b, x));
let R, mayAnh; // một bộ vẽ dùng chung

function boVe() {
  if (R) return R;
  R = new B3.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  R.setClearColor(0, 0); R.shadowMap.type = B3.PCFShadowMap;
  return R;
}
let mt;
function moiTruong() { if (!mt) { const p = new B3.PMREMGenerator(boVe()); mt = p.fromScene(new B3.RoomEnvironment(), .04).texture; p.dispose(); } return mt; }
function veRa(canh, may, w, h, phim) {
  const r = boVe(), s = r.getSize(new B3.Vector3());
  if (s.x !== w || s.y !== h) r.setSize(w, h, false);
  r.toneMapping = phim ? B3.ACESFilmicToneMapping : B3.NoToneMapping; r.toneMappingExposure = .8;
  r.render(canh, may); return r.domElement;
}

// ---------- lớp học: tường, cửa sổ hắt nắng, khung bảng, bàn giáo viên. Vẽ một lần cho mỗi cỡ màn hình.
function hop(g, w, h, d, x, y, z, mau, r = .03, nham = .7) {
  const m = new B3.Mesh(new B3.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), new B3.MeshStandardMaterial({ color: mau, roughness: nham }));
  m.position.set(x, -y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m;
}
let lop;
function dungLop() {
  const canh = new B3.Scene(), sau = new B3.Group(), truoc = new B3.Group();
  canh.add(sau, truoc, new B3.HemisphereLight(0xfff8ec, 0xc9ab86, 1.9));
  const nang = new B3.DirectionalLight(0xfff0d8, 2.3);
  nang.position.set(-1.5, 3.2, 8); nang.target.position.set(4.6, -3.4, 0); nang.castShadow = true; nang.shadow.mapSize.set(2048, 2048);
  Object.assign(nang.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: .5, far: 24 }); nang.shadow.radius = 7; nang.shadow.normalBias = .02;
  canh.add(nang, nang.target);
  const phang = (w, h, x, y, z, mat) => { const m = new B3.Mesh(new B3.PlaneGeometry(w, h), mat); m.position.set(x, -y, z); m.receiveShadow = true; sau.add(m); return m; };
  phang(16, 9, 4.8, 2.4, 0, new B3.MeshStandardMaterial({ color: '#ecdfca', roughness: 1 }));
  phang(16, 7, 4.8, 4.98, 3.4, new B3.MeshStandardMaterial({ color: '#b98a5a', roughness: .75 })).rotation.x = -Math.PI / 2;
  hop(sau, 16, .2, .1, 4.8, 4.88, .05, '#fbf5ea');
  // bảng xanh có bụi phấn
  const t = document.createElement('canvas'); t.width = 1160; t.height = 824;
  const c = t.getContext('2d'), g = c.createRadialGradient(500, 300, 80, 580, 412, 820);
  g.addColorStop(0, '#2a6b57'); g.addColorStop(1, '#164438'); c.fillStyle = g; c.fillRect(0, 0, 1160, 824);
  for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(255,255,255,${.006 + (i * 7 % 5) * .0022})`; c.save(); c.translate(i * 397 % 1160, i * 241 % 824); c.rotate(-.35 + (i * 13 % 9) * .06); c.fillRect(-190, -26, 380, 52); c.restore(); }
  const anh = new B3.CanvasTexture(t); anh.colorSpace = B3.SRGBColorSpace;
  phang(5.8, 4.12, 6.36, 2.44, .04, new B3.MeshStandardMaterial({ map: anh, roughness: .95 }));
  const go = '#9a6a3f';
  hop(sau, 6.12, .16, .2, 6.36, .3, .1, go); hop(sau, 6.12, .16, .2, 6.36, 4.58, .1, go); hop(sau, .16, 4.44, .2, 3.38, 2.44, .1, go); hop(sau, .16, 4.44, .2, 9.34, 2.44, .1, go);
  hop(sau, 6.12, .07, .42, 6.36, 4.68, .24, '#b98254');
  hop(sau, .42, .08, .09, 4.5, 4.6, .36, '#ffffff', .04); hop(sau, .34, .08, .09, 5.05, 4.6, .36, '#ffd86b', .04); hop(sau, .62, .16, .2, 8.4, 4.57, .34, '#4f5f86', .05);
  // bàn giáo viên phía trước, che từ hông trở xuống
  const y0 = 4.5; // mặt bàn
  hop(truoc, 3.9, .1, 1.1, 1.1, y0 + .05, 1.7, '#c08a57', .04, .5); hop(truoc, 3.7, 1.8, .9, 1.1, y0 + 1, 1.66, '#a5713f', .03);
  hop(truoc, .74, .1, .5, .62, y0 - .05, 1.8, '#c94f43', .025).rotation.y = .16; hop(truoc, .68, .09, .46, .62, y0 - .145, 1.8, '#f0c45c', .025).rotation.y = -.1; hop(truoc, .6, .08, .42, .64, y0 - .23, 1.8, '#3d7ea6', .025).rotation.y = .3;
  const coc = new B3.Mesh(new B3.CylinderGeometry(.13, .11, .3, 28), new B3.MeshStandardMaterial({ color: '#fdfaf3', roughness: .4 })); coc.position.set(2.72, .15 - y0, 1.8); coc.castShadow = true; truoc.add(coc);
  [['#e2574c', -.05, .16], ['#3d7ea6', .04, -.12], ['#f0b429', 0, .03]].forEach(([m, x, n]) => { const b = new B3.Mesh(new B3.CylinderGeometry(.018, .018, .42, 10), new B3.MeshStandardMaterial({ color: m })); b.position.set(2.72 + x, .38 - y0, 1.8); b.rotation.z = n; truoc.add(b); });
  const may = new B3.PerspectiveCamera(24, 960 / 560, 1, 40); may.position.set(4.8, -2.8, 2.8 / Math.tan(12 * D));
  return { canh, sau, truoc, may };
}
const chup = {};
function lopHoc(w, h, phan) {
  if (chup.w !== w || chup.h !== h) {
    lop = lop || dungLop(); chup.w = w; chup.h = h;
    for (const p of ['nen', 'ban']) {
      lop.sau.visible = p === 'nen'; lop.truoc.visible = true;
      // lớp nền giữ bóng của bàn trên tường nhưng không vẽ bàn; lớp bàn chỉ có bàn
      lop.truoc.traverse(o => { if (o.material) { o.material.colorWrite = p === 'ban'; o.material.depthWrite = p === 'ban'; } });
      boVe().shadowMap.enabled = true; R.shadowMap.needsUpdate = true;
      const k = chup[p] = document.createElement('canvas'); k.width = w; k.height = h; k.getContext('2d').drawImage(veRa(lop.canh, lop.may, w, h), 0, 0);
    }
    R.shadowMap.enabled = false;
  }
  return chup[phan];
}

// ---------- tải mẫu: người thật quét 3D trong bộ Microsoft Rocketbox (giấy phép MIT), đã chuyển bằng cong-cu/chuyen-nguoi.
// dinh = đỉnh đầu, ti = điểm ảnh cho một mét, x = tâm người trong khung bài giảng; voi = tay với tới bảng
const MAU = {
  co: { tep: 'gv/co', dinh: 74, ti: 455, x: 176, voi: .3, nu: 1, cam: -.205 },
  thay: { tep: 'gv/thay', dinh: 50, ti: 435, x: 176, voi: .19, cam: -.215 }
};
// các vai trong video bài học; k = 't' có lớp tóc, mi rời; 'p' có phụ kiện (mũ, ống nghe)
for (const v of 'minh:t le:tn phucVu:n banTra:t chuSap:tn thuNgan:tn bac:t leTan:tn dongNghiep: bacSi:tpn giaoHang: banVe:tn baCu:tn me:tn quanDoc:t thoTrang:p minhMu:p tho:p taiXe: ban:t banNu:tn'.split(' ')) {
  const [ten, k] = v.split(':'); MAU[ten] = { tep: 'gv/' + ten, dinh: 60, ti: 450, x: 176, voi: .25, nu: /n/.test(k), cam: -.21, toc: /t/.test(k), phu: /p/.test(k) };
}
MAU.co.toc = MAU.thay.toc = true;
const kho = {};
function tai(id) { return kho[id] || (kho[id] = taiMau(id).catch(e => { delete kho[id]; throw e; })); }
async function layAnh(u, mau) {
  const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status);
  const t = new B3.Texture(await createImageBitmap(await r.blob(), { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
  t.flipY = false; t.wrapS = t.wrapT = B3.RepeatWrapping; t.anisotropy = 8; if (mau) t.colorSpace = B3.SRGBColorSpace; t.needsUpdate = true; return t;
}
// Da người: ánh sáng lan vào vùng tối và ửng đỏ ở ranh giới sáng tối, thay cho mặt nhựa
const DA = m => { m.onBeforeCompile = p => { p.fragmentShader = p.fragmentShader.replace('#include <lights_physical_pars_fragment>', THREE_DA(B3.ShaderChunk.lights_physical_pars_fragment)); }; m.customProgramCacheKey = () => 'da'; };
const THREE_DA = s => s.replace('vec3 irradiance = dotNL * directLight.color;', 'float w0 = dot( geometryNormal, directLight.direction ); vec3 wrapDa = clamp( ( vec3( w0 ) + vec3( .24, .08, .04 ) ) / ( 1. + vec3( .24, .08, .04 ) ), 0., 1. ); vec3 irradiance = dotNL * directLight.color;')
  .replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', 'reflectedLight.directDiffuse += wrapDa * directLight.color * BRDF_Lambert( material.diffuseColor );');
async function taiMau(id) {
  const M = MAU[id]; boVe();
  const [g, thanM, thanN, dauM, dauN, tocM, phuM] = await Promise.all([new B3.GLTFLoader().setMeshoptDecoder(B3.MeshoptDecoder).loadAsync(M.tep + '.glb'), layAnh(M.tep + '-than.webp', 1), layAnh(M.tep + '-than-n.webp'), layAnh(M.tep + '-dau.webp', 1), layAnh(M.tep + '-dau-n.webp'), M.toc && layAnh(M.tep + '-toc.webp', 1), M.phu && layAnh(M.tep + '-phu.webp', 1)]);
  const vrm = g.scene, x = {}, hinh = [];
  vrm.traverse(o => {
    if (o.isBone) x[o.name] = o; if (!o.isMesh) return;
    o.frustumCulled = false; o.castShadow = o.receiveShadow = true; if (o.morphTargetDictionary) hinh.push(o);
    if (o.name === 'toc' && !M.toc) o.visible = false; // tóc giấu dưới mũ
    else if (o.name === 'toc') { o.material = new B3.MeshStandardMaterial({ map: tocM, roughness: .74, alphaTest: .42, side: B3.DoubleSide, envMapIntensity: .22, color: '#b9b2ae' }); o.castShadow = false; const k = o.clone(); k.material = o.material.clone(); k.material.alphaTest = .02; k.material.transparent = true; k.material.depthWrite = false; k.renderOrder = 2; k.castShadow = k.receiveShadow = false; them.push([o.parent, k]); hinh.push(k); }
    else if (o.name === 'phu') o.material = new B3.MeshStandardMaterial({ map: phuM, roughness: .38, color: /^(minhMu|tho)$/.test(id) ? '#ffcf2e' : '#ffffff' });
    else { const d = o.name === 'dau'; o.material = new B3.MeshStandardMaterial({ map: d ? dauM : thanM, normalMap: d ? dauN : thanN, roughness: d ? .56 : .82, envMapIntensity: d ? .5 : .6, color: d ? '#f3e4da' : '#ffffff' }); if (d) DA(o.material); }
  });
  for (const [a, k] of them) a.add(k); them.length = 0;
  const mat = ['leftEye', 'rightEye'].map(n => x[n]);
  // bộ điều khiển thân, mặt và mắt theo tên khớp chung
  const nguoi = {
    scene: vrm, lookAt: {}, xuong: n => x[n],
    humanoid: { getNormalizedBoneNode: n => x[n], getRawBoneNode: n => x[n] },
    mat: (n, v) => { for (const o of hinh) { const i = o.morphTargetDictionary?.[n]; if (i != null) o.morphTargetInfluences[i] = v; } },
    update() {
      const p = nguoi.lookAt.target?.position; if (!p) return;
      for (const m of mat) { m.quaternion.identity(); m.updateWorldMatrix(true, false); const l = m.worldToLocal(p.clone()), a = Math.max(-.42, Math.min(.42, Math.atan2(l.x, l.z))), b = Math.max(-.2, Math.min(.13, Math.atan2(l.y, Math.hypot(l.x, l.z)))); m.rotation.set(-b, a, 0, 'YXZ'); }
    }
  };
  return new Nguoi(id, nguoi, M);
}
const them = [];

// ---------- cử chỉ. t = giây từ lúc bắt đầu cử chỉ, n = nhịp nói 0..1, i = thời gian chung cho dao động nghỉ
// Bàn tay: neo (vai/dau/bung), cho = vị trí tính theo chiều dài cánh tay (dau: mét), ngon = hướng ngón, long = hướng lòng bàn tay,
// khuyu = khuỷu tay chĩa về đâu, co = độ gập [cái, trỏ, giữa, áp út, út]. x dương = phía ngoài thân ở mỗi tay.
const MEM = [.25, .18, .24, .3, .36], XOE = [0, .05, .05, .08, .12], CHI = [.75, 0, 1, 1, 1], NAM = [-.35, 1, 1, 1, 1];
const TAY_NGHI = { neo: 'bung', cho: [.035, -.075, .15], ngon: [-.9, -.3, .22], long: [-.1, -.35, -1], khuyu: [.75, -.7, -.35], co: MEM };
const TAY_NGHI2 = { ...TAY_NGHI, cho: [.03, -.05, .175] };
// tay buông tự nhiên bên hông, dùng khi chỉ một tay làm việc
const TAY_BUONG = { neo: 'vai', cho: [.2, -.93, .13], ngon: [.02, -1, .22], long: [-1, 0, .1], khuyu: [.5, 0, -1], co: [.2, .2, .28, .34, .4] };
const s_ = Math.sin, muot = x => { x = kep(x, 0, 1); return x * x * (3 - 2 * x); };
const CU_CHI = {
  // hai tay đan nhẹ trước bụng, thở, đổi chân trụ
  rest: () => ({ T: TAY_NGHI, P: TAY_NGHI2, xoay: 8, cuoi: .55 }),
  // vẫy tay ngang đầu, cổ tay dẫn, nghiêng đầu cười; vẫy xong hạ tay về bụng
  wave: t => t > 3 ? { ...CU_CHI.talk(t - 3, 0), cuoi: .8 } : ({
    P: { neo: 'vai', cho: [.17 + .06 * s_(t * 9), .22, .5], ngon: [.1 + .42 * s_(t * 9 - .5), 1, .1], long: [0, .05, 1], khuyu: [.55, -1, 0], co: XOE },
    T: TAY_BUONG, xoay: 0, nghieng: 5, dauN: -7, dauG: -3 * s_(t * 2), cuoi: 1, may: .3
  }),
  // xoay người về bảng, tay trái mở lòng chỉ vào bảng; nhìn bảng trước rồi quay lại nhìn người học
  point: (t, n, M) => {
    const nhin = t < 1.5 || (t % 6.4 > 4.6);
    return {
      T: { neo: 'vai', cho: [M.voi, .08 + .05 * s_(t * 1.7) + .05 * n, .62], ngon: [1, .24 + .1 * n, .2], long: [-.12, .5, 1], khuyu: [.25, -1, -.1], co: [.05, 0, .1, .2, .28] },
      P: TAY_BUONG, xoay: 24, than: 7, bang: nhin ? 1 : 0, dauG: nhin ? 0 : 3 * n, nghieng: -2, cuoi: .6, may: nhin ? 0 : .25
    };
  },
  // hai tay mở trước ngực, luân phiên nhấn theo nhịp nói
  talk: (t, n) => {
    const p = t * 2.3, a = .5 + .5 * s_(p), b = .5 + .5 * s_(p * .63 + 2.4), hai = muot(s_(t * .8 + .6) * 2);
    return {
      T: { neo: 'vai', cho: [.12 + .15 * a, -.42 + .16 * a + .05 * n, .6], ngon: [.38 + .3 * a, .35 + .25 * a, .85], long: [-.45 + .25 * a, .8, .35], khuyu: [.6, -1, -.35], co: [.1, .08, .16, .24, .3] },
      P: hai > .02 ? { neo: 'vai', cho: [.16 + .14 * b * hai, -.47 + .15 * b * hai, .56], ngon: [.3 + .3 * b, .3 + .2 * b, .88], long: [-.5 + .2 * b, .8, .3], khuyu: [.6, -1, -.35], co: [.1, .1, .18, .26, .32] } : TAY_BUONG,
      xoay: 6 + 5 * s_(t * .55), dauG: 3 * n, dauN: 3 * s_(t * .9), cuoi: .5, may: .25 * a
    };
  },
  // giơ ngón trỏ: "nghe kỹ và đọc theo"
  up: (t, n) => ({
    P: { neo: 'vai', cho: [.24, .12 + .045 * n + .02 * s_(t * 2), .5], ngon: [-.02, 1, .1], long: [-.25, 0, 1], khuyu: [.65, -1, 0], co: CHI },
    T: TAY_BUONG, xoay: 4, nghieng: 2, dauG: 3 * n, dauN: 3, cuoi: .6, may: .6
  }),
  // khum tay sau tai, nghiêng người lắng nghe, gật nhẹ
  listen: t => ({
    P: { neo: 'dau', cho: [.165, -.065, -.005], ngon: [-.12, 1, -.12], long: [.12, .05, 1], khuyu: [.62, -1, .1], co: [.1, .22, .22, .24, .28] },
    T: TAY_BUONG, xoay: -8, gap: 5, nghieng: 5, dauN: 9, dauX: 9, dauG: 3 + 2.5 * s_(t * 3.2), cuoi: .75, may: .55
  }),
  // chống cằm suy nghĩ, tay kia đỡ khuỷu; mắt nhìn lên rồi nhìn người học chờ trả lời
  think: (t, n, M) => ({
    P: { neo: 'dau', cho: [.02, M.cam, .125], ngon: [-.42, .9, .1], long: [-.35, -.1, -1], khuyu: [.35, -1, .25], co: [.2, .25, .95, 1, 1] },
    T: { neo: 'bung', cho: [-.075, .085, .2], ngon: [-1, .05, .1], long: [0, .55, -.8], khuyu: [.9, -.6, 0], co: MEM },
    xoay: 6, dauN: 6, dauG: -2 + 2 * n, tren: t % 5 > 1 && t % 5 < 2.4 ? 1 : 0, cuoi: .4, may: .5
  }),
  // hỏi người đối diện: ngửa một bàn tay, hơi nghiêng đầu
  hoi: (t, n) => ({
    T: { neo: 'vai', cho: [.14 + .04 * n, -.34 + .05 * s_(t * 2.2) + .05 * n, .68], ngon: [.42, .28, .86], long: [-.35, .9, .2], khuyu: [.55, -1, -.3], co: [.05, .06, .12, .2, .26] },
    P: TAY_BUONG, xoay: 4, nghieng: 2, dauN: 6, dauG: 2 * n, cuoi: .5, may: .7
  }),
  // mời, chỉ hướng: đưa bàn tay mở sang bên người đối diện
  moi: (t, n) => ({
    T: { neo: 'vai', cho: [.44, -.2 + .03 * s_(t * 1.6) + .04 * n, .56], ngon: [.92, .12, .4], long: [-.2, .75, .7], khuyu: [.3, -1, -.2], co: [.05, .02, .08, .16, .22] },
    P: TAY_BUONG, xoay: 8, than: 3, dauG: 3 * n, dauN: 2, cuoi: .7, may: .3
  }),
  // nói về mình, cảm ơn, xin lỗi: tay đặt lên ngực, cúi nhẹ
  minh: (t, n) => ({
    P: { neo: 'bung', cho: [-.0, .13, .16], ngon: [-.85, .5, .1], long: [0, 0, -1], khuyu: [.9, -.6, 0], co: MEM },
    T: TAY_BUONG, xoay: 2, gap: 5 * Math.exp(-Math.pow(t - .7, 2) * 3), dauG: 9 * Math.exp(-Math.pow(t - .7, 2) * 3) + 2 * n, dauN: 3, cuoi: .8, may: .2
  }),
  // đồng ý: gật đầu, tay nhấn nhẹ
  gat: (t, n) => ({
    P: { neo: 'vai', cho: [.1, -.42 + .06 * n, .6], ngon: [.2, .3, .9], long: [-.6, .75, .3], khuyu: [.6, -1, -.35], co: [.1, .1, .18, .26, .32] },
    T: TAY_BUONG, xoay: 3, dauG: 8 * Math.exp(-t * .9) * Math.max(0, s_(t * 5.5)) + 2 * n, dauN: 2, cuoi: .8, may: .2
  }),
  // đứng nghe người kia nói: chú ý, thỉnh thoảng gật
  cho: t => ({ T: TAY_NGHI, P: TAY_NGHI2, xoay: 4, dauG: t % 4.2 < .8 ? 4 * s_(t % 4.2 / .8 * Math.PI) : 0, dauN: 3, cuoi: .6, may: .2 }),
  // cầm vô lăng
  lai: (t, n) => ({
    T: { neo: 'vai', cho: [-.12, -.42, .72 + .02 * s_(t)], ngon: [-.35, .75, .5], long: [-.5, -.2, .8], khuyu: [.7, -1, 0], co: [.4, .75, .8, .85, .9] },
    P: { neo: 'vai', cho: [-.12, -.42 + .03 * s_(t * 1.1), .72], ngon: [-.35, .75, .5], long: [-.5, -.2, .8], khuyu: [.7, -1, 0], co: [.4, .75, .8, .85, .9] }, xoay: 0, dauG: 2 * n, cuoi: .6, may: .2
  }),
  // giơ ngón cái, gật đầu cười tươi
  good: (t, n) => ({
    P: { neo: 'vai', cho: [.2, -.13 + .05 * Math.exp(-t * 1.6) * s_(t * 11), .66], ngon: [-.9, .12, .42], long: [-.42, 0, -.9], khuyu: [.8, -.75, 0], co: NAM },
    T: TAY_BUONG, xoay: 2, dauG: 7 * Math.exp(-t * .8) * s_(t * 6) + 2 * n, dauN: -5, cuoi: 1, vui: t < 2.4 ? .75 : .2, may: .4
  }),
  // chưa đúng: đặt tay lên ngực, nghiêng đầu động viên, không chê
  thu: (t, n) => t > 2.6 ? CU_CHI.talk(t - 2.6, n) : ({
    P: { neo: 'bung', cho: [-.0, .13, .16], ngon: [-.85, .5, .1], long: [0, 0, -1], khuyu: [.9, -.6, 0], co: MEM },
    T: TAY_BUONG, xoay: 4, dauN: 9, dauG: 3 + 2 * n, dauX: 4 * s_(t * 4) * Math.exp(-t), cuoi: .35, buon: .25, may: .5
  })
};

// lò xo tắt dần tới hạn cho một dãy số
class Loxo {
  constructor(w) { this.w = w; }
  toi(dich, dt) {
    if (!this.x) { this.x = dich.slice(); this.v = dich.map(() => 0); return this.x; }
    const w = this.w, e = Math.exp(-w * dt);
    for (let i = 0; i < dich.length; i++) { const d = this.x[i] - dich[i], k = (this.v[i] + w * d) * dt; this.x[i] = dich[i] + (d + k) * e; this.v[i] = (this.v[i] - w * k) * e; }
    return this.x;
  }
}
// phép quay đưa cặp trục (x0, n0) lúc nghỉ tới cặp (x1, n1)
function truc(x, n) { x = x.clone().normalize(); n = n.clone().addScaledVector(x, -n.dot(x)).normalize(); return new Matrix4().makeBasis(x, n, x.clone().cross(n)); }
function quay(x0, n0, x1, n1) { return new Q().setFromRotationMatrix(truc(x1, n1).multiply(truc(x0, n0).transpose())); }

// tay cầm điện thoại áp tai, dùng chung với mọi cử chỉ của tay kia
const TAY_DT = { neo: 'dau', cho: [.128, -.1, .04], ngon: [-.18, 1, .06], long: [-1, -.1, .1], khuyu: [.6, -1, .15], co: [.35, .5, .55, .6, .62] };
const NGON = ['Thumb', 'Index', 'Middle', 'Ring', 'Little'], MOI = ['aa', 'ih', 'ou', 'ee', 'oh'];
class Nguoi {
  constructor(id, vrm, M) {
    this.id = id; this.M = M; this.vrm = vrm; this.nu = M.nu; this.s0 = 1;
    this.b = n => vrm.humanoid.getNormalizedBoneNode(n);
    this.goc = new B3.Group(); this.goc.add(vrm.scene);
    this.canh = new B3.Scene(); this.canh.environment = moiTruong(); this.canh.environmentIntensity = .85;
    // đèn chính dịu bên trái, đèn phụ bên phải, đèn viền phía sau tách người khỏi nền
    const den = (m, i, x, y, z) => { const d = new B3.DirectionalLight(m, i); d.position.set(x, y, z); d.target.position.set(0, 1.35, 0); this.canh.add(d, d.target); return d; };
    const d = den(0xfff1e2, 2.1, -1.9, 3.1, 3); den(0xdfeaff, .55, 2.6, 1.9, 2.2); den(0xffffff, 1.5, 1.4, 2.8, -2.6);
    d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -.9, right: .9, top: .8, bottom: -.9, near: 1, far: 7 }); d.shadow.normalBias = .006; d.shadow.bias = -.0006; d.shadow.radius = 5;
    this.canh.add(this.goc);
    vrm.scene.updateMatrixWorld(true);
    const p = n => this.b(n).getWorldPosition(new V());
    this.dai = [p('leftUpperArm').distanceTo(p('leftLowerArm')), p('leftLowerArm').distanceTo(p('leftHand'))]; this.canhTay = this.dai[0] + this.dai[1];
    this.dau0 = p('head'); this.hong0 = p('hips'); this.vai0 = p('leftUpperArm');
    this.dinh = new B3.Box3().setFromObject(vrm.scene).max.y; this.yMat = p('leftEye').y - this.dau0.y; this.zMat = p('leftEye').z - this.dau0.z;
    this.may = new B3.PerspectiveCamera(16, 1, .1, 30); this.khung({ x: M.x, dinh: M.dinh, ti: M.ti, w: RONG, h: CAO });
    this.dich = new B3.Object3D(); this.canh.add(this.dich); vrm.lookAt.target = this.dich;
    
    this.lx = { than: new Loxo(5.5), dau: new Loxo(7), mat: new Loxo(16), mieng: new Loxo(30), mat_: new Loxo(9), T: new Loxo(8.5), P: new Loxo(8.5), nT: new Loxo(13), nP: new Loxo(13) };
    this.chop = 2; this.i = 0;
  }
  // Đặt khung hình w x h (đơn vị vẽ): người đứng ở x, đỉnh đầu ở dinh, mỗi mét cao ti đơn vị.
  khung(k) {
    const c = this.K; if (c && c.x === k.x && c.dinh === k.dinh && c.ti === k.ti && c.w === k.w && c.h === k.h) return;
    this.K = { ...k }; const y = this.dinh - (k.h / 2 - k.dinh) / k.ti, xa = k.h / k.ti / 2 / Math.tan(8 * D);
    this.may.aspect = k.w / k.h; this.may.far = xa + 5; this.may.updateProjectionMatrix(); this.may.position.set((k.w / 2 - k.x) / k.ti, y, xa);
    this.nguoiXem = new V(.15, this.dinh - .1, Math.min(xa, 4));
  }
  camDienThoai(co, ben) {
    if (!this.dt) { this.dt = new B3.Mesh(new B3.RoundedBoxGeometry(.075, .15, .012, 3, .006), new B3.MeshStandardMaterial({ color: '#20262d', roughness: .3 })); this.dt.castShadow = true; this.canh.add(this.dt); }
    this.dt.visible = !!co; if (!co) return;
    const h = this.b((ben > 0 ? 'left' : 'right') + 'Hand'), p = h.getWorldPosition(new V()), d = this.b('head').getWorldPosition(new V());
    this.dt.position.copy(p).lerp(d, .16); this.dt.position.y += .085; this.dt.rotation.set(-.1, ben * (Math.PI / 2 - .25), ben * -.12);
  }
  // vị trí khớp trong hệ trục của người
  cho(n) { const p = this.vrm.scene.worldToLocal(this.b(n).getWorldPosition(new V())); p.x *= this.s0; p.z *= this.s0; return p; }
  doi(q) { return new Q(q.x * this.s0, q.y, q.z * this.s0, q.w); } // phép quay từ hệ của người sang hệ của mẫu
  dat(ten, q, cha) { const l = cha.clone().invert().multiply(q); this.b(ten).quaternion.copy(this.doi(l)); return q; }

  tay(ben, d, nguc, dt) { // ben = 1 tay trái, -1 tay phải
    const ten = ben > 0 ? 'left' : 'right', lx = ben > 0 ? 'T' : 'P', L = this.canhTay, lat = a => new V(a[0] * ben, a[1], a[2]);
    const vai = this.cho(ten + 'UpperArm'), neo = d.neo === 'vai' ? vai.clone().addScaledVector(v3(d.cho).multiply(new V(ben, 1, 1)), L)
      : d.neo === 'dau' ? this.cho('head').add(new V(d.cho[0] * ben, d.cho[1] + this.yMat, d.cho[2]).applyQuaternion(this.qDau))
      : this.cho('spine').add(new V(d.cho[0] * ben, d.cho[1] + .05, d.cho[2]).applyQuaternion(nguc));
    const ng = lat(d.ngon).normalize(), lo = lat(d.long).normalize(), kh = lat(d.khuyu).normalize();
    const rel = neo.sub(vai); // lò xo tính tương đối với vai để tay đi theo thân
    const x = this.lx[lx].toi([rel.x, rel.y, rel.z, ng.x, ng.y, ng.z, lo.x, lo.y, lo.z, kh.x, kh.y, kh.z], dt);
    const toi = new V(x[0], x[1], x[2]), xa = kep(toi.length(), .12, L * .985), h = toi.clone().normalize();
    const [a, b] = this.dai, doc = (a * a - b * b + xa * xa) / (2 * xa), cao = Math.sqrt(Math.max(0, a * a - doc * doc));
    const cuc = new V(x[9], x[10], x[11]); cuc.addScaledVector(h, -cuc.dot(h)).normalize();
    const u = h.clone().multiplyScalar(doc).addScaledVector(cuc, cao), l = h.clone().multiplyScalar(xa).sub(u), n = u.clone().cross(l);
    if (n.lengthSq() < 1e-8) n.set(-ben, 0, 0);
    const X0 = new V(ben, 0, 0), N0 = new V(0, -ben, 0);
    const qU = quay(X0, N0, u, n), qL = quay(X0, N0, l, n), qH = quay(X0, new V(0, -1, 0), new V(x[3], x[4], x[5]), new V(x[6], x[7], x[8]));
    // chia một nửa độ xoắn của bàn tay cho cẳng tay
    const r = qL.clone().invert().multiply(qH), xoan = new Q(r.x, 0, 0, r.w); if (xoan.lengthSq() < 1e-6) xoan.identity(); xoan.normalize(); if (xoan.w < 0) xoan.set(-xoan.x, 0, 0, -xoan.w);
    qL.multiply(new Q().slerp(xoan, .55));
    this.dat(ten + 'UpperArm', qU, this.qVai[lx]); this.dat(ten + 'LowerArm', qL, qU); this.dat(ten + 'Hand', qH, qL);
    // ngón tay
    const co = this.lx['n' + lx].toi(d.co, dt), tr = new V(0, 0, -ben);
    NGON.forEach((f, i) => {
      if (!i) {
        // ngón cái: gập vào lòng bàn tay; số âm là duỗi thẳng ra
        const g = co[0], q1 = new Q().setFromAxisAngle(new V(0, ben, 0), g * .55), q2 = new Q().setFromAxisAngle(new V(ben, 0, 0), g > 0 ? g * .55 : 0);
        this.b(ten + 'ThumbMetacarpal')?.quaternion.copy(this.doi(q1.clone().multiply(q2)));
        this.b(ten + 'ThumbProximal')?.quaternion.copy(this.doi(new Q().setFromAxisAngle(new V(0, ben, 0), g * .75)));
        this.b(ten + 'ThumbDistal')?.quaternion.copy(this.doi(new Q().setFromAxisAngle(new V(0, ben, 0), g * .9))); return;
      }
      const g = co[i] * 86 * D, xoe = (1 - Math.min(1.7, co[i] * 7)) * (i - 2.3) * -.07 * ben;
      ['Proximal', 'Intermediate', 'Distal'].forEach((k, j) => {
        const q = new Q().setFromAxisAngle(tr, g * [.95, 1.12, .75][j]); if (!j) q.premultiply(new Q().setFromAxisAngle(new V(0, 1, 0), -xoe));
        this.b(ten + f + k)?.quaternion.copy(this.doi(q));
      });
    });
  }

  cap(o, dt) {
    const nhe = o.nhe ? 0 : 1, i = this.i += dt, t = nhe ? o.t : Math.min(o.t, .7);
    const nhip = o.noi ? Math.pow(Math.max(0, s_(i * 3.1) * .6 + s_(i * 1.27 + 1) * .4), 1.3) * nhe : 0;
    // o.lat: người đứng bên phải khung, đổi mọi cử chỉ sang bên đối xứng; o.huong = độ xoay thân về phía bạn nói chuyện, o.nhin = độ xoay đầu
    const c0 = (CU_CHI[o.tay] || CU_CHI.rest)(t, nhip, this.M), v = this.vrm, L = o.lat ? -1 : 1, c = { ...c0 };
    if (o.dt) { const nghe = o.tay === 'rest' || o.tay === 'cho'; c.P = TAY_DT; c.T = c0.T === TAY_BUONG || nghe ? TAY_BUONG : c0.T; c.dauN = (c0.dauN || 0) - 4; if (c0.T === TAY_BUONG && !nghe) c.T = c0.P.neo === 'vai' ? { ...c0.P } : TAY_BUONG; }
    c.xoay = ((c0.xoay || 0) + (o.huong || 0)) * L; c.than = (c0.than || 0) * L; c.nghieng = (c0.nghieng || 0) * L; c.dauN = (c.dauN || 0) * L; c.dauX = (c0.dauX || 0) * L;
    if (o.lat) [c.T, c.P] = [c.P, c.T];
    // thân: xoay về bảng, thở, đổi chân trụ
    const tho = s_(i * 1.55) * nhe, tru = (s_(i * .47) + .4 * s_(i * .81 + 2)) * nhe;
    const [xoay, than, gap, ngh] = this.lx.than.toi([c.xoay || 0, c.than || 0, (c.gap || 0) + nhip * 1.2, (c.nghieng || 0)], dt);
    const e = (x, y, z) => new Q().setFromEuler(new V3E(x * D, y * D, z * D));
    this.goc.rotation.y = xoay * D; this.goc.position.x = tru * .008;
    const h = this.b('hips'); h.position.y = (this.h0 ??= h.position.y) + tho * .0015;
    const qHong = this.dat('hips', e(0, 0, tru * 1.3), new Q()), qLung = this.dat('spine', e(gap * .5, than * .4, -tru * .8 + ngh * .4), qHong);
    const qNguc = this.dat('chest', e(gap + tho * .5, than, -tru * .6 + ngh), qLung), qTren = this.b('upperChest') ? this.dat('upperChest', e(gap + tho * .9, than, -tru * .4 + ngh), qNguc) : qNguc;
    for (const [ten, s] of [['left', 1], ['right', -1]]) { const p = this.dat(ten + 'UpperLeg', e(-1, 0, 1.5 * s), qHong); this.dat(ten + 'LowerLeg', e(2, 0, 1.5 * s), p); }
    // đầu: nhìn người học hoặc nhìn bảng, bù lại phần thân đã xoay
    const nhin = c.bang ? 34 * L : (o.nhin || 0) * L, [dx, dg, dn] = this.lx.dau.toi([nhin - xoay * (c.bang ? .6 : 1) + (c.dauX || 0), (c.dauG || 0) + (c.bang ? -3 : 0) - (c.tren ? 7 : 0) + s_(i * .9) * nhe, (c.dauN || 0) + s_(i * .6 + 1) * 1.2 * nhe], dt);
    const qCo = this.dat('neck', e(dg * .4 + gap * .4, dx * .42, dn * .4), qTren); this.qDau = this.dat('head', e(dg, dx, dn), qCo);
    // vai nhấc theo tay
    this.qVai = {};
    for (const [k, s] of [['T', 1], ['P', -1]]) { const y = this.lx[k].x ? this.lx[k].x[1] : -.3, nang = kep((y + .16) * 60, 0, 13); this.qVai[k] = this.dat((s > 0 ? 'left' : 'right') + 'Shoulder', qTren.clone().multiply(e(0, 0, s * nang)), qTren); }
    this.canh.updateMatrixWorld(true);
    this.tay(1, c.T, qTren, dt); this.tay(-1, c.P, qTren, dt);
    if (o.dt || this.dt) this.camDienThoai(o.dt, o.lat ? 1 : -1);
    // mắt
    const lac = Math.floor(i / 1.7), m = this.lx.mat.toi(c.bang ? [2.4 * L, this.nguoiXem.y - .15, 1.4] : o.nhin && !c.tren ? [Math.sin(o.nhin * 1.25 * D) * 2.4 * L, this.dinh - .12, Math.cos(o.nhin * 1.25 * D) * 2.4] : c.tren ? [-1.1, this.nguoiXem.y + .9, 2.4] : [this.nguoiXem.x + (lac * 7 % 5 - 2) * .05 * nhe, this.nguoiXem.y + (lac * 3 % 4 - 2) * .03 * nhe, this.nguoiXem.z], dt);
    this.dich.position.set(m[0], m[1], m[2]);
    // nét mặt, chớp mắt, khẩu hình
    const [cuoi, vui, buon, ngac] = this.lx.mat_.toi([c.cuoi || 0, c.vui || 0, c.buon || 0, c.may || 0], dt), E = { setValue: v.mat };
    if (nhe && i > this.chop + .2) this.chop = i + (lac % 4 === 3 ? .12 : 2 + (lac * 37 % 23) / 9);
    const ch = i > this.chop ? s_(kep((i - this.chop) / .17, 0, 1) * Math.PI) : 0;
    const am = i * 5.6, k = Math.floor(am), f = am - k, loai = k * 7919 % 13 % 5, manh = o.am != null ? o.am : o.noi ? (k * 31 % 17 === 0 ? 0 : .55 + (k * 53 % 7) * .06) * Math.pow(s_(f * Math.PI), .6) : 0;
    const mm = this.lx.mieng.toi(MOI.map((_, q) => q === loai ? manh : q === 0 ? manh * .22 : 0), dt);
    MOI.forEach((n, q) => E.setValue(n, mm[q]));
    const noi_ = Math.min(1, mm.reduce((a, b) => a + b, 0) * 1.6);
    E.setValue('cuoi', cuoi * (1.25 - .45 * noi_) * (1 - vui)); E.setValue('vui', vui * (1 - .5 * noi_)); E.setValue('ma', cuoi * .55 + vui * .5); E.setValue('buon', buon * .7); E.setValue('mayLen', ngac * .5 + nhip * .3 + cuoi * .12); E.setValue('blink', ch);
    v.update(dt);
  }
}
const V3E = B3.Object3D && new B3.Object3D().rotation.constructor; // lớp Euler của three

// Vẽ người vào khung 2D c tại (o.ox, o.oy); q = số điểm ảnh thật cho một đơn vị khung. o.khung đổi cỡ và chỗ đứng, bỏ trống là khung bài giảng.
let bong;
function ve(c, ng, o, q) {
  const K = o.khung || { x: ng.M.x, dinh: ng.M.dinh, ti: ng.M.ti, w: RONG, h: CAO }, ox = o.ox || 0, oy = o.oy || 0; ng.khung(K);
  if (o.nhay) for (const l in ng.lx) ng.lx[l].x = null; // chuyển cảnh: vào ngay tư thế mới
  const dt = kep(ng.luc != null ? o.gio - ng.luc : 0, 0, .1); ng.luc = o.gio;
  if (dt > 0 || o.nhay || !ng.lx.than.x) for (let n = Math.max(1, Math.ceil(dt / .034)), k = 0; k < n; k++) ng.cap(o, dt / n);
  const w = Math.round(K.w * q), h = Math.round(K.h * q); boVe().shadowMap.enabled = !o.nheMay;
  const anh = veRa(ng.canh, ng.may, w, h, 1);
  // bóng mờ của người trên tường
  if (!o.khongBong) {
    bong = bong || document.createElement('canvas'); bong.width = 60; bong.height = 70;
    const b = bong.getContext('2d'); b.imageSmoothingQuality = 'high'; b.drawImage(anh, 0, 0, 60, 70); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#4a2f18'; b.fillRect(0, 0, 60, 70);
    c.save(); c.globalAlpha = .2; c.imageSmoothingQuality = 'high'; c.drawImage(bong, ox + K.w * .042, oy + K.h * .023, K.w, K.h); c.restore();
  }
  c.drawImage(anh, ox, oy, K.w, K.h);
}
return { tai, ve, lopHoc, CU_CHI };
})();
