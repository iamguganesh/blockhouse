// Lot-local +Z faces the road. Keep side returns level with the front wall
// and split the street edge at the actual walk and parking bay.
export function yardFence(box, w, d, path, drive, variant) {
  const x = w / 2 - 0.063, z = d / 2 - 0.063;
  const hedge = variant % 2 === 0;
  const fill = [0x476635, 0x936c49, 0x567537, 0xb4a48a][variant];
  const post = hedge ? 0x968975 : 0x675748;
  function run(horizontal, fixed, a, b, low) {
    const length = b - a;
    if (length < 0.14) return;
    const h = low ? 0.235 : 0.43;
    const n = Math.ceil(length / 1.32);
    const panel = (color, y, height, thickness) => {
      const mid = (a + b) / 2;
      box(color, horizontal ? mid : fixed, y, horizontal ? fixed : mid,
        horizontal ? length : thickness, height, horizontal ? thickness : length);
    };
    panel(fill, h / 2 + 0.02, h, hedge ? 0.12 : 0.055);
    panel(hedge ? 0x73934c : 0xd1bca0, h + 0.026, 0.032, hedge ? 0.108 : 0.078);
    for (let i = horizontal ? 0 : 1; i <= n; i++) {
      if (!horizontal && low && i === n && !(fixed > 0 && drive != null)) continue;
      const at = a + length * i / n;
      box(post, horizontal ? at : fixed, (h + 0.08) / 2, horizontal ? fixed : at,
        0.095, h + 0.08, 0.095);
    }
  }
  run(true, -z, -x, x, false);
  for (const side of [-1, 1]) {
    const split = z - Math.min(2.04, d * 0.43);
    run(false, side * x, -z, split, false);
    run(false, side * x, split, z, true);
  }
  const gaps = [[path - 0.375, path + 0.375]];
  if (drive != null) gaps.push([drive - 0.68, drive + 0.68]);
  let start = -x;
  for (const [left, right] of gaps) {
    run(true, z, start, left, true);
    start = Math.max(start, right);
  }
  run(true, z, start, x, true);
}
