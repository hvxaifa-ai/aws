// Layout QA. Usage: node check.js <input.html> <width> <height> [story]
// Checks every absolutely placed block (.poster > .abs) and fails when:
//  - two blocks overlap (text ink plus any box with a background or border, e.g. CTA bars, tiles)
//  - a block sits closer to an edge than 6% of the short side (65 px on 1080 px canvases)
//  - story mode: a block enters the top 270 px or the bottom 340 px (Instagram UI bands)
//  - a brand font (Noto Sans, Source Code Pro) is missing and text falls back to another font
const path = require('path');
const { launch } = require('./lib/browser');

(async () => {
  const [, , input, w, h, mode] = process.argv;
  if (!input || !w || !h) {
    console.error('Usage: node check.js <input.html> <width> <height> [story]');
    process.exit(1);
  }
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  await page.goto('file://' + path.resolve(input));
  await page.evaluate(() => document.fonts.ready);

  const res = await page.evaluate(({ W, H, story }) => {
    const hasBox = el => {
      const cs = getComputedStyle(el);
      const bg = cs.backgroundColor;
      const filled = (bg !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(bg)) || cs.backgroundImage !== 'none';
      const bordered = ['Top', 'Right', 'Bottom', 'Left'].some(s => parseFloat(cs['border' + s + 'Width']) > 0);
      return filled || bordered;
    };
    const blocks = [...document.querySelectorAll('.poster > .abs')].map(el => {
      let t = Infinity, b = -Infinity, l = Infinity, r = -Infinity;
      const add = q => {
        if (!q.width || !q.height) return;
        t = Math.min(t, q.top); b = Math.max(b, q.bottom); l = Math.min(l, q.left); r = Math.max(r, q.right);
      };
      // text ink: every non-empty text node, including text next to icons or highlighted spans
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      while (walker.nextNode()) {
        if (!walker.currentNode.textContent.trim()) continue;
        range.selectNodeContents(walker.currentNode);
        add(range.getBoundingClientRect());
      }
      // images and boxes that paint something (CTA bars, tiles, pills, hairlines)
      [el, ...el.querySelectorAll('*')].forEach(e => {
        if (e.tagName === 'IMG' || e.tagName === 'svg' || hasBox(e)) add(e.getBoundingClientRect());
      });
      return { name: el.className.replace('abs ', ''), t: Math.round(t), b: Math.round(b), l: Math.round(l), r: Math.round(r) };
    }).filter(x => x.t !== Infinity);

    const issues = [];
    const margin = Math.round(Math.min(W, H) * 0.06);
    for (const x of blocks) {
      if (x.l < margin - 1 || x.r > W - margin + 1 || x.t < margin - 1 || x.b > H - margin + 1) {
        issues.push(`${x.name}: closer than ${margin}px to an edge (x ${x.l}..${x.r}, y ${x.t}..${x.b})`);
      }
      if (story && (x.t < 270 || x.b > H - 340)) issues.push(`${x.name}: inside story UI band (y ${x.t}..${x.b})`);
    }
    for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
      const a = blocks[i], c = blocks[j];
      if (a.l < c.r && c.l < a.r && a.t < c.b && c.t < a.b) issues.push(`overlap: ${a.name} (y ${a.t}-${a.b}) and ${c.name} (y ${c.t}-${c.b})`);
    }
    return { blocks, issues };
  }, { W: +w, H: +h, story: mode === 'story' });

  // brand fonts: ask Chromium which installed font actually draws each family
  await page.evaluate(async () => {
    await document.fonts.load('700 40px "Source Code Pro"').catch(() => {});
    for (const [id, font] of [['probe-sans', '800 40px "Noto Sans", sans-serif'], ['probe-mono', '700 40px "Source Code Pro", monospace']]) {
      const s = document.createElement('span');
      s.id = id; s.style.font = font; s.textContent = 'Probe 0123';
      document.body.appendChild(s);
    }
    void document.body.offsetHeight; // force layout, then let a frame paint
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  for (const [id, want] of [['probe-sans', 'Noto Sans'], ['probe-mono', 'Source Code Pro']]) {
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#' + id });
    let fonts = [];
    for (let attempt = 0; attempt < 10 && !fonts.length; attempt++) {
      if (attempt) await new Promise(r => setTimeout(r, 100)); // font data can lag the first layout
      ({ fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId }));
    }
    const used = fonts.map(f => f.familyName);
    if (!used.some(f => f.toLowerCase().startsWith(want.toLowerCase()))) {
      res.issues.push(`font missing: ${want} (text is drawn with ${used.join(', ') || 'an unknown font'})`);
    }
  }

  res.blocks.forEach(b => console.log(`  ${b.name.padEnd(10)} y ${b.t}-${b.b}  x ${b.l}-${b.r}`));
  console.log(res.issues.length ? 'FAIL\n  ' + res.issues.join('\n  ') : 'PASS');
  if (res.issues.length) process.exitCode = 1;
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
