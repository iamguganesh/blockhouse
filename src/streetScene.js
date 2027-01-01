import {miniature,resident} from "./miniatures.js";
import {height} from "./config.js";
import {Group} from "three";

export function streetScene(scene){
  const group=new Group();
  scene.add(group);
  let key, worker;
  function display(e){
    const road=e?.road;
    const next=e && [e.kind,e.officer,road.wide].join("-");
    group.visible=!!road;
    if(!road) return;
    group.position.set(road.x,height(road.x,road.z)+.17,road.z);
    group.rotation.y=road.a;
    if(key===next) return;
    key=next;
    group.clear();
    worker=null;
    const curb=road.wide?2.55:1.52;
    group.add(miniature("incident-"+key,part=>{
      const box=(...args)=>part("block",...args);
      if(e.kind==="works"){
        const n=road.wide?7:4;
        for(let i=-n;i<n;i++) box(i%2?0xff682d:0xfff8dc,0,.55,(i+.5)*.29,.14,.31,.29);
        for(const sign of [-1,1]){
          box(0x343a40,0,.32,sign*n*.21,.12,.64,.12);
          box(0xffb126,0,.82,sign*n*.21,.16,.22,.16);
        }
      }else if(e.kind==="fair"){
        for(const x of [-.86,.86]) box(0x6e5140,x,.81,curb,.07,1.62,.07);
        for(let i=-3;i<=3;i++) box(i%2?0x218e83:0xffefcc,i*.3,1.63,curb,.3,.19,1.02);
        box(0xbd7446,0,.42,curb,1.75,.78,.64);
      }else if(e.kind==="theft"){
        for(const x of [-1.1,1.1]) box(0x233e55,x,.45,curb,.07,.9,.07);
        box(0xffda49,0,.75,curb,2.25,.13,.04);
        for(let i=-4;i<=4;i++) box(0x393634,i*.23,.75,curb,.06,.14,.06);
      }else{
        box(0x394756,0,.65,curb,.78,1.27,.44);
        box(0xffaa24,0,1.35,curb,.25,.18,.25);
        for(const z of [-.23,.23]) box(0xffca36,0,.78,curb+z,.43,.44,.03);
      }
    }));
    if(e.kind==="outage" || e.kind==="works"){
      worker=resident(83,36,{},"factory");
      worker.position.set(.64,0,curb-.14);
      worker.rotation.y=-Math.PI/2;
      group.add(worker);
    }
    if(e.officer || e.kind==="fair"){
      const person=resident(82,32,{},e.officer?"security":"store");
      person.position.set(e.officer ? .55 : 0,0,curb+.47);
      person.rotation.y=Math.PI;
      group.add(person);
    }
  }
  display.animate=time=>{
    if(!worker || !group.visible) return;
    const {top,elbows}=worker.userData;
    top.rotation.x=.23+.12*Math.sin(2*time);
    elbows[0].rotation.x=-1.15+.45*Math.sin(4*time);
    elbows[1].rotation.x=-.85;
  };
  return display;
}
