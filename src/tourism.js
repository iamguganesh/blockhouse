import {ITEMS} from "./config.js";

export const sights={
  palace:{ticket:18,base:2},
  gardens:{ticket:10,base:4},
};
export const plants={
  maple:0xb33e30, blossom:0xec9bac, ginkgo:0xe6b634,
  lavender:0x9769b3, hedge:0x518342,
};
export const decoration=t=>!!plants[t] || ["tree","bench","park","lamp","fence"].includes(t);

// Measure from the rotated site boundary so all four sides of a large park count.
export function appeal(site,decor){
  const {w,d}=ITEMS[site.type],c=Math.cos(site.a||0),s=Math.sin(site.a||0);
  let count=0;
  const kinds=new Set();
  for(const o of decor){
    if(o.cond===0 || !decoration(o.type)) continue;
    const x=o.x-site.x,z=o.z-site.z;
    if(Math.hypot(Math.max(0,Math.abs(c*x-s*z)-w/2),
      Math.max(0,Math.abs(s*x+c*z)-d/2))>10) continue;
    kinds.add(o.type);
    count++;
  }
  return Math.min(100,5*count+10*kinds.size);
}

// One tour group per opening hour. The same stamp survives reload and relocation.
export function admissions(s,o,h){
  const sight=sights[o.type], stamp=s.day*24+h;
  if(!sight || !o.cond || !o.connected || h<9 || h>=18 || o.tour?.stamp===stamp) return 0;
  const score=o.appeal||0;
  const base=sight.base+(o.level||1)-1+(h>=11 && h<=15?2:0)+Math.min(5,Math.floor((s.census?.population||0)/500));
  const guests=base+Math.ceil(base*score/100);
  const income=guests*sight.ticket;
  const today=o.tour?.day===s.day?o.tour:null;
  o.tour={stamp,day:s.day,guests,visits:(today?.visits||0)+guests,income:(today?.income||0)+income};
  return income;
}

export const outdoorKind=type=>["maple","blossom","ginkgo"].includes(type)?"tree":
  type==="gardens"?"park":type;
