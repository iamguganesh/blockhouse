import {miniature} from "./miniatures.js";
import {plants} from "./tourism.js";

export function tourIcon(type){
  const bush=["hedge","lavender"].includes(type);
  const body=type==="palace"?
    '<path fill="#dba370" d="M4 38V18h9v5h22v-5h9v20z"/><path fill="#27736c" d="M3 17Q8 3 14 17M34 17Q40 3 45 17M15 21Q15 13 24 6Q33 13 33 21"/><path fill="#443836" d="M20 38V28Q24 20 28 28V38"/>' :
    type==="gardens"?'<ellipse fill="#72aa58" cx="24" cy="31" rx="23" ry="11"/><ellipse fill="#63c8da" cx="24" cy="33" rx="12" ry="5"/><path stroke="white" fill="none" d="M16 25Q24 7 24 32Q24 7 32 25"/><circle cx="9" cy="18" r="8" fill="#39754a"/><circle cx="39" cy="18" r="8" fill="#eb9d59"/>':
    '<path d="M24 22V41" stroke="#946b42" stroke-width="5"/><g fill="#'+plants[type].toString(16)+'" transform="translate(0 '+(bush?18:0)+') scale(1 '+(bush?.6:1)+')"><circle cx="15" cy="24" r="10"/><circle cx="33" cy="24" r="10"/><circle cx="24" cy="16" r="12"/></g>';
  return "data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">'+body+'</svg>');
}
export function tourModel(type){
  return miniature("tour/"+type,p=>{
    const box=(...args)=>p("block",...args), drum=(...args)=>p("tube",...args);
    const cream=0xf0dcac, sandstone=0xc3895e, teal=0x337970, gold=0xe8ae47, lake=0x4fa6ac;
    function tree(x,z,color,size=1){
      drum(0x71523b,x,.77*size,z,.2*size,1.5*size,.2*size);
      for(let i=-1;i<=1;i++) p("stone",i===0?color:color-0x111111,x+i*.36*size,(i?1.7:2.23)*size,z+i*.18*size,1.15*size,1.57*size,1.17*size);
    }
    if(plants[type]){
      if(type==="lavender" || type==="hedge"){
        for(let i=-1;i<=1;i++){
          p("stone",0x41733e,.24*i,.3,0,.6,.62,.84);
          for(let j=-1;j<=1;j++) p("stone",plants[type],i*.26,.53,j*.22,.27,.25+.14*(i===0),.3);
        }
      }else tree(0,0,plants[type],type==="ginkgo"?1.12:.9);
      return;
    }
    if(type==="palace"){
      box(0x92765f,0,-.38,0,14,1,12);
      box(cream,0,.14,0,13.8,.08,11.8);
      box(sandstone,0,1.96,-1.6,11.8,3.6,6);
      for(const y of [.36,1.92,3.78]) box(cream,0,y,-1.6,12.3,.2,6.43);
      for(const x of [-4,-3,-2,0,2,3,4]){
        for(const y of [1.1,2.74]){
          box(0x35404a,x,y,1.44,.64,.98,.12);
          p("oval",0x35404a,x,y+.48,1.44,.64,.58,.12);
        }
        box(cream,x+.47,2,1.58,.15,3.54,.25);
      }
      box(sandstone,0,2.44,1.9,3.2,4.5,1.65);
      box(cream,0,4.7,1.9,3.53,.21,1.95);
      box(0x413332,0,1.5,2.75,1.68,2.61,.15);
      p("oval",0x413332,0,2.8,2.75,1.68,1.8,.15);
      for(let i=0;i<4;i++) box(0xb49c81,0,.21+i*.09,3.9-i*.32,3.34,.14,.35);
      function dome(x,z,r,y){
        drum(sandstone,x,y/2,z,r*1.86,y,r*1.86);
        for(const h of [y-1,y-.1]) drum(cream,x,h,z,r*2.1,.17,r*2.1);
        p("oval",teal,x,y,z,r*2,2.2*r,r*2);
        for(let i=0;i<10;i++){
          const a=i*Math.PI/5;
          box(cream,x+Math.sin(a)*r*.95,y-.55,z+Math.cos(a)*r*.95,.13,1,.13);
        }
        drum(gold,x,y+r*1.2,z,.12,r*.64,.12);
        p("oval",gold,x,y+r*1.52,z,.28,.31,.28);
      }
      dome(0,-1.1,2.26,5);
      for(const side of [-1,1]){
        for(const z of [-4,1.34]) dome(5.41*side,z,1.11,4.94);
        box(0x527d42,4.52*side,.3,4.14,3.85,.35,2.2);
        box(lake,4.52*side,.49,4.14,3.14,.04,1.6);
        tree(side*6.27,4.66,0x426537,.68);
      }
      return;
    }
    box(0x769c51,0,-.44,0,25,1,25);
    for(const i of [-9,0,9]){
      box(cream,i,.07,0,1.4,.045,25);
      box(cream,0,.075,i,25,.045,1.4);
    }
    drum(cream,0,.1,0,10,.1,10);
    drum(0x9c9286,0,.3,0,7.9,.46,7.9);
    drum(lake,0,.54,0,7.45,.04,7.45);
    for(let i=0;i<3;i++){
      drum(cream,0,1+i*.73,0,.51,.88,.51);
      p("taper",cream,0,1.35+i*.73,0,3.3-i,.36,3.3-i,Math.PI);
      drum(lake,0,1.54+i*.73,0,3.06-i,.05,3.06-i);
    }
    for(const side of [-1,1]){
      for(let i=-5;i<=5;i++){
        if(!i) continue;
        tree(i*2.15,side*11.24,i%3?0x477745:0xcc8041,1.15);
        if(Math.abs(i)<5) tree(side*11.24,i*2.15,i%2?0x719042:0x426b43);
      }
      for(const end of [-1,1]){
        box(0x376235,side*5,.35,end*6.55,5,.52,1.65);
        for(let j=-3;j<=3;j++) p("stone",j%2?0xea957a:0xffcd58,side*5+j*.63,.7,end*6.55,.76,.59,1.18);
        tree(side*6.2,end*3.1,0xea9d9e,1.39);
        box(0x784f39,side*1.45,.45,end*5.67,.6,.46,1.72);
        box(0x966a46,side*1.74,.81,end*5.67,.13,.72,1.72);
      }
    }
  });
}

export function tourGroup(root,o){
  const guests=miniature("tourists",p=>{
    for(const i of [-1,1]){
      const x=i*.3;
      for(const side of [-1,1]) p("block",0x273d54,x+side*.07,.15,0,.1,.3,.12);
      p("block",i===1?0x4985a7:0xe37c49,x,.44,0,.28,.35,.2);
      p("oval",0xd7a073,x,.72,0,.24,.26,.24);
      p("tube",0xffdf9c,x,.82,0,.34,.07,.34);
    }
  });
  root.add(guests);
  guests.visible=false;
  root.userData.tourSite=o;
  root.userData.animateShow=(active,time)=>{
    guests.visible=!!active && !!o.cond;
    if(guests.visible) guests.position.set(0,root.children[0].position.y+.19,
      o.type==="gardens"?8+3.4*Math.sin(time*.4):4.97+.59*Math.sin(time*.8));
  };
}
