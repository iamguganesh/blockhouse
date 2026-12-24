import {ITEMS,box2} from './config.js';
const KEY='blockhouse-v3';
const unit=()=>({rent:900,quality:1,cond:100,occupied:false});
export const make=(type,x,z,a=0,len)=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),type,x,z,a,...(len&&{len}),
 ...(type==='flat'&&{floors:1,style:Math.floor(Math.random()*3),units:[unit()]})});
export const fresh=()=>({v:3,money:20000,day:1,objects:[make('flat',0,-3),{...make('road',33,2.5,0,84),fixed:true}]});
export function load(){try{const s=JSON.parse(localStorage.getItem(KEY));
 if(s?.v===3&&Array.isArray(s.objects)&&s.objects.every(o=>ITEMS[o.type]))return s;}catch{}return null;}
export function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
export function gap(a,b){const {w,d}=box2(b),c=Math.cos(b.a),n=Math.sin(b.a),x=a.x-b.x,z=a.z-b.z;
 return Math.max(0,Math.hypot(Math.max(0,Math.abs(x*c-z*n)-w/2),Math.max(0,Math.abs(x*n+z*c)-d/2))-2.5);}
export const arrivals=[];
const ends=o=>[-.5,.5].map(k=>[o.x+Math.cos(o.a)*o.len*k,o.z-Math.sin(o.a)*o.len*k]);
const touch=(a,b)=>ends(a).some(([x,z])=>{const [[p,q],[r,t]]=ends(b),k=Math.max(0,Math.min(1,((x-p)*(r-p)+(z-q)*(t-q))/b.len**2));return Math.hypot(x-p-k*(r-p),z-q-k*(t-q))<1.8;});
export function linked(s){const roads=s.objects.filter(o=>o.type==='road'),live=new Set(roads.filter(o=>o.fixed));
 for(const a of live)for(const b of roads)if(!live.has(b)&&(touch(a,b)||touch(b,a)))live.add(b);return live;}
export function demand(s,flat,u){
 const live=linked(s),near=(t,r)=>s.objects.some(o=>o.type===t&&(t!=='road'||live.has(o))&&gap(flat,o)<=r), why=[];
 let score=35+u.quality*12;
 for(const [t,r,pts,msg] of [['road',3,15,'No road link to town'],['parking',6,10,'No parking nearby'],['park',8,12,'No park nearby'],['store',9,8,'No store nearby'],['lamp',5,5,'Dark at night']])
  near(t,r)?score+=pts:why.push(msg);
 if(near('store',.8)){score-=10;why.push('Store noise next door');}
 const fair=650+u.quality*200+score*3;
 if(u.rent>fair){score-=(u.rent-fair)/8;why.push('Rent is too high');}
 if(u.cond<60){score-=(60-u.cond)/2;why.push('Needs repair');}
 return {score:Math.round(Math.max(0,Math.min(100,score))),why};
}
export function tick(s){
 s.day++;
 const flats=s.objects.filter(o=>o.type==='flat');
 for(const f of flats)for(const u of f.units){
  u.cond=Math.max(0,u.cond-.2);
  const d=demand(s,f,u).score;
  if(!u.occupied&&!demand(s,f,u).why.includes('No road link to town')&&Math.random()<d/600){u.occupied=true;arrivals.push(f.x);}
  else if(u.occupied&&d<40&&Math.random()<.02)u.occupied=false;
 }
 if(s.day%30)return '';
 let income=flats.flatMap(f=>f.units).reduce((a,u)=>a+(u.occupied?u.rent:0),0);
 const tenants=flats.flatMap(f=>f.units).filter(u=>u.occupied).length;
 income+=s.objects.filter(o=>o.type==='store').length*tenants*60;
 const cost=s.objects.reduce((a,o)=>a+(o.fixed?0:ITEMS[o.type].upkeep)*(o.len?o.len/2:1),0);
 s.money+=Math.round(income-cost);
 return `Month closed: ₹${income} in, ₹${Math.round(cost)} upkeep`;
}
