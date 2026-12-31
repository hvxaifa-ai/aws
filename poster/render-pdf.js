// HTML -> print PDF at a physical size. Text, cells and the QR code stay vector.
// Usage: node render-pdf.js <input.html> <output.pdf> <width px> <height px> <page width, e.g. 24in or 80cm> [--crop=px]
// The page height follows the canvas ratio, so the PDF has exactly the poster's proportions.
// --crop=12.5 trims that many px off every side first (e.g. to export a trim-size PDF from a canvas with bleed);
// width, height and page width then describe the cropped result.
const path = require('path');
const { launch } = require('./lib/browser');

(async () => {
  const argv = process.argv.slice(2);
  const cropArg = argv.find(a => a.startsWith('--crop='));
  const crop = cropArg ? +cropArg.slice(7) : 0;
  const [input, output, w, h, pageW] = argv.filter(a => !a.startsWith('--'));
  const m = /^([\d.]+)(in|cm|mm)$/.exec(pageW || '');
  if (!input || !output || !w || !h || !m) {
    console.error('Usage: node render-pdf.js <input.html> <output.pdf> <width px> <height px> <page width: 24in | 80cm | 600mm>');
    process.exit(1);
  }
  const perIn = { in: 1, cm: 2.54, mm: 25.4 }[m[2]];
  const inches = +m[1] / perIn;
  const cssPx = inches * 96;                   // Chromium prints 96 CSS px per inch
  const scale = cssPx / +w;
  if (scale < 0.1 || scale > 2) throw new Error(`page width gives scale ${scale.toFixed(3)}; Chromium allows 0.1 to 2`);
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  await page.goto('file://' + path.resolve(input));
  await page.evaluate(() => document.fonts.ready);
  if (crop) await page.addStyleTag({ content: `html, body { width: ${w}px; height: ${h}px; overflow: hidden; } body > *:first-child { margin: -${crop}px 0 0 -${crop}px; }` });
  await page.emulateMedia({ media: 'screen' });
  const hIn = inches * (+h / +w);
  await page.pdf({ path: output, width: inches + 'in', height: hIn + 'in', scale, printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 }, pageRanges: '1' });
  await browser.close();
  console.log(`wrote ${output}: ${inches.toFixed(2)} x ${hIn.toFixed(2)} in (scale ${scale.toFixed(3)})`);
})().catch(e => { console.error(e.message); process.exit(1); });
