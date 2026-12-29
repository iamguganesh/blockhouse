import assert from "node:assert/strict";
import test from "node:test";
import { plantingGaps, suggestedParcel, footprintsOverlap, frontage, lots, selection } from "./src/frontage.js";
import { fresh, make, normalize } from "./src/sim.js";
import { facility } from "./src/life.js";
import { growZones, cancelZone } from "./src/zone.js";
import { slots } from "./src/civic.js";
const r = make("road", 0, 0, Math.PI / 2, 18);
const cells = frontage([r], () => true);
test("one filled street grows mixed sizes with doors facing its pavement", () => {
  const plots = lots(selection(cells, cells[0], null, "Fill"));
  assert.deepEqual(
    plots.map((p) => p[3]),
    [5, 5, 5],
  );
  const s = fresh();
  s.objects.push(r);
  s.zones = [{ plots, kind: "house" }];
  for (let i = 0; i < 3; i++) {
    const o = growZones(s, 4);
    assert.ok(Math.abs(facility(o).entrance.x) < 2);
  }
  normalize(s);
  assert.equal(s.objects.at(-1).lotW, 5);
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

test("opposite four-row grids pack a full 8 by 8 block from either drag direction", () => {
  const rows = [make("road", 0, 0, 0, 16), make("road", 0, 20, 0, 16)];
  const grid = frontage(rows, () => true);
  const first = grid.find((c) => c.z > 0 && c.x < -6 && c.row === 0);
  const last = grid.find((c) => c.z > 10 && c.z < 20 && c.x > 6 && c.row === 0);
  for (const [a, b] of [
    [first, last],
    [last, first],
  ]) {
    const selected = selection(grid, a, b, "Marquee");
    assert.equal(selected.length, 64);
    const plots = lots(selected);
    assert.equal(plots.length, 4);
    for (const p of plots) assert.deepEqual(p.slice(3, 5), [7, 7]);
  }
});
test("a single curb cell is buildable, obstacles split lots and no rear lots appear", () => {
  assert.deepEqual(lots([cells[0]])[0].slice(3, 5), [1, 1]);
  const side = cells.filter((q) => q.strip === cells[0].strip && q.col !== 4);
  assert.deepEqual(
    lots(side).map((p) => p.slice(3, 5)),
    [
      [7, 7],
      [7, 7],
    ],
  );
});
test("zero demand waits without starving housing, then workers attract industry", () => {
  const s = fresh();
  const road = make("road", 0, 0, 0, 24);
  s.objects.push(road);
  const queue = (kind, x) => ({
    grid: true,
    kind,
    plots: [[x, -4, 0, 3, 3, road.id]],
  });
  s.zones = [queue("factory", -8), queue("house", 0), queue("store", 8)];
  const house = growZones(s, 4);
  assert.equal(house.type, "flat");
  assert.equal(growZones(s, 20), false);
  house.units[0].occupied = true;
  const saved = normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(growZones(saved, 1), false);
  const plant = growZones(saved, 20);
  assert.equal(plant.type, "factory");
  assert.ok(plant.industry && slots(plant) > 0);
  assert.equal(growZones(saved, 20).type, "store");
});

test("releasing a partially built zone refunds remaining reservations exactly once", () => {
  const s = fresh();
  s.purchases.flat = 2;
  const road = make("road", 0, 0, 0, 24);
  s.objects.push(road);
  const zone = {
    kind: "house",
    grid: true,
    plots: [
      [0, -4, 0, 3, 3, road.id, 8000],
      [4, -4, 0, 3, 3, road.id, 8400],
    ],
  };
  s.zones = [zone];
  s.money -= 16400;
  const house = growZones(s, 4);
  assert.ok(cancelZone(s, zone));
  assert.ok(!cancelZone(s, zone));
  assert.equal(s.money, 40000);
  assert.equal(s.purchases.flat, 1);
  assert.ok(s.objects.includes(house));
});

test("a wide street keeps priority over a diagonal side road without duplicate cells", () => {
  const major = { ...make("road",0,0,0,20), wide:true };
  const minor = make("road",0,0,0.8,26);
  const fits = q => ![major,minor].some(r => footprintsOverlap(q,r));
  const grid = frontage([minor,major],fits);
  assert.deepEqual(grid,frontage([major,minor],fits));
  assert.ok(grid.some(q => q.road === minor.id));
  const boxes = grid.map(q => ({...q,lotW:1.96,lotD:1.96}));
  boxes.forEach((b,i) => assert.ok(!boxes.slice(i+1).some(q => footprintsOverlap(b,q))));
});

test("a stepped frontage preserves deep yards and balances five columns", () => {
  const selected = cells.filter(q => q.strip === cells[0].strip && q.col < 7 &&
    q.row < (q.col < 5 ? 3 : 2));
  assert.deepEqual(lots(selected).map(p => p.slice(3,5)), [[5,5],[3,5],[3,3]]);
});

test("one tap previews a garden or business parcel even at a street end", () => {
  for (const anchor of [cells[0], cells[15], cells.at(-1)]) {
    const garden = suggestedParcel(cells, anchor, 3);
    assert.ok(garden.includes(anchor));
    assert.deepEqual(lots(garden)[0].slice(3,5),[5,7]);
    assert.deepEqual(lots(suggestedParcel(cells,anchor),true)[0].slice(3,5),[7,7]);
  }
});

test("short consecutive and reversed road segments share frontage on both sides",()=>{
  const roads=[0,2,4,6].map((x,i)=>make("road",x,0,i%2?Math.PI:0,2));
  const cells=frontage(roads,()=>true);
  for(const z of [-1,1]) {
    const side=cells.filter(q=>q.z*z>0);
    assert.equal(lots(side).length,1);
    assert.deepEqual(lots(side)[0].slice(3,5),[7,7]);
    for (const cell of side) assert.equal(roads.find(r=>r.id===cell.road).x,Math.round(cell.x)||0);
  }
});
test("a stepped street prioritizes a wider house and a narrow office uses 90% frontage",()=>{
  const side=cells.filter(q=>q.strip===cells[0].strip && q.col<3 && (q.col===0||q.row<3));
  assert.deepEqual(lots(side)[0].slice(3,5),[5,5]);
  assert.deepEqual(lots(side.slice(0,4),false,()=>true,"company")[0].slice(3,5),[1.8,7]);
});

test("houses require two curb cells and two rows in every selection mode", () => {
  const homes = selected => lots(selected, false, undefined, "house");
  const strip = cells.filter(q=>q.strip===cells[0].strip);
  for(let depth=1;depth<=4;depth++){
    const thin=strip.filter(q=>q.col===0 && q.row<depth);
    assert.deepEqual(homes(thin),[]);
    assert.deepEqual(suggestedParcel(thin,thin[0],3,2),[]);
    assert.equal(lots(thin,false,undefined,"factory").length,1);
  }
  assert.deepEqual(homes(strip.filter(q=>q.row===0)),[]);
  assert.deepEqual(homes(strip.filter(q=>q.col<2 && q.row<2))[0].slice(3,5),[3.8,3.8]);
  const filled=homes(selection(strip,strip[0],null,"Fill"));
  assert.ok(filled.every(p=>p[3]>=3 && p[4]>=3));
  assert.equal(filled.reduce((sum,p)=>sum+Math.ceil(p[3]/2),0),9);
});

test("outside corners join a real frontage on mirrored and rotated bends", () => {
  for (const a of [0, Math.PI/4, Math.PI]) for (const sign of [-1,1]) {
    const arm=(angle,len)=>make("road",len/2*Math.cos(angle),-len/2*Math.sin(angle),angle,len);
    const roads=[arm(a,16),arm(a+sign*Math.PI/2,12)];
    const fits=q=>!roads.some(r=>footprintsOverlap(r,q));
    const grid=frontage(roads,fits);
    const corner=grid.find(q=>q.corner && q.row===0);
    assert.ok(corner);
    assert.equal(lots([corner]).length,0);
    const chosen=suggestedParcel(grid,corner,3,2);
    assert.ok(chosen.includes(corner));
    const plots=lots(chosen,false,undefined,"house");
    assert.equal(plots.length,1);
    const [x,z,angle,lotW,lotD,id]=plots[0];
    assert.equal(id,roads[0].id);
    assert.ok(fits({type:"flat",x,z,a:angle,lotW,lotD}));
    assert.ok(lotW>=3 && lotD>=3);
    const occupied=grid.map(q=>({...q,lotW:1.96,lotD:1.96}));
    occupied.forEach((b,i)=>assert.ok(!occupied.slice(i+1).some(q=>footprintsOverlap(b,q))));
  }
});
test("dead ends and straight road joins have no corner extensions",()=>{
  const roads=[make("road",0,0,0,8),make("road",8,0,0,8)];
  assert.ok(!frontage(roads,()=>true).some(q=>q.corner));
});
test("all four inside corners at a crossing can fit a street-facing home",()=>{
  const roads=[make("road",0,0,0,24),make("road",0,0,Math.PI/2,24)];
  const fits=q=>!roads.some(r=>footprintsOverlap(r,q));
  const cells=frontage(roads,fits);
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    const first=cells.find(q=>Math.abs(q.x-3*sx)<.01 && Math.abs(q.z-2.8*sz)<.01);
    const plots=lots(suggestedParcel(cells,first,3,2),false,undefined,"house");
    assert.equal(plots.length,1);
    const [x,z,a,lotW,lotD]=plots[0];
    assert.ok(fits({type:"flat",x,z,a,lotW,lotD}));
  }
});

test("a narrow block reserves enough depth for houses facing both streets", () => {
  const roads = [0,12].map(z => make("road", 0, z, 0, 18));
  const grid = frontage(roads, q => !roads.some(r => footprintsOverlap(q,r)));
  const inside = grid.filter(q => q.z > 0 && q.z < 12);
  const houses = lots(inside, false, undefined, "house");
  for (const road of roads) {
    const row = houses.filter(p => p[5] === road.id);
    assert.equal(row.length, 3);
    assert.ok(row.every(p => p[3] === 5.8 && p[4] === 3.8));
  }
});

test("a step in garden depth does not strand the last column", () => {
  const block = cells.filter(q => q.strip === cells[0].strip && q.col < 4 &&
    (q.col < 3 || q.row < 2));
  const plots = lots(block, false, undefined, "house");
  assert.deepEqual(plots.map(p => p.slice(3,5)), [[3.8,7.8],[3.8,3.8]]);
});

test("expanded yards meet across a 20 cm seam and leave a planted strip", () => {
  const strip = cells.filter(q => q.strip === cells[0].strip);
  const plots = lots(strip, false, undefined, "house");
  const boxes = plots.map(([x,z,a,lotW,lotD]) => ({type:"flat",x,z,a,lotW,lotD}));
  for (let i=1; i<boxes.length; i++) {
    const a=boxes[i-1], b=boxes[i];
    assert.ok(!footprintsOverlap(a,b));
    assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-(a.lotW+b.lotW)/2-0.2)<1e-6);
  }
  assert.equal(plantingGaps(strip,plots,()=>true).length,0);
  const narrow = strip.filter(q => q.col === 0);
  assert.equal(lots(narrow,false,undefined,"house").length,0);
  assert.equal(plantingGaps(narrow,[],()=>true).length,4);
  assert.equal(plantingGaps(narrow,[],()=>false).length,0);
  const step = strip.filter(q=>q.col<4 && (q.col<3 || q.row<2));
  const row = lots(step,false,undefined,"house");
  const trees = plantingGaps(step,row,()=>true);
  assert.equal(trees.length,2);
  for(const t of trees) for(const [x,z,a,lotW,lotD] of row)
    assert.ok(!footprintsOverlap(t,{type:"flat",x,z,a,lotW,lotD}));
});
