import { test } from "node:test";
import assert from "node:assert/strict";
import { createCity, make } from "./src/sim.js";
import { settle } from "./src/life.js";
import { growZones } from "./src/zone.js";
import { capitalCost, taxes } from "./src/economy.js";
import { routeUtilities, updateHarvest } from "./src/grid.js";
import { Box3 } from "three";
import { batch, model } from "./src/models.js";
import { requirement } from "./src/progression.js";
import { report } from "./src/reports.js";
test("farm grows on supplied land and supplies only staffed shops on the local network", () => {
  const s = createCity();
  s.peak = 500;
  const road = make("road", 12, -37, Math.PI / 2, 28),
    other = make("road", -12, -37, Math.PI / 2, 28);
  const shop = make("store", 17, -29),
    remote = make("store", -17, -29);
  const depot=make("granary",17,-44); depot.grain=24;
  s.objects.push(road, other, shop, remote,depot);
  for (const x of [-7, 7])
    s.objects.push(make("water", x, -33), make("solar", x, -40));
  s.zones = [
    { grid: true, kind: "farm", plots: [[17, -38, 0, 5, 5, road.id]] },
  ];
  settle(s);
  const farm = growZones(s, 10, { farm: 100 });
  assert.equal(farm.type, "farm");
  assert.equal(requirement(farm), 50);
  assert.equal(capitalCost(farm), 0);
  assert.ok(model(farm).children.length);
  settle(s);
  shop.staff = remote.staff = farm.staff = 2;
  farm.growingDays=13; farm.growingKg=390;
  routeUtilities(s);
  assert.equal(farm.harvest, 30);
  assert.equal(remote.localShare, 0);
  assert.equal(shop.localShare, 1);
  assert.ok(taxes(shop) > taxes(remote));
  assert.equal(
    report(s).rows.find((r) => r.name.startsWith("Produce")).short,
    24,
  );
  const tower=s.objects.find(o=>o.type==="water" && o.x>0);
  const before=tower.used;
  farm.drip=true;
  routeUtilities(s);
  assert.equal(tower.used,before+120);
  assert.equal(farm.harvest,36);
  tower.cond=0;
  const home=make("flat",17,-32);
  home.population=3;
  home.supplies={};
  s.objects.push(home);
  s.intertie={water:before+360};
  routeUtilities(s);
  assert.equal(home.supplies.water.received,360);
  assert.equal(farm.irrigated,false);
  assert.equal(farm.harvest,30);
  depot.grain=0;
  s.day = 301;
  updateHarvest(s);
  assert.equal(farm.harvest, 0);
  assert.equal(shop.localShare, 0);
  farm.cond = 0;
  routeUtilities(s);
  assert.equal(shop.localShare, 0);
});

test("moving machinery fits its parcel and crops survive static batching",()=>{
  for(const [lotW,lotD] of [[1,1],[3,5],[6,5]]){
    const o={...make("farm",0,0),lotW,lotD,growingDays:13,harvest:30,drip:true};
    const root=batch(model(o));
    const field=root.userData.field;
    field(o,6,true);
    const rig=root.getObjectByName("Farm machinery");
    const row=rig.parent.children.find(m=>m.userData.fieldRow);
    const initial=row.scale.z;
    for(let step=60;step<=160;step++){
      if(step===100) o.growingDays=0;
      field(o,step/10,true);
      root.updateMatrixWorld(true);
      const current=rig.children.filter(m=>m.visible);
      assert.equal(current.length,1);
      assert.ok(current[0]===rig.children[Number(step<100)]);
      const {min,max}=new Box3().setFromObject(current[0],true);
      assert.ok(min.x>=-lotW/2 && max.x<=lotW/2 && min.z>=-lotD/2 && max.z<=lotD/2);
      if(step===70 || step===120) assert.ok(row.scale.z>0.01 && row.scale.z<initial);
      if(step===105) assert.ok(row.scale.z<0.01);
    }
    field(o,7,false);
    assert.ok(!row.visible && !rig.visible);
    field({...o,harvest:0},7,true);
    assert.ok(rig.children[0].visible && rig.children[0].position.x<0);
  }
});

test("summer irrigation shares spare water across districts after home demand",()=>{
  const s=createCity();
  s.day=61;
  const farms=[-1,1].map(sign=>{
    const farm=make("farm",17*sign,-38);
    s.objects.push(make("road",12*sign,-37,Math.PI/2,28),
      make("solar",7*sign,-40),farm);
    return farm;
  });
  const home=make("flat",17,-29);
  s.objects.push(home);
  settle(s);
  for(const farm of farms) farm.staff=2;
  home.population=3;
  const basic=2*240+360;
  s.intertie={water:basic};
  routeUtilities(s);
  assert.equal(home.supplies.water.received,360);
  assert.deepEqual(farms.map(f=>f.harvest),[11,11]);
  s.intertie.water+=480;
  routeUtilities(s);
  assert.equal(s.importsUsed.water.used,basic+480);
  assert.deepEqual(farms.map(f=>f.fieldWater),[240,240]);
  assert.deepEqual(farms.map(f=>f.harvest),[24,24]);
  for(const farm of farms) farm.drip=true;
  routeUtilities(s);
  assert.deepEqual(farms.map(f=>f.harvest),[45,45]);
  assert.equal(home.supplies.water.received,360);
  assert.equal(s.importsUsed.water.used,basic+480);
  s.day=121;
  routeUtilities(s);
  assert.equal(s.importsUsed.water.used,basic+240);
  assert.deepEqual(farms.map(f=>f.fieldNeed),[0,0]);
  assert.deepEqual(farms.map(f=>f.harvest),[42,42]);
});
