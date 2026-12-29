// Bake four courses of stone into the garden mesh. Fit whole pavers to
// each run, including the corners, without filling the lawn or the house.
export function foundationTiles(box, x, z, width, depth, top, compact = false) {
  const tones = [0xbeb8aa, 0xcac3b4, 0xb6b1a6, 0xc2bdaf, 0xc8bfae];
  const joint = compact ? 0.009 : 0.016;
  const side = compact ? width * 0.076 : Math.min(0.44, width * 0.121);
  const end = compact ? 0.1 : Math.min(0.48, depth * 0.137);
  const pitch = compact ? 0.25 : 0.42;
  function course(cx, cz, w, d, horizontal, offset) {
    const run = horizontal ? w : d;
    const count = Math.max(1, Math.round(run / pitch));
    const step = run / count;
    box(0x756f64, cx, top - 0.023, cz, w, 0.026, d);
    for (let i = 0; i < count; i++) {
      const along = (i + 0.5) * step - run / 2;
      box(
        tones[(i * 3 + offset) % tones.length],
        cx + (horizontal ? along : 0),
        top - 0.011,
        cz + (horizontal ? 0 : along),
        (horizontal ? step : w) - joint,
        0.022,
        (horizontal ? d : step) - joint,
      );
    }
  }
  for (const sign of [-1, 1]) {
    course(x, z + (sign * (depth - end)) / 2, width, end, true, 1 + sign);
    course(
      x + (sign * (width - side)) / 2,
      z,
      side,
      depth - 2 * end,
      false,
      3 + sign,
    );
  }
}
