// Cô và thầy giáo 3D của bài giảng ngữ pháp. Chỉ được tải khi mở một bài giảng (xem giang.js).
// GV3.tai('co'|'thay') tải mẫu; GV3.nen/GV3.ban vẽ lớp học và bàn giáo viên; GV3.ve vẽ người theo cử chỉ.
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
function veRa(canh, may, w, h) {
  const r = boVe(), s = r.getSize(new B3.Vector3());
  if (s.x !== w || s.y !== h) r.setSize(w, h, false);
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

// ---------- tải mẫu
const MAU = {
  co: { tep: 'gv/co.vrm', dinh: 74, ti: 500, x: 158, voi: .3, cam: -.2 },
  thay: { tep: 'gv/thay.vrm', dinh: 44, ti: 446, x: 160, voi: .19, cam: -.232, kinh: 1 }
};
const kho = {};
function tai(id) { return kho[id] || (kho[id] = taiMau(id).catch(e => { delete kho[id]; throw e; })); }
async function taiMau(id) {
  boVe();
  const tai_ = new B3.GLTFLoader();
  tai_.register(p => {
    // đọc ảnh thẳng từ tệp, không qua địa chỉ blob: để chạy được cả ở trang chặn blob
    p.loadImageSource = async i => {
      const s = p.json.images[i], buf = await p.getDependency('bufferView', s.bufferView);
      const t = new B3.Texture(await createImageBitmap(new Blob([buf], { type: s.mimeType }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
      t.flipY = false; t.needsUpdate = true; return t;
    };
    return new B3.VRMLoaderPlugin(p);
  });
  const vrm = (await tai_.loadAsync(MAU[id].tep)).userData.vrm;
  return new Nguoi(id, vrm);
}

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

const NGON = ['Thumb', 'Index', 'Middle', 'Ring', 'Little'], MOI = ['aa', 'ih', 'ou', 'ee', 'oh'];
class Nguoi {
  constructor(id, vrm) {
    const M = MAU[id]; this.id = id; this.M = M; this.vrm = vrm;
    B3.VRMUtils.rotateVRM0(vrm);
    // VRM 0 quay mặt về -z trong hệ riêng của nó: đổi dấu x và z để dùng hệ trục của người
    this.s0 = vrm.meta.metaVersion === '0' ? -1 : 1;
    this.b = n => vrm.humanoid.getNormalizedBoneNode(n);
    this.goc = new B3.Group(); this.goc.add(vrm.scene);
    this.canh = new B3.Scene(); this.canh.add(this.goc, new B3.HemisphereLight(0xfffaf4, 0xd9a98c, .95));
    const d = new B3.DirectionalLight(0xfffaf4, 2.25); d.position.set(-1.7, 3.1, 3); d.target.position.set(0, 1.1, 0); d.castShadow = true;
    d.shadow.mapSize.set(1024, 1024); Object.assign(d.shadow.camera, { left: -.9, right: .9, top: .9, bottom: -.9, near: 1, far: 7 }); d.shadow.normalBias = .012; d.shadow.bias = -.0012; d.shadow.radius = 4;
    this.canh.add(d, d.target);
    // chất liệu gốc tô phẳng như tranh; đổi sang chuyển sáng mềm, đổ bóng thật, bỏ viền đen để ra khối 3D
    vrm.scene.traverse(o => {
      o.frustumCulled = false; if (!o.isMesh) return;
      const ds = [].concat(o.material).filter(m => !m.isOutline), mat = /EYE|FaceMouth|FaceEye|FaceBrow/.test(ds.map(m => m.name).join());
      o.castShadow = !mat; o.receiveShadow = !mat;
      if (Array.isArray(o.material)) { o.geometry.groups = o.geometry.groups.filter(g => !o.material[g.materialIndex].isOutline); }
      for (const m of ds) {
        if (!m.isMToonMaterial) continue;
        m.outlineWidthFactor = 0; if (mat) continue;
        if (/SKIN/.test(m.name)) m.color.set('#fbeadf');
        const da = /SKIN/.test(m.name), toc = /HAIR/.test(m.name);
        m.shadingToonyFactor = da ? .35 : .1; m.shadingShiftFactor = da ? .12 : -.02; m.giEqualizationFactor = .35;
        m.shadeColorFactor.set(da ? '#f0b9a2' : toc ? '#8d7f86' : '#a89aa0'); m.shadeMultiplyTexture = m.map;
        m.parametricRimColorFactor.set('#fff1dc').multiplyScalar(da ? .1 : .2); m.parametricRimFresnelPowerFactor = 4; m.rimLightingMixFactor = 1;
      }
    });
    vrm.scene.updateMatrixWorld(true);
    const p = n => this.b(n).getWorldPosition(new V());
    this.dai = [p('leftUpperArm').distanceTo(p('leftLowerArm')), p('leftLowerArm').distanceTo(p('leftHand'))]; this.canhTay = this.dai[0] + this.dai[1];
    this.dau0 = p('head'); this.hong0 = p('hips'); this.vai0 = p('leftUpperArm');
    // máy ảnh: M.ti điểm mỗi mét, đỉnh đầu ở M.dinh
    const dinh = this.dau0.y + (id === 'co' ? .245 : .25), cao = CAO / M.ti;
    this.may = new B3.PerspectiveCamera(16, RONG / CAO, .1, 30);
    const xa = cao / 2 / Math.tan(8 * D), y = dinh - (CAO / 2 - M.dinh) / M.ti;
    this.may.position.set((RONG / 2 - M.x) / M.ti, y, xa);
    this.nguoiXem = new V(0.15, dinh - .1, xa);
    this.dich = new B3.Object3D(); this.canh.add(this.dich); vrm.lookAt.target = this.dich;
    if (M.kinh) this.deoKinh();
    this.lx = { than: new Loxo(5.5), dau: new Loxo(7), mat: new Loxo(16), mieng: new Loxo(30), mat_: new Loxo(9), T: new Loxo(8.5), P: new Loxo(8.5), nT: new Loxo(13), nP: new Loxo(13) };
    this.chop = 2; this.i = 0;
  }
  deoKinh() {
    // kính gọng mảnh, gắn vào xương đầu
    const dau = this.vrm.humanoid.getRawBoneNode('head'), mat = ['leftEye', 'rightEye'].map(n => this.vrm.humanoid.getRawBoneNode(n)), g = new B3.Group();
    const den = new B3.MeshStandardMaterial({ color: '#2a2c38', roughness: .35, metalness: .3 }), s = this.s0, a = dau.worldToLocal(mat[0].getWorldPosition(new V())), y = a.y - .004, z = s * .098, r = .0285, x0 = .0345;
    for (const k of [-1, 1]) {
      const v = new B3.Mesh(new B3.TorusGeometry(r, .0016, 10, 48), den); v.scale.y = .84; v.position.set(k * x0, y, z); v.rotation.y = k * .16 * s; g.add(v);
      const c = new B3.CatmullRomCurve3([v3([k * (x0 + r - .001), y + .006, z - s * .003]), v3([k * .073, y + .008, z - s * .035]), v3([k * .077, y + .004, z - s * .085])]);
      g.add(new B3.Mesh(new B3.TubeGeometry(c, 16, .0014, 8), den));
    }
    const cau = new B3.CatmullRomCurve3([v3([-x0 + r, y + .004, z]), v3([0, y + .009, z + s * .003]), v3([x0 - r, y + .004, z])]);
    g.add(new B3.Mesh(new B3.TubeGeometry(cau, 10, .0015, 8), den)); dau.add(g);
  }
  // vị trí khớp trong hệ trục của người
  cho(n) { const p = this.vrm.scene.worldToLocal(this.b(n).getWorldPosition(new V())); p.x *= this.s0; p.z *= this.s0; return p; }
  doi(q) { return new Q(q.x * this.s0, q.y, q.z * this.s0, q.w); } // phép quay từ hệ của người sang hệ của mẫu
  dat(ten, q, cha) { const l = cha.clone().invert().multiply(q); this.b(ten).quaternion.copy(this.doi(l)); return q; }

  tay(ben, d, nguc, dt) { // ben = 1 tay trái, -1 tay phải
    const ten = ben > 0 ? 'left' : 'right', lx = ben > 0 ? 'T' : 'P', L = this.canhTay, lat = a => new V(a[0] * ben, a[1], a[2]);
    const vai = this.cho(ten + 'UpperArm'), neo = d.neo === 'vai' ? vai.clone().addScaledVector(v3(d.cho).multiply(new V(ben, 1, 1)), L)
      : d.neo === 'dau' ? this.cho('head').add(new V(d.cho[0] * ben, d.cho[1] + .07, d.cho[2]).applyQuaternion(this.qDau))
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
    const c = (CU_CHI[o.tay] || CU_CHI.rest)(t, nhip, this.M), v = this.vrm;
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
    const nhin = c.bang ? 34 : 0, [dx, dg, dn] = this.lx.dau.toi([nhin - xoay * (c.bang ? .6 : 1) + (c.dauX || 0), (c.dauG || 0) + (c.bang ? -3 : 0) - (c.tren ? 7 : 0) + s_(i * .9) * nhe, (c.dauN || 0) + s_(i * .6 + 1) * 1.2 * nhe], dt);
    const qCo = this.dat('neck', e(dg * .4 + gap * .4, dx * .42, dn * .4), qTren); this.qDau = this.dat('head', e(dg, dx, dn), qCo);
    // vai nhấc theo tay
    this.qVai = {};
    for (const [k, s] of [['T', 1], ['P', -1]]) { const y = this.lx[k].x ? this.lx[k].x[1] : -.3, nang = kep((y + .16) * 60, 0, 13); this.qVai[k] = this.dat((s > 0 ? 'left' : 'right') + 'Shoulder', qTren.clone().multiply(e(0, 0, s * nang)), qTren); }
    this.canh.updateMatrixWorld(true);
    this.tay(1, c.T, qTren, dt); this.tay(-1, c.P, qTren, dt);
    // mắt
    const lac = Math.floor(i / 1.7), m = this.lx.mat.toi(c.bang ? [2.4, this.nguoiXem.y - .15, 1.4] : c.tren ? [-1.1, this.nguoiXem.y + .9, 2.4] : [this.nguoiXem.x + (lac * 7 % 5 - 2) * .05 * nhe, this.nguoiXem.y + (lac * 3 % 4 - 2) * .03 * nhe, this.nguoiXem.z], dt);
    this.dich.position.set(m[0], m[1], m[2]);
    // nét mặt, chớp mắt, khẩu hình
    const [cuoi, vui, buon, ngac] = this.lx.mat_.toi([c.cuoi || 0, c.vui || 0, c.buon || 0, c.may || 0], dt), E = v.expressionManager;
    if (nhe && i > this.chop + .2) this.chop = i + (lac % 4 === 3 ? .12 : 2 + (lac * 37 % 23) / 9);
    const ch = i > this.chop ? s_(kep((i - this.chop) / .17, 0, 1) * Math.PI) : 0;
    const am = i * 5.6, k = Math.floor(am), f = am - k, loai = k * 7919 % 13 % 5, manh = o.noi ? (k * 31 % 17 === 0 ? 0 : .55 + (k * 53 % 7) * .06) * Math.pow(s_(f * Math.PI), .6) : 0;
    const mm = this.lx.mieng.toi(MOI.map((_, q) => q === loai ? manh : q === 0 ? manh * .22 : 0), dt);
    MOI.forEach((n, q) => E.setValue(n, mm[q]));
    const noi_ = Math.min(1, mm.reduce((a, b) => a + b, 0) * 1.6);
    E.setValue('relaxed', cuoi * (.8 - .42 * noi_) * (1 - vui)); E.setValue('happy', vui * (1 - .45 * noi_)); E.setValue('sad', buon); E.setValue('Surprised', ngac * .16); E.setValue('blink', ch * (1 - vui * .9));
    v.update(dt);
  }
}
const V3E = B3.Object3D && new B3.Object3D().rotation.constructor; // lớp Euler của three

// Vẽ người vào khung 2D c (đã đặt tỉ lệ 960x560); q = số điểm ảnh thật cho một đơn vị khung.
let bong;
function ve(c, ng, o, q) {
  const dt = kep(ng.luc ? o.gio - ng.luc : 0, 0, .1); ng.luc = o.gio;
  for (let n = Math.max(1, Math.ceil(dt / .034)), k = 0; k < n; k++) ng.cap(o, dt / n);
  const w = Math.round(RONG * q), h = Math.round(CAO * q), anh = (boVe().shadowMap.enabled = !o.nheMay, veRa)(ng.canh, ng.may, w, h);
  // bóng mờ của người trên tường
  bong = bong || document.createElement('canvas'); bong.width = 60; bong.height = 70;
  const b = bong.getContext('2d'); b.imageSmoothingQuality = 'high'; b.drawImage(anh, 0, 0, 60, 70); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#4a2f18'; b.fillRect(0, 0, 60, 70);
  c.save(); c.globalAlpha = .2; c.imageSmoothingQuality = 'high'; c.drawImage(bong, 20, 13, RONG, CAO); c.restore();
  c.drawImage(anh, 0, 0, RONG, CAO);
}
return { tai, ve, lopHoc, CU_CHI };
})();
