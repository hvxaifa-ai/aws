// QR encoder for the poster toolkit. encode(text) returns the module matrix as an array of
// '0'/'1' strings, error correction level M. It uses the QR library that ships inside npm
// (qrcode-terminal), so it needs no install and no internet. ASCII links only.
const fs = require('fs');
const path = require('path');

function findLib() {
  const bin = path.dirname(process.execPath);
  const roots = [path.resolve(bin, '..', 'lib', 'node_modules'), '/usr/lib/node_modules', '/usr/local/lib/node_modules'];
  try {
    for (const d of fs.readdirSync('/usr/lib')) if (d.startsWith('nodejs')) roots.push(path.join('/usr/lib', d, 'lib', 'node_modules'));
  } catch {}
  const candidates = [];
  try { candidates.push(path.dirname(require.resolve('qrcode-terminal/package.json'))); } catch {}
  for (const r of roots) candidates.push(path.join(r, 'npm', 'node_modules', 'qrcode-terminal'), path.join(r, 'qrcode-terminal'));
  const hit = candidates.find(c => fs.existsSync(path.join(c, 'vendor', 'QRCode', 'index.js')));
  if (!hit) throw new Error('QR library not found. Install it: npm i qrcode-terminal');
  return hit;
}

function encode(text) {
  const lib = findLib();
  const QRCode = require(path.join(lib, 'vendor', 'QRCode'));
  const Level = require(path.join(lib, 'vendor', 'QRCode', 'QRErrorCorrectLevel'));
  const qr = new QRCode(-1, Level.M);
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  const rows = [];
  for (let r = 0; r < n; r++) {
    let s = '';
    for (let c = 0; c < n; c++) s += qr.isDark(r, c) ? '1' : '0';
    rows.push(s);
  }
  return rows;
}

module.exports = { encode };
