// Small pixel icons, drawn the same way as the chip mark: square pixels on a 9 x 9 grid.
// Generic pictograms only; they never imitate a platform's logo.
// Usage: <span class="px-icon" data-icon="globe"></span>, then PixelIcons.render().
// Size comes from the element's width/height; colour from CSS `color` (currentColor).
window.PixelIcons = (() => {
  const SET = {
    // order online
    globe: [
      '...XXX...',
      '.XX.X.XX.',
      '.X..X..X.',
      'XXXXXXXXX',
      'X...X...X',
      'XXXXXXXXX',
      '.X..X..X.',
      '.XX.X.XX.',
      '...XXX...',
    ],
    // photo social (a generic camera with a viewfinder bump, not the Instagram glyph)
    camera: [
      '.........',
      '..XXX....',
      'XXXXXXXXX',
      'X.......X',
      'X..XXX..X',
      'X..X.X..X',
      'X..XXX..X',
      'X.......X',
      'XXXXXXXXX',
    ],
    // social page (a generic speech bubble)
    chat: [
      '.........',
      'XXXXXXXXX',
      'X.......X',
      'X.XXXXX.X',
      'X.......X',
      'X.XXX...X',
      'X.......X',
      'XXXXXXXXX',
      '.XX......',
    ],
    // call (a classic handset)
    phone: [
      'XXX......',
      'XXXX.....',
      'XXX......',
      '.XX......',
      '.XXX.....',
      '..XXX....',
      '...XXX.XX',
      '....XXXXX',
      '.....XXXX',
    ],
  };
  const svg = rows => {
    const n = rows.length;
    let r = '';
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'X') r += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" fill="currentColor" width="100%" height="100%">${r}</svg>`;
  };
  return {
    render() { document.querySelectorAll('.px-icon[data-icon]').forEach(el => { el.innerHTML = svg(SET[el.dataset.icon]); }); },
  };
})();
