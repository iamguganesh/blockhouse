import { miniature } from "./miniatures.js";
import { curtainGlass } from "./feel/atmosphere.js";

export const officeStyles=["Mixed","Harbour spire","Glass terraces","Twin towers","Brick"];
export const apartmentStyles=["Mixed","Pool terraces","Sky gardens","Classic"];

// Explicit choices take precedence over the location-based mix in older saves.
export function landmark(o) {
  if(o.type!=="company" && !o.roomsPerFloor) return;
  const name=o.type==="company" ? officeStyles[1] : apartmentStyles[1];
  if(o.architecture) return o.architecture===name ? name : undefined;
  const seed=Math.abs(Math.sin(o.x*17.17+o.z*3.73)*3691.7);
  if(seed%1 < ((o.level||1)>1 ? .34 : .19)) return name;
}

// Two cached meshes per tower. The second shares the city's dusk shader.
export function landmarkModel(o,group) {
  const office=o.type==="company", level=o.level||1;
  const floors=office ? 12+level*2 : Math.min(14,(o.floors||2)+level-1);
  const key=(office?"spire/":"pool/")+floors;
  const step=office?1.27:1.63, base=.22, top=base+step*floors;
  const stone=0xe2dccd, bronze=0xb18c60, slate=0x293c43, leaf=0x527346;
  const radius=i=>i<2?2.76:i<floors-6?2.36:i<floors-2?1.96:1.49;
  const shift=i=>i<2?0:((i%4<2)?-.29:.29);
  const skin=miniature(key+"/glass",p=>{
    for(let i=0;i<floors;i++){
      const y=base+(i+.5)*step;
      if(office) {
        const d=2*radius(i);
        p("tube",0x39798b,0,y,0,d,step,d);
      } else p("soft",0x466975,shift(i),y,-.19,4.42,step,4.45);
    }
    if(office) p("taper",0x6598a5,0,top+.85,0,2.85,1.7,2.85);
  });
  skin.material=curtainGlass;
  const frame=miniature(key+"/frame",p=>{
    const box=(...a)=>p("block",...a);
    const drum=(c,y,d,h)=>p("tube",c,0,y,0,d,h,d);
    box(0x888880,0,-.58,0,5.98,1.52,5.98);
    box(stone,0,.18,0,5.98,.09,5.98);
    if(office){
      for(let i=1;i<=floors;i++){
        const y=base+i*step, r=radius(i-1);
        drum(slate,y-.085,2*r+.05,.17);
        drum(i===2||radius(i)<r?bronze:0x91acaf,y,2*r+.16,.065);
      }
      // Continuous champagne fins run up each facet and step in at sky lobbies.
      for(const [a,b] of [[0,2],[2,floors-6],[floors-6,floors-2],[floors-2,floors]]){
        const h=step*(b-a),y=base+step*a+h/2,r=radius(a);
        for(let j=0;j<10;j++){
          const t=j*Math.PI/5,x=Math.sin(t),z=Math.cos(t);
          box(j%2?stone:bronze,x*r,y,z*r,.078,h,.25,0,t);
          if(a>=2) box(slate,Math.sin(t+Math.PI/10)*r*.951,y,
            Math.cos(t+Math.PI/10)*r*.951,.043,h,.055,0,t+Math.PI/10);
        }
      }
      for(let i=0;i<4;i++) drum(bronze,top+.38+i*.4,2.78-i*.19,.058);
      drum(slate,top+1.76,2.16,.15);
      drum(0x91a4a5,top+2.17,1.19,.74);
      drum(bronze,top+2.62,.58,.51);
      drum(stone,top+4,.085,2.56);
      drum(0xe46545,top+5.29,.14,.13);
    } else {
      for(let i=1;i<=floors;i++){
        const y=base+i*step,x=shift(i);
        p("soft",stone,0,y,0,5.83,.16,5.85);
        for(const s of [-1,1]){
          const z=s*2.68;
          box(0x728f93,0,y+.28,z,4.85,.38,.06);
          box(slate,0,y+.49,z,4.89,.04,.07);
          box(slate,s*2.71,y+.48,0,.055,.05,4.95);
          if(i<floors){
            for(const k of [-1.44,0,1.44])
              box(slate,x+k,y+step/2,s*2.23-.19,.07,step,.09);
            box(0xa06b48,x+s*2.2,y+step/2,s*.9,.18,step,1.47);
          }
          const u=s*(i%2?1.56:-1.56);
          box(0x796b59,u,y+.21,z,1.18,.36,.32);
          for(let k=-1;k<=1;k++) p("stone",k?leaf:0x79984d,u+k*.37,y+.49,z,.52,.44,.42);
        }
      }
      // Rooftop lap pool, timber pergola, sun beds and stair enclosure.
      box(0xa58061,0,top+.095,0,4.99,.05,4.94);
      box(stone,1.15,top+.18,0,1.91,.15,4.16);
      box(0x218e9d,1.15,top+.26,0,1.69,.03,3.94);
      for(let j=0;j<4;j++) box(0x73c6bf,1.15,top+.28,-1.79+j*.23,1.59,.02,.08);
      box(0x936349,-1.31,top+.73,-1.44,1.85,1.26,1.59);
      box(stone,-1.31,top+1.4,-1.44,2,.1,1.76);
      for(const x of [-2.18,-.29]) box(slate,x,top+.81,1.98,.07,1.4,.07);
      for(let j=0;j<11;j++) box(bronze,-1.24,top+1.5,-.65+j*.28,2.16,.09,.12);
      for(const x of [-1.83,-.92]) box(stone,x,top+.23,.89,.59,.21,1.52);
    }
    const z=office?2.76:2.12;
    box(slate,0,.86,z,1.48,1.28,.09);
    for(const s of [-1,1]) {
      box(0x63848a,s*.34,.85,z+.06,.61,1.12,.045);
      box(bronze,s*.81,.88,z+.08,.09,1.34,.13);
      box(slate,s*2,.38,2.53,1.24,.32,.61);
      p("stone",leaf,s*2,.64,2.53,1.16,.5,.56);
    }
    box(bronze,0,1.53,2.49,2.26,.105,1);
  });
  group.add(frame,skin);
}
