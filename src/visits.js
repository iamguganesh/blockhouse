import {ITEMS, surfaces, unlocks} from "./config.js";
import {finishes} from "./pavers.js";
import {createCity,make,normalize} from "./sim.js";
import {countUnit} from "./census.js";
import {officeStyles,apartmentStyles} from "./landmarks.js";

const limit=1500000;
function check(ok){
  if(!ok) throw Error("This invitation is incomplete or unsupported.");
}
function number(n,min,max){
  check(Number.isFinite(n) && n>=min && n<=max);
  return n;
}
function locationOf(o){
  return {x:number(o.x,-230,230),z:number(o.z,-230,385),a:number(o.a??0,-1000,1000)};
}
// Only visual attributes cross the invitation boundary. Never merge an
// untrusted save into the visitor's game, even for our own generated links.
function site(o){
  check(typeof o.type==="string" && Object.hasOwn(ITEMS,o.type) && o.type!=="parking");
  const q={type:o.type,...locationOf(o)};
  for(const key of ["drip","wide","bridge","tunnel","feeder","generator","regional","terrace","rich","infill"])
    if(o[key]===true) q[key]=true;
  if(["road","path"].includes(q.type)) q.len=number(o.len,.01,500);
  for(const k of ["lotW","lotD"]) if(o[k]) q[k]=number(o[k],.1,60);
  for(const k of ["style","shopStyle","level"]) if(Number.isInteger(o[k])) q[k]=number(o[k],0,12);
  if(typeof o.surface==="string" && Object.hasOwn(surfaces,o.surface)) q.surface=o.surface;
  if(q.type==="road" && q.wide && q.surface==="express" && o.controlled===true) q.controlled=true;
  if(q.controlled && o.flyover===true){
    q.flyover=true;
    q.pierAt=number(o.pierAt,-q.len/2,q.len/2);
    q.pierAngle=number(o.pierAngle,-7,7);
    q.median=o.median===true;
  }
  if([...officeStyles,...apartmentStyles,"Garden","Modern"].includes(o.architecture)) q.architecture=o.architecture;
  if(o.special && unlocks.some(u=>u.type===o.type && u.special===o.special)) q.special=o.special;
  if(q.type==="flat"){
    q.floors=number(o.floors||1,1,12);
    check(Number.isInteger(q.floors));
    if(o.roomsPerFloor===5) q.roomsPerFloor=5;
  }
  if(o.toll && q.type==="road") q.toll={offset:number(o.toll.offset??0,-500,500)};
  return q;
}
function paving(o){
  check(typeof o.finish==="string" && Object.hasOwn(finishes,o.finish));
  const q={...locationOf(o),finish:o.finish};
  if(o.cuts){
    check(Array.isArray(o.cuts) && o.cuts.length<=64);
    q.cuts=o.cuts.map(poly=>{
      check(Array.isArray(poly) && poly.length>=3 && poly.length<=64);
      return poly.map(([x,z])=>[number(x,-.501,.501),number(z,-.501,.501)]);
    });
  }
  return q;
}
export function postcard(s){
  return {v:1,east:!!s.east,clock:s.clock,day:s.day,tiles:s.tiles,
    north:s.objects.find(o=>o.highway)?.z??-51,
    sites:s.objects.filter(o=>!o.highway && !(o.type==="bin" && o.street)).map(o=>({...site(o),
      ...(o.units?{people:o.units.reduce((n,u)=>n+countUnit(u),0)}:{})})),
    paving:(s.pavers||[]).map(paving)};
}
export function visitCity(data){
  check(data?.v===1 && Array.isArray(data.sites) && data.sites.length<=5000 &&
    Array.isArray(data.paving) && data.paving.length<=15000 &&
    Array.isArray(data.tiles) && data.tiles.length<=121 && data.tiles.every(i=>Number.isInteger(i)&&i>=0&&i<121));
  const s=createCity();
  s.tiles=[...new Set(data.tiles)];
  s.east=data.east===true;
  s.day=number(data.day,1,1e7);
  s.clock=number(data.clock,0,24);
  s.objects[0].z=number(data.north,-230,0);
  let roads=0;
  for(const raw of data.sites){
    const q=site(raw);
    if(q.len) check(++roads<=1200);
    const o={...make(q.type,q.x,q.z,q.a),...q,cond:100};
    if(o.units){
      let left=number(raw.people??0,0,1800);
      check(Number.isInteger(left));
      const n=o.floors*(o.roomsPerFloor||1);
      o.units=Array.from({length:n},(_,i)=>{
        const locals=Math.ceil(left/(n-i));
        left-=locals;
        return {locals,quality:1,cond:100,rent:900};
      });
    }
    s.objects.push(o);
  }
  s.pavers=data.paving.map(paving);
  s.hideBadges=true;
  return normalize(s);
}
export async function encodeVisit(s){
  const raw=new TextEncoder().encode(JSON.stringify(postcard(s)));
  check(raw.length<=limit);
  const bytes=await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  let str="";
  for(const b of new Uint8Array(bytes)) str+=String.fromCharCode(b);
  return btoa(str).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
}
export async function decodeVisit(token){
  check(token.length<=limit && /^[a-zA-Z0-9_-]+$/.test(token));
  const bytes=Uint8Array.from(atob(token.replaceAll("-","+").replaceAll("_","/")),c=>c.charCodeAt(0));
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
  const chunks=[];
  let length=0;
  while(true){
    const {value,done}=await reader.read();
    if(done) break;
    if((length+=value.length)>limit){await reader.cancel();throw Error("Invitation too large");}
    chunks.push(value);
  }
  return visitCity(JSON.parse(await new Blob(chunks).text()));
}
