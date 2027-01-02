import {cell, footprintsOverlap} from "./frontage.js";
import {run,across,fromEnd,minSpan} from "./express.js";

const point=(r,x)=>({x:r.x+x*Math.cos(r.a),z:r.z-x*Math.sin(r.a)});
const roadAt=(r,p)=>r.type==="road" && Math.abs(across(r,p))<.05 && fromEnd(r,run(r,p))>=-.05;
const wide=r=>r.wide || r.highway;
const validEnd=(r,p)=>roadAt(r,p) && wide(r) && !r.tunnel && r.cond!==0 &&
  (!r.controlled || fromEnd(r,run(r,p))<.05);
export function rampSnap(objects,p){
  let closest=3, result=p;
  for(const r of objects){
    if(r.type!=="road" || !wide(r) || r.tunnel || r.cond===0) continue;
    const x=run(r,p), half=r.len/2;
    const q=point(r,r.controlled ? (x<0?-half:half) : Math.max(-half,Math.min(half,x)));
    const gap=Math.hypot(p.x-q.x,p.z-q.z);
    if(gap<closest){closest=gap;result=q;}
  }
  return result;
}
export function endIssue(objects,p){
  if(objects.some(r=>validEnd(r,p))) return "";
  return "Tap a four-lane road · Widen two-lane asphalt first";
}

// The two ramp halves share one foundation. Its long axis follows the
// median below, or the span itself when the join sits over clear ground.
export function foundation(span){
  const a=span.a+(span.pierAngle||0);
  return {...point(span,span.pierAt||0),a,lotW:2*cell,lotD:cell};
}
export function planRamp(span,objects){
  if(span.len<minSpan) return {reason:"Flyover ramps need at least "+minSpan+" m"};
  const ends=[point(span,-span.len/2),point(span,span.len/2)];
  for(const p of ends){
    const reason=endIssue(objects,p);
    if(reason) return {reason};
  }
  // Select the nearest crossing on the level deck, never a sloping approach.
  let pierAt=0, pierAngle=0, median;
  for(const r of objects){
    if(r.type!=="road" || r.controlled || r.highway || r.tunnel) continue;
    const sine=Math.sin(span.a-r.a);
    if(Math.abs(sine)<.45) continue;
    const x=across(r,span)/sine;
    if(fromEnd(span,x)<16 || !roadAt(r,point(span,x))) continue;
    if(!median || Math.abs(x)<Math.abs(pierAt)){
      median=r; pierAt=x; pierAngle=r.a-span.a;
    }
  }
  const base=foundation({...span,pierAt,pierAngle});
  if(median){
    if(!median.wide || median.cond===0) return {reason:"The centre pillar needs a working four-lane road"};
    const position=run(median,base);
    if(fromEnd(median,position)<cell-.001)
      return {reason:"Leave two full grid cells along the median"};
    if(Math.abs(median.signal-position)<cell+2 || Math.abs(median.toll?.offset-position)<cell+2)
      return {reason:"Move the crossing or toll away from the pillar"};
  }
  for(const r of objects){
    if(r===median || r===span || r.type==="tree" || (r.type==="bin" && r.street)) continue;
    if(footprintsOverlap(base,r)) return {reason:"Clear two ground cells for the centre pillar"};
  }
  return {pierAt,pierAngle,median:!!median};
}

export function rampDepends(objects,r){
  if(r.type!=="road" || r.flyover) return false;
  return objects.some(s=>s.flyover && s!==r && (
    (s.median && roadAt(r,foundation(s))) ||
    [-.5,.5].some(k=>{
      const p=point(s,s.len*k);
      return roadAt(r,p) && !objects.some(o=>!o.flyover && o!==r && validEnd(o,p));
    })
  ));
}
export function reserved(objects,b){
  return objects.some(s=>s.flyover && s!==b.original && s!==b && footprintsOverlap(foundation(s),b));
}
