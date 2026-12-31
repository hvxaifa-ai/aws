// HTML -> PNG. Usage: node render.js <input.html> <output.png> [width=1920] [height=1080] [scale=1]
// scale > 1 renders at a higher pixel density for print (e.g. 3 turns 1200x3000 into 3600x9000).
const path = require('path');
const { launch } = require('./lib/browser');

(async () => {
  const [, , input, output, w = '1920', h = '1080', scale = '1'] = process.argv;
  if (!input || !output) {
    console.error('Usage: node render.js <input.html> <output.png> [width] [height] [scale]');
    process.exit(1);
  }
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +scale });
  await page.goto('file://' + path.resolve(input));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: output, fullPage: false });
  await browser.close();
  console.log(`rendered ${output} (${w * scale}x${h * scale})`);
})().catch(e => { console.error(e.message); process.exit(1); });
