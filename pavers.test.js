import test from "node:test";
import assert from "node:assert/strict";
import {Scene} from "three";
import {createCity,make,normalize} from "./src/sim.js";
import {canPave,paverArea,pavingLayer,snapPaver,tileAtPoint} from "./src/pavers.js";
import {box2} from "./src/config.js";

test("single tiles line up with a rotated curb, and adjacent tiles share edges",()=>{
  const s=createCity(),r=make("road",8,-22,0.45,16);
  s.objects.push(r);
  const q=snapPaver(s,{x:9,z:-20},0);
  assert.equal(q.a,r.a);
  const offset=(q.x-r.x)*Math.sin(q.a)+(q.z-r.z)*Math.cos(q.a);
  assert.ok(Math.abs(offset-box2(r).d/2-.5)<1e-6);
  assert.ok(canPave(s,q));
  s.pavers=[q];
  assert.ok(!canPave(s,q));
  const next=snapPaver(s,{x:q.x+.93,z:q.z-.5},0);
  assert.ok(canPave(s,next));
  assert.ok(Math.abs(Math.hypot(next.x-q.x,next.z-q.z)-1)<1e-6);
  assert.equal(tileAtPoint(s.pavers,q),q);
});

test("yard paving persists separately from the home, protects roads and water, and limits fills",()=>{
  const s=createCity(),p={x:13,z:-22,a:0};
  s.objects.push(make("flat",9,-22),make("road",5,-22,Math.PI/2,14));
  assert.ok(canPave(s,p));
  assert.ok(!canPave(s,{...p,x:5}));
  assert.ok(!canPave(s,{...p,x:1000}));
  assert.ok(!canPave(s,p,[[{...p,lift:0}]]));
  assert.equal(paverArea(p,{x:42,z:-4}).length,0);
  s.pavers=paverArea(p,{x:16,z:-25}).map(q=>({...q,finish:"Brick"}));
  const copy=normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(copy.pavers,s.pavers);
  const scene=new Scene(),render=pavingLayer(scene);
  render(copy);
  const mesh=scene.getObjectByName("Paving tiles");
  assert.equal(mesh.count,16*11);
  assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
  render({...copy,pavers:[]});
  assert.equal(scene.children.length,0);
});

import {fitPaver,pavingCost} from "./src/pavers.js";
import {owns} from "./src/land.js";

test("paving crosses property boundaries without buying land or changing ownership",()=>{
  const s=createCity(), q={x:90,z:0,a:0};
  assert.ok(!owns(s,q.x,q.z));
  const before=s.tiles.slice();
  assert.ok(canPave(s,q));
  assert.deepEqual(s.tiles,before);
  assert.ok(!canPave(s,{...q,x:0,z:45}));
});

test("concrete fills the gap right up to the shop foundation, including on rotated streets",()=>{
  for(const a of [0,0.45,Math.PI/2]){
    const s=createCity(),shop=make("store",12,-22,a);
    s.objects.push(shop);
    const at=u=>({x:shop.x+u*Math.cos(a),z:shop.z-u*Math.sin(a),a,finish:"Concrete"});
    s.pavers=[at(3.4)];
    const target=at(2.58);
    const q=fitPaver(s,{...snapPaver(s,target,0),finish:"Concrete"});
    assert.ok(q.cuts);
    assert.equal(pavingCost([q]),6);
    assert.ok(canPave(s,q));
    assert.equal(tileAtPoint([q],at(2.35)),q);
    assert.equal(tileAtPoint([q],at(2.31)),undefined);
    s.pavers.push(q);
    assert.equal(fitPaver(s,q),null);
    const restored=normalize(JSON.parse(JSON.stringify(s)));
    const scene=new Scene();
    pavingLayer(scene)(restored);
    const geometry=scene.getObjectByName("Cut paving").geometry;
    assert.ok(geometry.attributes.position.array.every(Number.isFinite));
  }
});
test("a sliver between two rows can be filled and erased independently",()=>{
  const s=createCity(),at=x=>({x,z:-25,a:0,finish:"Stone"});
  s.pavers=[at(10),at(11.25)];
  const q=fitPaver(s,snapPaver(s,at(10.6),0));
  assert.ok(q.cuts);
  assert.equal(pavingCost([q]),3);
  assert.equal(tileAtPoint([...s.pavers,q],at(10.7)),q);
  assert.equal(tileAtPoint([q],at(10.8)),undefined);
  assert.equal(fitPaver({...s,pavers:[...s.pavers,q]},at(10.6)),null);
});

import {finishes} from "./src/pavers.js";
test("house walls, porches and steps cut only the covered part out of a tile",()=>{
  for(const a of [0,0.61]){
    const h={...make("flat",9,-22,a),style:0};
    const at=(u,v)=>({x:h.x+u*Math.cos(a)+v*Math.sin(a),z:h.z-u*Math.sin(a)+v*Math.cos(a),a});
    const state={objects:[h]};
    assert.equal(fitPaver(state,at(0,0)),null);
    const edge=fitPaver(state,at(1.5,0));
    assert.ok(edge.cuts);
    assert.equal(pavingCost([edge]),2);
    assert.ok(tileAtPoint([edge],at(1.99,0)));
    assert.ok(!tileAtPoint([edge],at(1.87,0)));
    const steps=fitPaver(state,at(-0.89,2.25));
    assert.ok(!tileAtPoint([steps],at(-0.89,2.22)));
    assert.ok(tileAtPoint([steps],at(-0.89,2.48)));
  }
});
test("compact, narrow, detached and apartment homes mask new and pre-existing tiles",()=>{
  for(const [lotW,lotD,roomsPerFloor,offset] of [[1.8,4,0,0.8],[3.8,5.8,0,-1],[5.8,7.8,0,1],[3.8,3.8,0,0],[6,6,5,-1]]){
    const h={...make("flat",9,-22),lotW,lotD,roomsPerFloor,style:3};
    const p={x:9,z:-22+offset,a:0,finish:"Slate"};
    const state={objects:[h],pavers:[p]};
    const scene=new Scene(),render=pavingLayer(scene);
    render(state);
    assert.equal(scene.getObjectByName("Paving tiles")?.count||0,0);
    assert.equal(scene.getObjectByName("Cut paving"),undefined);
    render({...state,objects:[]});
    assert.equal(scene.getObjectByName("Paving tiles").count,5);
    assert.equal(state.pavers[0],p);
  }
});
test("all nine tile finishes retain their color and cuts after saving",()=>{
  const state=createCity();
  state.objects.push({...make("flat",9,-22),style:0});
  assert.equal(Object.keys(finishes).length,9);
  for(const finish of Object.keys(finishes)){
    const tile=fitPaver(state,{x:10.6,z:-22,a:0,finish});
    const saved=normalize(JSON.parse(JSON.stringify({...state,pavers:[tile]})));
    assert.deepEqual(saved.pavers,[tile]);
    const scene=new Scene();
    pavingLayer(scene)(saved);
    assert.ok(scene.getObjectByName("Cut paving").geometry.attributes.color.array.every(Number.isFinite));
  }
});

test("demolition picks the original paving only on visible parts and clears stale picks",()=>{
  const home={...make("flat",9,-22),style:0};
  const tile={x:10.6,z:-22,a:0,finish:"Slate"};
  const next={...tile,x:11.6};
  const render=pavingLayer(new Scene());
  render({objects:[home],pavers:[tile,next]},[tile],true);
  assert.equal(render.tileAt({x:10.15,z:-22}),undefined);
  assert.equal(render.tileAt({x:11,z:-22}),tile);
  assert.equal(render.tileAt(next),next);
  render({objects:[home],pavers:[]});
  assert.equal(render.tileAt(next),undefined);
});

import {privateLotAt,removePavers} from "./src/pavers.js";
import {buyBack} from "./src/ownership.js";

test("private yards block new tiles, stale previews and area fills until buyback",()=>{
  for(const a of [0,.55]){
    const home={...make("flat",9,-22,a),lotW:8,lotD:10,style:0};
    const at=x=>({x:9+x*Math.cos(a),z:-22-x*Math.sin(a),a,finish:"Stone"});
    const s={objects:[home],money:6000};
    const preview=fitPaver(s,at(3.4));
    assert.ok(preview);
    home.deed={price:3000,stage:0,rent:900,debt:0};
    Object.assign(home.units[0],{occupied:true,account:{cash:0}});
    assert.ok(privateLotAt(s,at(3.4)));
    assert.equal(canPave(s,preview),false);
    assert.equal(fitPaver(s,at(3.4)),null);
    const fill=paverArea(at(2),at(5)).map(p=>fitPaver(s,p)).filter(Boolean);
    assert.equal(pavingCost(fill),15);
    assert.equal(tileAtPoint(fill,at(3.9)),undefined);
    assert.ok(tileAtPoint(fill,at(4.1)));
    assert.ok(buyBack(s,home,home.deed,6000));
    assert.ok(canPave(s,preview));
  }
});

test("existing paving stays visible and private fragments survive brush removal",()=>{
  const home={...make("flat",9,-22),lotW:8,lotD:10,style:0,deed:{}};
  const at=x=>({x:9+x,z:-22,a:0,finish:"Slate"});
  const yard=at(3),edge=at(4),publicTile=at(5);
  const s={objects:[home],pavers:[yard,edge,publicTile]};
  const scene=new Scene(), render=pavingLayer(scene);
  render(s);
  assert.ok(scene.getObjectByName("Paving tiles").count>0);
  assert.equal(render.tileAt(yard),undefined);
  assert.equal(render.tileAt(at(3.9)),undefined);
  assert.equal(render.tileAt(at(4.2)),edge);
  render(s,[edge,publicTile],true);
  assert.equal(render.tileAt(at(4.2)),edge);
  const next=removePavers(s,new Set(s.pavers));
  assert.equal(next[0],yard);
  assert.equal(pavingCost(next),15);
  assert.ok(tileAtPoint(next,at(3.9)));
  assert.equal(tileAtPoint(next,at(4.1)),undefined);
  assert.equal(s.pavers.length,3);
  delete home.deed;
  assert.equal(render.tileAt(yard),yard);
  assert.deepEqual(removePavers(s,new Set(s.pavers)),[]);
});
