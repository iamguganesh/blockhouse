import {Group} from "three";
import {miniature} from "./miniatures.js";
import {farmShift,fieldPass,cropVigor,cropDays} from "./farming.js";

// All vehicles face local -Z. Shared baked bodies keep detailed machinery
// to one draw for the chassis and one for the moving attachment.
function machine(combine){
  const ink=0x263137,cream=0xf4e7bb,paint=combine?0xd69824:0x438444;
  const body=miniature(combine?"grainCombine":"fieldTractor",p=>{
    const box=(...args)=>p("block",...args);
    box(ink,0,.21,0,.41,.16,.91);
    const cab=combine?-.17:.14;
    for(const side of [-1,1]){
      for(const end of [-1,1]){
        const large=combine?end<0:end>0;
        const y=large?.204:.14,z=end*.31;
        p("tube",0x202329,side*.281,y,z,y*2,.138,y*2,0,0,Math.PI/2);
        p("tube",cream,side*.355,y,z,y,.018,y,0,0,Math.PI/2);
        p("tube",paint,side*.368,y,z,y*.52,.014,y*.52,0,0,Math.PI/2);
      }
      box(paint,side*.275,.434,combine?-.31:.31,.179,.05,.43);
      box(cream,side*.194,.36,-.47,.074,.061,.028);
      box(0xb63821,side*.19,.34,.46,.066,.034,.03);
    }
    box(paint,0,.365,0,.46,.234,.93);
    box(0x214151,0,.605,cab,.39,.33,.356);
    box(0x69939b,0,.62,cab-.181,.34,.209,.012);
    for(const x of [-.19,.19]) for(const z of [-.17,.17])
      box(ink,x,.605,cab+z,.026,.33,.026);
    box(cream,0,.79,cab,.48,.055,.45);
    p("tube",0xff821e,.15,.846,cab,.067,.068,.067);
    if(combine){
      box(paint,0,.56,.235,.52,.21,.41);
      box(ink,0,.674,.235,.43,.023,.32);
      box(0xb88c48,0,.687,.235,.375,.02,.26);
      p("tube",cream,.292,.61,.08,.052,.71,.052,Math.PI/2);
      box(ink,.292,.574,-.265,.066,.1,.064);
      box(ink,0,.138,-.556,1.13,.098,.21);
      for(const x of [-.55,.55]) box(paint,x,.184,-.6,.045,.2,.32);
    }else{
      box(ink,0,.36,-.474,.28,.13,.02);
      for(let i=-2;i<=2;i++) box(0x7a8680,i*.05,.36,-.49,.01,.108,.01);
      p("tube",ink,.163,.582,-.25,.043,.34,.043);
      box(ink,0,.165,.52,.068,.068,.26);
      box(0xa7472c,0,.206,.614,1.04,.127,.185);
      box(cream,0,.28,.614,1.04,.022,.18);
    }
  });
  const tool=miniature(combine?"headerReel":"seedDrill",p=>{
    if(combine){
      p("tube",ink,0,0,0,.052,1.06,.052,0,0,Math.PI/2);
      for(let i=0;i<5;i++){
        const a=i*2*Math.PI/5;
        p("block",ink,0,.112*Math.cos(a),.112*Math.sin(a),1.05,.022,.021,a);
        for(const x of [-.485,0,.485])
          p("block",ink,x,.056*Math.cos(a),.056*Math.sin(a),.018,.117,.017,a);
      }
    }else{
      for(let i=-3;i<=3;i++)
        p("tube",ink,i*.145,0,0,.16,.032,.16,0,0,Math.PI/2);
    }
  });
  tool.position.set(0,combine?.245:.085,combine?-.626:.64);
  body.add(tool);
  return body;
}

export function farmView(field,root){
  const crops=[0,1].map(i=>{
    const row=miniature("wheatStrip",p=>{
      for(let k=-1;k<=1;k++){
        p("block",0x8b993e,k*.355,.076,0,.305,.154,1);
        p("block",0xd4ac45,k*.355,.163,0,.251,.056,1);
        for(let j=0;j<10;j++)
          p("block",j%2?0xf3cf64:0xe1ba4b,k*.355,.206,(j-4.5)*.1,.145,.081,.067);
      }
    });
    row.userData.essential=row.userData.fieldRow=true;
    row.visible=false;
    row.position.set(.8+i*1.36,0,.36);
    row.scale.z=2.48;
    field.add(row);
    return row;
  });
  const ripe=crops[0].geometry;
  const seedlings=miniature("youngWheat",p=>{
    for(let k=-1;k<=1;k++){
      p("block",0x538135,k*.355,.072,0,.25,.136,1);
      for(let j=0;j<10;j++)
        p("block",j%2?0x97b941:0x7fa939,k*.355,.16,(j-4.5)*.1,.18,.091,.07);
    }
  }).geometry;
  const overview=miniature("grainOverview",p=>{
    for(const x of [.8,2.16]) p("block",0xc6a243,x,.09,.36,1.05,.18,2.48);
  });
  overview.userData.essential=true;
  field.add(overview);
  const kit=miniature("dripKit",p=>{
    p("tube",0x437a94,-2.58,.29,1.9,.5,.58,.5);
    p("tube",0x283942,-2.58,.605,1.9,.53,.054,.53);
    p("block",0x284050,.12,.036,2.19,5.52,.048,.048);
    for(const x of [.19,1.47,2.79])p("block",0x284050,x,.036,.42,.043,.048,3.6);
  });
  field.add(kit);
  kit.visible=false;
  // Park the trailer on the hitch. The tarpaulin occupies the cut rows.
  const waiting=miniature("fieldLoad",p=>{
    const box=(...args)=>p("block",...args);
    box(0x35373a,-2.44,.15,1.71,.12,.1,.91);
    for(const side of [-1,1]){
      p("tube",0x272622,-2.44+side*.4,.18,1.94,.36,.13,.36,0,0,Math.PI/2);
      box(0x457649,-2.44+side*.34,.42,1.92,.06,.36,.85);
    }
    for(const z of [1.52,2.32]) box(0x375b39,-2.44,.42,z,.67,.36,.055);
    box(0xe3af45,-2.44,.46,1.92,.63,.27,.76);
    for(let i=0;i<4;i++) p("oval",0xeabf60,-2.44,.59,1.66+i*.17,.61,.16,.24);
    // Two heaps with overlapping blue sheets, ridge folds and tie-downs.
    for(const x of [.81,2.15]){
      box(0xad7833,x,.18,.36,1,.34,2.27);
      box(0x326792,x,.24,.36,1.07,.38,2.35);
      for(const side of [-1,1]){
        box(0x528eb2,x+side*.285,.51,.36,.65,.065,2.42,0,0,-side*.43);
        for(const z of [-.54,.36,1.26]){
          box(0xe0c69b,x+side*.285,.55,z,.66,.028,.042,0,0,-side*.43);
          box(0xe0c69b,x+side*.567,.22,z,.035,.48,.04,0,0,side*.15);
        }
      }
    }
  });
  waiting.visible=false;
  waiting.userData.essential=true;
  field.add(waiting);
  let rig;
  root.userData.field=(o,clock,detail)=>{
    const active=o.harvest>0,shift=farmShift(clock,o);
    kit.visible=detail && !!o.drip;
    waiting.visible=!!o.fieldGrain;
    const vigor=cropVigor(o);
    const age=(o.growingDays||0)/(cropDays-1);
    const growth=.1+.9*age;
    overview.scale.y=vigor*growth;
    overview.visible=!detail && !o.winter && !o.fieldGrain;
    for(const row of crops) row.visible=detail && !o.winter && !o.fieldGrain;
    if(!detail){
      if(rig) rig.visible=false;
      return;
    }
    if(!rig){
      rig=new Group();
      rig.name="Farm machinery";
      rig.add(machine(false),machine(true));
      rig.traverse(m=>m.userData.essential=true);
      field.add(rig);
    }
    rig.visible=true;
    rig.children[0].children[0].visible=!o.fieldGrain;
    const moving=active && shift!=="parked";
    const harvest=moving && shift==="combine";
    const progress=harvest?(clock-6)/4:(clock-11)/5;
    const path=fieldPass(progress);
    const vehicle=rig.children[Number(harvest)];
    rig.children[0].visible=!harvest;
    rig.children[1].visible=harvest;
    vehicle.position.set(moving?path.x:o.fieldGrain?-2.44:-1.52,0,moving?path.z:.86);
    vehicle.rotation.y=moving?path.yaw:0;
    vehicle.children[0].rotation.x=moving?-progress*60:0;

    for(let i=0;i<2;i++){
      const done=i?path.right:path.left;
      const sowing=moving && !harvest;
      const fraction=harvest?1-done:sowing?done:!o.growingDays && clock<11?0:1;
      const row=crops[i];
      row.geometry=age<.72?seedlings:ripe;
      row.scale.set(.6+.4*vigor,vigor*growth,Math.max(.001,2.48*fraction));
      row.position.z=.36+(i?1:-1)*(sowing?-1:1)*1.24*(1-fraction);
    }
  };
}

export function storageModel(){
  return miniature("grainDepot",p=>{
    const box=(...args)=>p("block",...args);
    box(0x9b927d,0,-.44,0,4,1,3);
    box(0xb66745,-.68,.87,-.34,2.32,1.62,1.89);
    for(const side of [-1,1]){
      box(0x394956,-.68+side*.62,1.91,-.34,1.39,.09,2.16,0,0,-side*.39);
      box(0xf2e8ca,-.68+side*.62,1.91,.75,1.39,.1,.06,0,0,-side*.39);
    }
    p("gable",0xc47746,-.68,1.67,-.34,2.32,.51,1.89);
    box(0x30383b,-.68,.7,.62,1.3,1.28,.06);
    for(let j=0;j<8;j++) box(0x71858a,-.68,1.3-j*.1,.66,1.25,.085,.05);
    box(0x324755,-.68,1.41,.85,1.72,.08,.61);
    for(const z of [-.74,.43]){
      p("tube",0xb7c1c2,1.2,1.04,z,1.08,2,1.08);
      for(let j=0;j<6;j++) p("tube",0x74848b,1.2,.25+j*.35,z,1.11,.044,1.11);
      p("taper",0x506470,1.2,2.2,z,1.18,.36,1.18);
      p("tube",0x354750,1.2,2.41,z,.29,.13,.29);
    }
    for(const x of [-1.55,-1.06,.19]){
      box(0xb28449,x,.29,1.09,.42,.44,.48);
      box(0xdbae6c,x,.52,1.09,.44,.05,.5);
      box(0x685341,x,.55,1.09,.05,.02,.49);
    }
    box(0x56636b,.53,1.83,-.75,1.28,.12,.14);
  });
}
