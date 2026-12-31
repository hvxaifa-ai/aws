// Styled QR code for posters. Usage: node make-qr.js "<link>" <out.svg> [--fg=#hex] [--bg=#hex] [--inset=0.08]
// Default style (ASBG MYU): mint field, ink modules. Finder and alignment patterns are solid so
// phones lock on fast; data modules are slightly inset squares that echo the poster's grid cells.
// Partner work can pass its own colours, e.g. --fg=#3D2216 --bg=#FFFFFF --inset=0 for plain squares.
const fs = require('fs');
const { encode } = require('./encode');

const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')));
const [text, outFile] = args.filter(a => !a.startsWith('--'));
if (!text || !outFile) {
  console.error('Usage: node make-qr.js "<link>" <out.svg> [--fg=#hex] [--bg=#hex] [--inset=0.08]');
  process.exit(1);
}

const rows = encode(text);
const n = rows.length;
const version = (n - 17) / 4;
const q = 4;                    // quiet zone, in modules (QR spec minimum)
const N = n + 2 * q;
const INSET = opt.inset !== undefined ? +opt.inset : 0.08;   // gap on each side of a data module
const MINT = opt.bg || '#1EE37B', INK = opt.fg || '#0A0F10';

const finders = [[0, 0], [0, n - 7], [n - 7, 0]];
// versions 2-6 have exactly one alignment pattern; its top-left corner sits at (n-9, n-9)
const align = version >= 2 && version <= 6 ? [[n - 9, n - 9]] : [];
const inBox = (r, c, [r0, c0], s) => r >= r0 && r < r0 + s && c >= c0 && c < c0 + s;
const isFunction = (r, c) => finders.some(f => inBox(r, c, f, 7)) || align.some(a => inBox(r, c, a, 5));

let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges">`;
out += `<rect width="${N}" height="${N}" fill="${MINT}"/><g fill="${INK}">`;
// solid finder patterns: 7x7 ring + 3x3 centre
for (const [r0, c0] of finders) {
  const x = c0 + q, y = r0 + q;
  out += `<path fill-rule="evenodd" d="M${x} ${y}h7v7h-7z M${x + 1} ${y + 1}v5h5v-5z"/>`;
  out += `<rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
}
// solid alignment pattern: 5x5 ring + 1x1 centre
for (const [r0, c0] of align) {
  const x = c0 + q, y = r0 + q;
  out += `<path fill-rule="evenodd" d="M${x} ${y}h5v5h-5z M${x + 1} ${y + 1}v3h3v-3z"/>`;
  out += `<rect x="${x + 2}" y="${y + 2}" width="1" height="1"/>`;
}
// inset data and timing modules
const s = 1 - 2 * INSET;
rows.forEach((row, r) => [...row].forEach((ch, c) => {
  if (ch === '1' && !isFunction(r, c)) out += `<rect x="${c + q + INSET}" y="${r + q + INSET}" width="${s}" height="${s}"/>`;
}));
out += '</g></svg>';
fs.writeFileSync(outFile, out);

const px = Math.floor(264 / N);
console.log(`wrote ${outFile}: QR version ${version}, ${n}x${n} modules + quiet zone = ${N}.`);
console.log(`Display it at ${N * px} px (${px} px per module) on a 1080 px canvas.`);
if (version > 3) console.log('Warning: long link. Shorten it so the code stays version 2 or 3.');
