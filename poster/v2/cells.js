// Draws cells on the poster's module grid. Coordinates are in modules, not pixels.
window.Cells = (() => {
  const host = () => document.querySelector('.cells');
  const m = () => parseFloat(getComputedStyle(document.querySelector('.poster')).getPropertyValue('--m'));
  const mk = (c, r, w, h, cls) => {
    const u = m(), d = document.createElement('div');
    d.className = 'cell ' + cls;
    Object.assign(d.style, {
      left: (c * u - 0.75) + 'px', top: (r * u - 0.75) + 'px',
      width: (w * u + 1.5) + 'px', height: (h * u + 1.5) + 'px',
    });
    host().appendChild(d);
  };
  const KIND = { X: 'mint', D: 'mint-600', T: 'teal', G: 'grad', S: 'surface', o: 'o' };
  return {
    // outlined field of cells
    outline(c, r, w, h) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) mk(c + i, r + j, 1, 1, 'o'); },
    // one filled block, optionally larger than one cell
    fill(c, r, w = 1, h = 1, kind = 'mint') { mk(c, r, w, h, kind); },
    // pixel glyph from strings: X mint, D mint-600, T teal, G gradient, S surface, o outline, . empty
    glyph(c, r, rows) { rows.forEach((row, j) => [...row].forEach((ch, i) => { if (KIND[ch]) mk(c + i, r + j, 1, 1, KIND[ch]); })); },
  };
})();
