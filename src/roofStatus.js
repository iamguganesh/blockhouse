import { Box3, Vector3 } from "three";
import { unhappy } from "./wellbeing.js";

export function roofStatus(o) {
  const flags = [];
  if (o.units && o.population && Number.isFinite(o.satisfaction))
    flags.push(o.satisfaction < unhappy ? "sad" : o.satisfaction < 60 ? "fair" : "happy");
  if (o.odor) flags.push("smell");
  if (o.missing?.includes("Water")) flags.push("water");
  if (o.missing?.includes("Power")) flags.push("power");
  return flags;
}

const symbols = {
  happy: ["Happy","#75e4a9","M6 9h.1 M14 9h.1 M5 12Q10 19 15 12"],
  fair: ["Neutral","#ffd479","M6 9h.1 M14 9h.1 M6 14h8"],
  sad: ["Unhappy","#ff887b","M6 9h.1 M14 9h.1 M5 15Q10 8 15 15"],
  smell: ["Sewage smell","#d7de79","M5 16C10 10 1 10 5 5 M10 14C15 9 6 8 10 3 M15 16C20 10 11 10 15 5"],
  water: ["No water","#79d7ff","M10 3Q0 14 10 17Q20 14 10 3Z M3 17L17 3"],
  power: ["No electricity","#ffca5d","M11 3L5 11H10L9 17L15 9H10Z M3 17L17 3"],
};
function badge(id) {
  const [label,color,path]=symbols[id];
  return `<svg viewBox="0 0 20 20" role="img" aria-label="${label}"><circle cx="10" cy="10" r="9.5" fill="${color}"/><path d="${path}" stroke="#152c35" stroke-width="1.9" stroke-linecap="round" fill="none"/></svg>`;
}

// Cache roof heights per model and reuse a bounded pool of screen labels.
// Warnings take priority when adjacent roofs overlap at city zoom.
export function roofLabels() {
  const layer=document.createElement("div");
  layer.className="roofLabels";
  document.body.append(layer);
  const pool=[], heights=new WeakMap(), point=new Vector3(), box=new Box3();
  let roofs=[], last=0;
  return {
    sync(roots) {
      roofs=[];
      for (const root of roots) {
        const o=root.userData.owner;
        if (!o || !(o.units || o.serviceDemand)) continue;
        if (!heights.has(root)) heights.set(root,box.setFromObject(root).max.y);
        roofs.push({o,root,y:heights.get(root)});
      }
      last=0;
    },
    render(camera, now, hide) {
      layer.hidden=hide || camera.zoom<0.38;
      if (layer.hidden || now-last<50) return;
      last=now;
      camera.updateMatrixWorld();
      const visible=[];
      for (const roof of roofs) {
        if(!roof.root.visible) continue;
        const {o,y}=roof;
        point.set(o.x,y+0.25,o.z).project(camera);
        if (Math.abs(point.x)>1 || Math.abs(point.y)>1 || Math.abs(point.z)>1) continue;
        const flags=roofStatus(o);
        if (!flags.length) continue;
        const warning=flags.some(id=>["smell","power","water"].includes(id));
        if (!warning && camera.zoom<0.64 && flags[0]!=="sad") continue;
        const x=Math.round((1+point.x)*innerWidth/2), top=Math.round((1-point.y)*innerHeight/2)-14;
        const half=flags.length*10+3;
        if(x<half || x>innerWidth-half || top<95 || top>innerHeight-76) continue;
        visible.push({x,top,half,flags,warning});
      }
      const used=[];
      for (const item of visible.sort((a,b)=>b.warning-a.warning)) {
        const {x,top,half,flags}=item;
        if (used.some(p=>Math.abs(p.top-top)<26 && Math.abs(p.x-x)<half+p.half+2)) continue;
        const i=used.length;
        const el=pool[i] ??= layer.appendChild(document.createElement("div"));
        el.hidden=false;
        const key=flags.join();
        if(el.dataset.key!==key) {
          el.dataset.key=key;
          el.innerHTML=flags.map(badge).join("");
        }
        el.style.transform="translate("+ (x-half) +"px,"+(top-12)+"px)";
        used.push(item);
        if(used.length===60) break;
      }
      for(let i=used.length;i<pool.length;i++) pool[i].hidden=true;
    },
  };
}
