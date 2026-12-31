import * as T from "three";
import { planningColor } from "./citymap.js";
import { privateLot } from "./economy.js";

const green="#43d9a2", amber="#ffbb54", red="#ff6454", blue="#54dfe3";
const legends={
  Traffic:[[green,"Flowing"],[amber,"Busy"],[red,"Overloaded"]],
  Utilities:[[blue,"Supplied"],[red,"Missing service"]],
  Walking:[[blue,"Sidewalks"],[amber,"Paths"]],
  Noise:[[green,"Quiet"],[red,"Affected"]],
  "Land value":[[green,"High"],[amber,"Base"],[red,"Low"]],
  Air:[[green,"Clean"],[amber,"Exposed"],[red,"High"],["#cf98ff","Industry"]],
  Jobs:[[green,"Vacancies"],[amber,"Full"],[red,"Offline"]]
};

export function layerColor(mode,o) {
  if(mode==="Traffic" && o.type==="road" && !o.highway)
    return !o.cond || o.load>100 ? red : o.load>60 ? amber : green;
  if(mode==="Walking" && !o.highway) {
    if(o.type==="path")return amber;
    if(o.type==="road")return blue;
  }
  if(mode==="Utilities" && (privateLot(o)||["water","solar"].includes(o.type)))
    return !o.cond || o.missing?.length || o.attached===false || o.connected===false ? red : blue;
  if(mode==="Noise" && o.units) return o.environment?.noise ? red : green;
  if((mode==="Land value" && o.landValue!=null) || (mode==="Jobs" && (o.jobs || ["company","store","factory","farm"].includes(o.type))) ||
     (mode==="Air" && ((o.units && o.environment) || o.type==="factory")))
    return planningColor(mode,o);
}

// Reuse the actual street curves and building silhouettes. Only the draw call
// sees this palette, so saved lots, selections and pooled models keep their paint.
export function planningView(jump) {
  const key=document.createElement("section");
  key.id="mapKey";
  key.hidden=true;
  document.body.append(key);
  const palette=new Map();
  function tint(hex){
    if(!palette.has(hex))palette.set(hex,new T.MeshLambertMaterial({
      color:hex, emissive:hex, emissiveIntensity:0.51, toneMapped:false, side:T.DoubleSide
    }));
    return palette.get(hex);
  }
  let mode,last=-Infinity;
  return (name,now,s,world,draw)=>{
    if(!legends[name]){
      key.hidden=true;
      return draw();
    }
    key.hidden=false;
    if(name!==mode || now-last>900){
      last=now;mode=name;
      key.innerHTML=legends[name].map(([hex,label])=>
        '<span style="--swatch:'+hex+'">'+label+'</span>').join("");
      if(mode==="Jobs"){
        const vacancy=s.objects.find(o=>layerColor(mode,o)==="#69e9be");
        const b=document.createElement("button");
        b.textContent=vacancy?"Find vacancy ↗":"No vacancies";
        b.disabled=!vacancy;
        b.onclick=()=>jump(vacancy);
        key.append(b);
      }
      if(mode==="Traffic"){
        const worst=s.objects.filter(o=>o.type==="road" && !o.highway)
          .reduce((a,b)=>!a || (b.load||0)>(a.load||0)?b:a,null);
        if(worst){
          const b=document.createElement("button");
          b.textContent="Peak "+(worst.load||0)+"% ↗";
          b.onclick=()=>jump(worst);
          key.append(b);
        }
      }
    }
    const changed=[];
    try{
      for(let i=0;i<s.objects.length;i++){
        const root=world.children[i], color=layerColor(name,s.objects[i]);
        if(!color || !root?.visible)continue;
        const material=tint(color);
        root.traverseVisible(m=>{
          if(!m.isMesh || m.userData.load)return;
          changed.push(m,m.material);
          m.material=material;
        });
      }
      draw();
    } finally {
      for(let i=0;i<changed.length;i+=2) changed[i].material=changed[i+1];
    }
  };
}
