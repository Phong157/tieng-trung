// node chup-canh.js <thư mục ra> [cảnh…]   (cần playwright; ảnh PNG, đổi sang WebP bằng Pillow, xem README trong thư mục này)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [, , ra, ...ten] = process.argv, goc = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  p.on('pageerror', e => console.log('LỖI', e.stack));
  await p.setContent('<body></body>'); await p.addScriptTag({ path: path.join(goc, 'ba-chieu.min.js') }); await p.addScriptTag({ path: path.join(__dirname, 'dung-canh.js') });
  for (const t of ten.length ? ten : await p.evaluate(() => dungCanh.ten)) for (const f of ['nen', 'truoc']) {
    const u = await p.evaluate(([t, f]) => dungCanh(t, f), [t, f]); if (u) fs.writeFileSync(path.join(ra, t + (f === 'nen' ? '' : '-t') + '.png'), Buffer.from(u.split(',')[1], 'base64'));
  }
  await b.close();
})().catch(e => { console.log(e.message); process.exit(1); });
