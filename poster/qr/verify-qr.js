// Proves a QR code on a finished poster scans to the right link.
// Usage: node verify-qr.js <poster.html> <width> <height> "<expected link>" [selector=#qr]
// Renders the poster, screenshots it as PNG and as JPEG quality 60 (social-media compression),
// samples every module from the screenshot, then decodes it with a Reed-Solomon check.
// Supports what make-qr.js produces: error correction level M, versions 1-6.
const path = require('path');
const { launch } = require('../lib/browser');
const { encode } = require('./encode');

// GF(256) arithmetic for Reed-Solomon syndromes
const EXP = new Array(512), LOG = new Array(256);
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
const syndromesZero = (cw, ec) => {
  for (let i = 0; i < ec; i++) {
    let s = 0;
    for (const b of cw) s = mul(s, EXP[i]) ^ b;
    if (s) return false;
  }
  return true;
};

// level M block structure: version -> [blocks, codewords per block, EC codewords per block]
const BLOCKS_M = { 1: [1, 26, 10], 2: [1, 44, 16], 3: [1, 70, 26], 4: [2, 50, 18], 5: [2, 67, 24], 6: [4, 43, 16] };
const MASKS = [
  (i, j) => (i + j) % 2 === 0,
  (i) => i % 2 === 0,
  (i, j) => j % 3 === 0,
  (i, j) => (i + j) % 3 === 0,
  (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0,
  (i, j) => ((i * j) % 2) + ((i * j) % 3) === 0,
  (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0,
  (i, j) => (((i + j) % 2) + ((i * j) % 3)) % 2 === 0,
];

function decode(m) {
  const n = m.length, version = (n - 17) / 4, spec = BLOCKS_M[version];
  if (!spec) return { error: `version ${version} is not supported (1-6 only)` };
  const [blocks, perBlock, ec] = spec;
  // function patterns carry no data
  const res = Array.from({ length: n }, () => new Array(n).fill(false));
  const box = (r0, c0, s) => {
    for (let r = r0; r < r0 + s; r++) for (let c = c0; c < c0 + s; c++) if (r >= 0 && c >= 0 && r < n && c < n) res[r][c] = true;
  };
  box(0, 0, 8); box(0, n - 8, 8); box(n - 8, 0, 8);               // finders + separators
  if (version >= 2) box(n - 9, n - 9, 5);                          // alignment pattern
  for (let i = 0; i < n; i++) { res[6][i] = true; res[i][6] = true; }     // timing
  for (let i = 0; i < 9; i++) { res[8][i] = true; res[i][8] = true; }     // format info, top-left
  for (let i = n - 8; i < n; i++) { res[8][i] = true; res[i][8] = true; } // format info, other corners
  for (let k = 0; k < 8; k++) {
    const bits = [];
    let up = true;
    for (let col = n - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let t = 0; t < n; t++) {
        const r = up ? n - 1 - t : t;
        for (const c of [col, col - 1]) if (!res[r][c]) bits.push(m[r][c] ^ (MASKS[k](r, c) ? 1 : 0));
      }
      up = !up;
    }
    const cw = [];
    for (let i = 0; i < blocks * perBlock; i++) cw.push(parseInt(bits.slice(8 * i, 8 * i + 8).join(''), 2));
    // de-interleave: data codewords first, then EC codewords, round-robin across blocks
    const dataLen = perBlock - ec;
    const D = Array.from({ length: blocks }, () => []), E = Array.from({ length: blocks }, () => []);
    let p = 0;
    for (let i = 0; i < dataLen; i++) for (let b = 0; b < blocks; b++) D[b].push(cw[p++]);
    for (let i = 0; i < ec; i++) for (let b = 0; b < blocks; b++) E[b].push(cw[p++]);
    if (!D.every((d, b) => syndromesZero(d.concat(E[b]), ec))) continue;
    const stream = D.flat().map(x => x.toString(2).padStart(8, '0')).join('');
    if (parseInt(stream.slice(0, 4), 2) !== 4) return { error: 'data is not in byte mode' };
    const len = parseInt(stream.slice(4, 12), 2), bytes = [];
    for (let i = 0; i < len; i++) bytes.push(parseInt(stream.slice(12 + 8 * i, 20 + 8 * i), 2));
    return { text: Buffer.from(bytes).toString('utf8'), mask: k, version };
  }
  return { error: 'no mask gives a valid Reed-Solomon codeword' };
}

(async () => {
  const [, , input, w, h, want, selector = '#qr'] = process.argv;
  if (!input || !w || !h || !want) {
    console.error('Usage: node verify-qr.js <poster.html> <width> <height> "<expected link>" [selector=#qr]');
    process.exit(1);
  }
  const expected = encode(want), n = expected.length, N = n + 8;
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  await page.goto('file://' + path.resolve(input));
  await page.evaluate(() => document.fonts.ready);
  const rect = await page.evaluate(sel => {
    const e = document.querySelector(sel);
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width };
  }, selector);
  if (!rect) { console.error(`No element matches ${selector}`); await browser.close(); process.exit(1); }
  const u = rect.w / N;
  console.log(`QR on poster: ${Math.round(rect.w)} px, ${u.toFixed(1)} px per module, version ${(n - 17) / 4}`);
  if (u < 7) console.log('Warning: modules are under 7 px. Make the code bigger or the link shorter.');

  const shots = {
    png: 'data:image/png;base64,' + (await page.screenshot({ type: 'png' })).toString('base64'),
    'jpeg q60': 'data:image/jpeg;base64,' + (await page.screenshot({ type: 'jpeg', quality: 60 })).toString('base64'),
  };
  let ok = true;
  for (const [name, url] of Object.entries(shots)) {
    const lum = await page.evaluate(async ({ url, rect, n, u }) => {
      const img = new Image();
      img.src = url;
      await img.decode();
      const cv = document.createElement('canvas');
      cv.width = img.width; cv.height = img.height;
      const g = cv.getContext('2d');
      g.drawImage(img, 0, 0);
      const out = [];
      for (let r = 0; r < n; r++) {
        const row = [];
        for (let c = 0; c < n; c++) {
          const d = g.getImageData(Math.floor(rect.x + (c + 4.5) * u), Math.floor(rect.y + (r + 4.5) * u), 1, 1).data;
          row.push(0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2]);
        }
        out.push(row);
      }
      return out;
    }, { url, rect, n, u });
    const flat = lum.flat(), cut = (Math.min(...flat) + Math.max(...flat)) / 2;
    const m = lum.map(row => row.map(v => (v < cut ? 1 : 0)));
    let diff = 0;
    m.forEach((row, r) => row.forEach((v, c) => { if (String(v) !== expected[r][c]) diff++; }));
    const res = decode(m), pass = res.text === want;
    ok = ok && pass;
    console.log(`[${name}] ${diff}/${n * n} modules differ from the encoder | decoded: ${res.text !== undefined ? JSON.stringify(res.text) : res.error} | ${pass ? 'MATCH' : 'NO MATCH'}`);
  }
  await browser.close();
  console.log(ok ? 'PASS' : 'FAIL');
  if (!ok) process.exitCode = 1;
})().catch(e => { console.error(e.message); process.exit(1); });
