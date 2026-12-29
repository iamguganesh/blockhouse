// The menu and street signs share the same seven-row pictograms.
const signs = {
  Grocer: [0x376558, [8,20,34,127,42,42,62]],
  "Vegetable shop": [0x518040, [3,15,31,58,52,40,64]],
  "Fruit shop": [0xb24635, [6,8,54,127,127,62,20]],
  Bakery: [0xb36432, [0,0,54,91,127,62,0]],
  "Repair service": [0x39516d, [5,5,7,12,24,48,96]],
  Hotel: [0x704353, [65,65,93,65,127,65,65]],
  Pharmacy: [0x13765d, [28,28,127,127,127,28,28]],
  Bookshop: [0x365580, [0,99,119,119,119,119,28]],
  Florist: [0x9d4667, [8,54,42,54,8,40,24]],
  Café: [0x77432c, [40,20,0,126,125,62,0]],
  Restaurant: [0x943923, [85,85,87,115,34,34,34]],
};
export function shopSign(name) {
  const [color, rows] = signs[name] || signs.Grocer;
  const strokes = [];
  rows.forEach((bits,y) => {
    const line = bits.toString(2).padStart(7,"0");
    for (const run of line.matchAll(/1+/g))
      strokes.push([run.index, y, run[0].length]);
  });
  return {color, strokes};
}
export function signIcon(name) {
  const {color, strokes} = shopSign(name);
  const glyph = strokes.map(([x,y,w]) => `M${x+2} ${y+2}h${w}v1h-${w}Z`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11"><rect x=".5" y=".5" width="10" height="10" rx="2" fill="#${color.toString(16)}" stroke="#ffeac8" stroke-width=".35"/><path fill="#fff5dd" d="${glyph}"/></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
