import test from "node:test";
import assert from "node:assert/strict";
import { frontage, marquee, lots } from "./src/frontage.js";
import { street } from "./src/roads.js";
import { roadProfiles, sections, pavement } from "./src/roadmesh.js";

test("outer-row swipes snap back to the curb in either direction", () => {
  for (const a of [0, Math.PI / 2, 0.73]) {
    const cells = frontage(
      [{ type: "road", id: "r", len: 12, x: 0, z: 0, a }],
      () => true,
    );
    for (const [first, last] of [
      [6, 19],
      [19, 6],
    ]) {
      const chosen = marquee(cells, cells[first], cells[last]);
      assert.equal(chosen.length, 16);
      assert.deepEqual(lots(chosen)[0].slice(3, 5), [7, 7]);
      assert.equal(lots(chosen, true).length, 1);
    }
  }
});
test("a drag can start and end on empty ground without selecting the far curb", () => {
  const cells = frontage(
    [{ type: "road", id: "r", len: 10, x: 0, z: 0, a: 0 }],
    () => true,
  );
  const chosen = marquee(cells, { x: -9, z: -12 }, { x: 9, z: -5 });
  assert.equal(chosen.length, 20);
  assert.ok(chosen.every((q) => q.z < 0));
});
function edge(r, p, end, d) {
  const [u, v, nx, nz] = sections(r, p).at(end ? -1 : 0);
  const x = u + d * nx,
    z = v + d * nz,
    c = Math.cos(r.a),
    s = Math.sin(r.a);
  return [r.x + x * c + z * s, r.z - x * s + z * c];
}
test("bends join exactly at both curbs and center, including reverse placement", () => {
  const roads = street([
    { x: 0, z: 0 },
    { x: 12, z: 0 },
    { x: 12, z: 13 },
    { x: 25, z: 13 },
  ]);
  for (const reverse of [false, true]) {
    if (reverse)
      roads.forEach((r, i) => {
        if (i % 2) r.a += Math.PI;
      });
    const profiles = roadProfiles(roads);
    for (let i = 1; i < roads.length; i++) {
      const a = roads[i - 1],
        b = roads[i],
        ra = reverse && (i - 1) % 2,
        rb = reverse && i % 2;
      for (const d of [-2.76, -1.66, 0, 1.66, 2.76]) {
        const [x, z] = edge(a, profiles.get(a), !ra, ra ? -d : d);
        const [u, v] = edge(b, profiles.get(b), rb, rb ? -d : d);
        assert.ok(Math.hypot(x - u, z - v) < 1e-7);
      }
      for (const style of [
        { wide: true },
        { surface: "sand" },
        { level: 3 },
        {},
      ]) {
        const geo = pavement({ ...a, ...style }, profiles.get(a)).geometry;
        assert.ok(geo.attributes.position.array.every(Number.isFinite));
        geo.dispose();
      }
    }
  }
});
