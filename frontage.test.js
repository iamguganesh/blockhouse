import assert from "node:assert/strict";
import test from "node:test";
import { frontage, lots, selection } from "./src/frontage.js";
import { fresh, make, normalize } from "./src/sim.js";
import { facility } from "./src/life.js";
import { growZones } from "./src/zone.js";
import { slots } from "./src/civic.js";
const r = make("road", 0, 0, Math.PI / 2, 18);
const cells = frontage([r], () => true);
test("one filled street grows mixed sizes with doors facing its pavement", () => {
  const plots = lots(selection(cells, cells[0], null, "Fill"));
  assert.deepEqual(
    plots.map((p) => p[3]),
    [3, 5, 7],
  );
  const s = fresh();
  s.objects.push(r);
  s.zones = [{ plots, kind: "house" }];
  for (let i = 0; i < 3; i++) {
    const o = growZones(s, 4);
    assert.ok(Math.abs(facility(o).entrance.x) < 2);
  }
  normalize(s);
  assert.equal(s.objects.at(-1).lotW, 7);
});
test("marquee and paint allow a small house but do not spawn behind another lot", () => {
  const four = selection(cells, cells[0], cells[5], "Marquee");
  assert.equal(four.length, 4);
  assert.equal(lots(four)[0][3], 3);
  assert.equal(lots(four, true).length, 0);
  assert.equal(lots(cells.filter((q) => q.row > 0)).length, 0);
  assert.equal(frontage([{ ...r, highway: true }], () => true).length, 0);
});
test("commercial cells grow employable shops and persist pending development", () => {
  const s = fresh();
  s.objects.push(r);
  s.zones = [{ kind: "store", plots: lots(cells) }];
  const shop = growZones(s, 4);
  assert.equal(shop.type, "store");
  assert.ok(slots(shop) > 0);
  const reloaded = normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(growZones(reloaded, 4).type, "store");
});
