// A span has two ground terminals. The first 8 m clear the regional ramp
// mouths, then each carriageway climbs independently to a common deck.
export const minSpan=32;
export const run=(r,p)=>(p.x-r.x)*Math.cos(r.a)-(p.z-r.z)*Math.sin(r.a);
export const across=(r,p)=>(p.x-r.x)*Math.sin(r.a)+(p.z-r.z)*Math.cos(r.a);
export const fromEnd=(r,x)=>r.len/2-Math.abs(x);
export function deck(r,x){
  if(!r.controlled) return 0;
  const t=Math.max(0,Math.min(1,(fromEnd(r,x)-8)/8));
  return 3.2*t*t*(3-2*t);
}
export function onDeck(r,p,angle){
  return Math.abs(Math.sin(angle-r.a))>.91 && Math.abs(across(r,p))<2.76 &&
    Math.abs(run(r,p))<=r.len/2;
}
// At a crossing the lower road must fit entirely under the raised part.
// Shallow diagonals need more space along the deck than square crossings.
export function crossingIssue(span,road){
  const sin=Math.sin(span.a-road.a);
  if(Math.abs(sin)<.01){
    const reach=road.type==="path" ? .5 : (road.wide||road.highway ? 2.76 : 1.66);
    if(Math.abs(across(span,road))<2.75+reach &&
      Math.abs(run(span,road))<(span.len+road.len)/2-.05)
      return "Leave space beside the highway or connect end to end";
    return "";
  }
  const x=across(road,span)/sin;
  const y=across(span,road)/-sin;
  if(Math.abs(x)>span.len/2+.01 || Math.abs(y)>road.len/2+.01) return "";
  const end=fromEnd(span,x);
  if(end<.1 && road.type==="road" && (!road.controlled || fromEnd(road,y)<.1)) return "";
  if(road.highway || road.controlled) return "Join highways at their ends";
  const radius=road.type==="path" ? .55:road.wide?2.76:1.66;
  if(Math.abs(sin)<.45 || end<13+radius/Math.abs(sin))
    return "Cross under the high middle of the span, away from ramps";
  return "";
}
export function spanIssue(b,objects){
  if(b.controlled && b.len<minSpan) return "City Highway needs at least "+minSpan+" m for both ramps";
  if(b.type!=="road" && b.type!=="path") return "";
  for(const r of objects){
    if(r===b.original || !(b.controlled || r.controlled) || !["road","path"].includes(r.type)) continue;
    const reason=b.controlled?crossingIssue(b,r):crossingIssue(r,b);
    if(reason) return reason;
  }
  return "";
}

// Car routes are stored in their normal lane. A passing offset is applied
// only to the candidate pose, so a rejected manoeuvre never edits the route.
export function expressPose(net,car,p,traffic,dt){
  if(car.deckPitch) p.deckPitch=0;
  if(car.passOffset) p.passOffset=0;
  if(!net?.express?.length || p.rise) return;
  const r=net.express.find(b=>b.controlled && onDeck(b,p,p.angle));
  if(!r) return;
  const x=run(r,p), sign=Math.sign(Math.sin(p.angle-r.a));
  const ahead=r.len/2-sign*x, behind=r.len-ahead;
  p.deckPitch=Math.atan2(deck(r,x+sign*.6)-deck(r,x-sign*.6),1.2);
  if(fromEnd(r,x)<3) return;
  const lane=across(r,p)*sign;
  if(lane<.35 || lane>1.95) return;
  const outer=lane>1;
  // Local trips enter on the outside. Regional drivers use the inner lane.
  let pass=car.passOffset||0;
  if(outer && !car.schoolBus && (pass || (ahead>23 && behind>9))){
    let slow=false, innerClear=true, outerClear=true;
    for(const o of traffic){
      if(o===car || o.done || o.queued || o.status==="Parked" ||
         Math.cos(o.angle-p.angle)<.9) continue;
      const gap=sign*(run(r,o)-x);
      if(gap < -6 || gap>12) continue;
      const other=across(r,o)*sign;
      if(other<.1 || other>2.4) continue;
      if(other<1.4 || o.passOffset) innerClear=false;
      if(other>.85){
        if(gap>0 && gap<10 && (o.v??o.velocity??0)<6) slow=true;
        if(gap<5) outerClear=false;
      }
    }
    const wantPass=(slow && innerClear && ahead>18) || (pass && !outerClear && ahead>8);
    const target=wantPass?1.06:0;
    pass+=Math.max(-dt*1.65,Math.min(dt*1.65,target-pass));
    p.passOffset=pass;
  }
  const taper=Math.min(1,(fromEnd(r,x)-3)/6);
  const offset=outer ? -Math.max(pass,(1-taper)*1.06) : 0;
  p.x+=sign*offset*Math.sin(r.a);
  p.z+=sign*offset*Math.cos(r.a);
  p.slope=p.deckPitch;
}
