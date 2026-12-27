"""Nén mẫu VRM 0.x của cô và thầy giáo cho bài giảng ngữ pháp.

Dùng: python3 nen-vrm.py <co|thay> <vào.vrm> <ra.vrm>     (cần Pillow và numpy)
Mẫu gốc: AvatarSample_A (cô) và AvatarSample_C (thầy) của VRoid Project, xem GIAYPHEP.txt.
- bỏ ảnh đại diện, bỏ biểu cảm không dùng, đổi ảnh sang WebP, gộp các mảng tóc cùng chất liệu
- thầy: đổi áo khoác sang xanh đậm và kem, mắt sang nâu, bỏ găng tay
"""
import io, json, struct, sys
import numpy as np
from PIL import Image, ImageDraw

KIEU = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}
SO = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
GIU = {'neutral', 'a', 'i', 'u', 'e', 'o', 'blink', 'blink_l', 'blink_r', 'joy', 'fun', 'sorrow', 'surprised'}

ai, vao, ra = sys.argv[1:4]
b = open(vao, 'rb').read()
n = struct.unpack('<I', b[12:16])[0]
j = json.loads(b[20:20 + n])
goc = b[28 + n:]


def lat(i):
    v = j['bufferViews'][i]
    o = v.get('byteOffset', 0)
    return goc[o:o + v['byteLength']]


def doc(i):
    a = j['accessors'][i]
    o = a.get('byteOffset', 0)
    k = SO[a['type']]
    return np.frombuffer(lat(a['bufferView']), KIEU[a['componentType']], a['count'] * k, o).reshape(-1, k)


bo, views, accs = bytearray(), [], []


def them(d, target=None):
    while len(bo) % 4:
        bo.append(0)
    v = {'buffer': 0, 'byteOffset': len(bo), 'byteLength': len(d)}
    if target:
        v['target'] = target
    bo.extend(d)
    views.append(v)
    return len(views) - 1


def acc(m, loai, ct, target=None, norm=False, minmax=False):
    a = {'bufferView': them(m.tobytes(), target), 'componentType': ct, 'count': len(m), 'type': loai}
    if norm:
        a['normalized'] = True
    if minmax:
        a['min'], a['max'] = m.min(0).tolist(), m.max(0).tolist()
    accs.append(a)
    return len(accs) - 1


def thua(m):
    """Accessor thưa: chỉ ghi những đỉnh có dịch chuyển."""
    idx = np.flatnonzero(np.abs(m).max(1) > 1e-6)
    if not len(idx):
        idx = np.array([0])
    val = m[idx].astype(np.float32)
    lo, hi = np.minimum(val.min(0), 0), np.maximum(val.max(0), 0)
    accs.append({'componentType': 5126, 'count': len(m), 'type': 'VEC3', 'min': lo.tolist(), 'max': hi.tolist(), 'sparse': {
        'count': len(idx), 'indices': {'bufferView': them(idx.astype(np.uint16).tobytes()), 'componentType': 5123},
        'values': {'bufferView': them(val.tobytes())}}})
    return len(accs) - 1


vrm = j['extensions']['VRM']
# ---- biểu cảm
nhom = [g for g in vrm['blendShapeMaster']['blendShapeGroups'] if (g['presetName'] if g['presetName'] != 'unknown' else g['name']).lower() in GIU]
dung = sorted({x['index'] for g in nhom for x in g['binds']})
moi = {c: i for i, c in enumerate(dung)}
for g in nhom:
    for x in g['binds']:
        x['index'] = moi[x['index']]
vrm['blendShapeMaster']['blendShapeGroups'] = nhom

# ---- ảnh
anh = [Image.open(io.BytesIO(lat(x['bufferView']))) for x in j['images']]
ten = [x.get('name', '') for x in j['images']]


def tim(khuc):
    return next(i for i, t in enumerate(ten) if khuc in t and 'nml' not in t and 'out' not in t)


def tay_tran():
    """Tô màu da lên phần găng tay: lấy các tam giác gắn với xương bàn tay."""
    xuong = {b_['node'] for b_ in vrm['humanoid']['humanBones'] if any(k in b_['bone'] for k in ('Hand', 'Thumb', 'Index', 'Middle', 'Ring', 'Little'))}
    ib = tim('Body_00')
    nd = next(x for x in j['nodes'] if x.get('name') == 'Body' and 'mesh' in x)
    khop = j['skins'][nd['skin']]['joints']
    im = anh[ib].convert('RGBA')
    W, H = im.size
    mask = Image.new('L', im.size, 0)
    ve = ImageDraw.Draw(mask)
    for p in j['meshes'][nd['mesh']]['primitives']:
        if 'Body_00' not in j['materials'][p['material']]['name']:
            continue
        at = p['attributes']
        J, Wt, uv, I = doc(at['JOINTS_0']), doc(at['WEIGHTS_0']), doc(at['TEXCOORD_0']), doc(p['indices']).reshape(-1, 3)
        la = np.isin(np.array(khop)[J], list(xuong))
        nang = (la * Wt).sum(1) > .3
        for t in I[nang[I].any(1)]:
            ve.polygon([(float(uv[k][0]) * W, float(uv[k][1]) * H) for k in t], fill=255, outline=255)
    a, m = np.array(im).astype(np.int16), np.array(mask) > 0
    sang = a[..., :3].mean(2)
    da = m & (sang > 170) & (a[..., 3] > 200)
    gang = m & (sang <= 170)
    print('găng tay:', int(gang.sum()), 'điểm ảnh; da:', int(da.sum()))
    a[gang, :3] = np.median(a[da][:, :3], axis=0)
    a[gang, 3] = 255
    anh[ib] = Image.fromarray(a.astype(np.uint8), 'RGBA')


def pha(i, ham):
    a = np.array(anh[i].convert('RGBA')).astype(np.float32)
    a[..., :3] = np.clip(ham(a[..., :3]), 0, 255)
    anh[i] = Image.fromarray(a.astype(np.uint8), 'RGBA')


if ai == 'thay':
    tay_tran()

    def ao(c):
        s = c.mean(2, keepdims=True).copy()
        h, w = s.shape[:2]
        co = s[int(.12 * h):int(.215 * h), int(.505 * w):int(.63 * w)]
        co[co > 70] = 45                                           # xoá chữ hiệu trên cổ áo
        do = (c[..., :1] - c[..., 1:2]) > 40                      # dây kéo đỏ giữ nguyên
        dam = np.array([34, 58, 98]) + (s - 40) * np.array([.9, 1., 1.25])
        nhat = np.array([238, 230, 214]) + (s - 168) * np.array([.75, .8, .9])
        k = np.clip((s - 85) / 40, 0, 1)
        return np.where(do, c, dam * (1 - k) + nhat * k)
    pha(tim('Tops_01'), ao)
    pha(tim('Bottoms_01'), lambda c: np.array([66, 62, 60]) + (c.mean(2, keepdims=True) - 30) * 1.1)

    def mat(c):
        s = c @ np.array([.5, .3, .2], np.float32)
        return s[..., None] * np.array([1.05, .74, .5]) + np.array([12, 6, 2])
    pha(tim('EyeIris'), mat)

for i, im in enumerate(anh):
    t = ten[i]
    toi_da = 1024
    if t == 'Thumbnail':
        im, toi_da = Image.new('RGB', (4, 4)), 4
    elif 'nml' in t or 'Shoes' in t or 'Bottoms' in t or 'spe' in t:
        toi_da = 512
    if 'Tops' in t or 'Body_00' in t and 'nml' not in t:
        toi_da = 1536
    if max(im.size) > toi_da:
        k = toi_da / max(im.size)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    if im.mode not in ('RGB', 'RGBA'):
        im = im.convert('RGBA')
    f = io.BytesIO()
    im.save(f, 'WEBP', quality=88, method=6, exact=True)
    j['images'][i] = {'name': t, 'mimeType': 'image/webp', 'bufferView': them(f.getvalue())}
print('ảnh', len(bo))

# ---- khung lưới
nho = {}


def thuoc(k, i):
    if (k, i) in nho:
        return nho[k, i]
    m = doc(i)
    if k == 'NORMAL':
        q = np.zeros((len(m), 4), np.int8)
        q[:, :3] = np.round(m / np.maximum(np.linalg.norm(m, axis=1, keepdims=True), 1e-9) * 127)
        accs.append({'bufferView': them(q.tobytes(), 34962), 'componentType': 5120, 'count': len(m), 'type': 'VEC3', 'normalized': True})
        views[-1]['byteStride'] = 4
        r = len(accs) - 1
    elif k == 'WEIGHTS_0':
        q = np.round(m / m.sum(1, keepdims=True) * 255).astype(np.int16)
        q[np.arange(len(q)), q.argmax(1)] += 255 - q.sum(1)
        r = acc(q.astype(np.uint8), 'VEC4', 5121, 34962, True)
    elif k == 'JOINTS_0':
        r = acc(m.astype(np.uint8) if m.max() < 256 else m, 'VEC4', 5121 if m.max() < 256 else 5123, 34962)
    elif k == 'POSITION':
        r = acc(m, 'VEC3', 5126, 34962, minmax=True)
    else:
        r = acc(m, j['accessors'][i]['type'], j['accessors'][i]['componentType'], 34962)
    nho[k, i] = r
    return r


tnho = {}
for m in j['meshes']:
    gop = {}
    for p in m['primitives']:
        gop.setdefault((p['material'], tuple(sorted(p['attributes'].items()))), []).append(p)
    ds = []
    for (mat_, at), ps in gop.items():
        I = np.concatenate([doc(p['indices']) for p in ps])
        nh = I.max() < 65536
        q = {'attributes': {k: thuoc(k, i) for k, i in at}, 'indices': acc(I.astype(np.uint16 if nh else np.uint32), 'SCALAR', 5123 if nh else 5125, 34963), 'material': mat_, 'mode': 4}
        if ps[0].get('targets'):
            q['targets'] = []
            for c in dung:
                k = ps[0]['targets'][c]['POSITION']
                if k not in tnho:
                    tnho[k] = thua(doc(k))
                q['targets'].append({'POSITION': tnho[k]})
        ds.append(q)
    m['primitives'] = ds
    m.pop('extras', None)
    m.pop('weights', None)
for s in j['skins']:
    s['inverseBindMatrices'] = acc(doc(s['inverseBindMatrices']), 'MAT4', 5126)

j['accessors'], j['bufferViews'] = accs, views
for t in j['textures']:
    t['extensions'] = {'EXT_texture_webp': {'source': t.pop('source')}}
j['extensionsUsed'] = sorted(set(j['extensionsUsed']) | {'EXT_texture_webp', 'KHR_mesh_quantization'})
j['extensionsRequired'] = sorted(set(j.get('extensionsRequired', [])) | {'EXT_texture_webp', 'KHR_mesh_quantization'})
while len(bo) % 4:
    bo.append(0)
j['buffers'] = [{'byteLength': len(bo)}]
js = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
open(ra, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(bo)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bo), b'BIN\0') + bytes(bo))
print(ai, len(b), '->', 28 + len(js) + len(bo), 'biểu cảm', len(dung))
