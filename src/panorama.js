import * as T from "three";
import { height } from "./config.js";
import { riverZ } from "./river.js";

// Render the regional horizon only in the perspective view. These distant
// buildings sit beyond the northern boundary and never occupy playable lots.
export function regionalBlocks() {
  const blocks=[];
  const random=i=>T.MathUtils.euclideanModulo(Math.sin(17.31*i+0.4)*9321.61,1);
  for (let row=0;row<3;row++) for(let i=-33;i<=33;i++) {
    const key=100*row+i;
    const x=i*7+random(key)*3, z=-81-row*10-random(key+4)*4;
    const centre=Math.exp(-Math.pow((x-10)/29,2))+
      0.75*Math.exp(-Math.pow((x+102)/23,2))+0.6*Math.exp(-Math.pow((x-140)/34,2));
    const w=3+random(key+8)*3, h=5+random(key+13)*6+centre*(4+random(key+9)*24);
    const color=[0x596978,0x78868c,0x525c63,0x88837e,0x455963][Math.abs(key)%5];
    blocks.push([x,h/2-2,z,w,h+4,5,color]);
    if(h>14) {
      blocks.push([x,h+1,z,w*0.71,2.2,3.3,color]);
      if (key%4===0) blocks.push([x,h+3,z,0.13,4,0.13,0x475060]);
    }
  }
  return blocks;
}

function backdrop() {
  const group=new T.Group(), uniform={value:new T.Vector3()};
  const skyline=new T.MeshLambertMaterial();
  skyline.onBeforeCompile=shader=>{
    shader.uniforms.weather=uniform;
    shader.vertexShader="varying vec3 region;\n"+shader.vertexShader.replace("#include <project_vertex>",
      "region=(instanceMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>");
    shader.fragmentShader="varying vec3 region;uniform vec3 weather;\n"+shader.fragmentShader.replace("#include <opaque_fragment>",`
      vec2 uv=vec2(region.x+region.z,region.y)*vec2(1.42,0.91);
      float glass=step(.21,fract(uv.x))*step(.42,fract(uv.y));
      float lit=step(.73,fract(sin(dot(floor(uv),vec2(12.21,23.17)))*114.3));
      outgoingLight*=1.-.32*glass;
      outgoingLight+=vec3(.82,.52,.21)*lit*glass*(1.-weather.x);
      #include <opaque_fragment>`);
  };
  const blocks=regionalBlocks();
  const towers=new T.InstancedMesh(new T.BoxGeometry(),skyline,blocks.length);
  const m=new T.Matrix4();
  blocks.forEach(([x,y,z,w,h,d,color],i)=>{
    towers.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z));
    towers.setColorAt(i,new T.Color(color));
  });
  group.add(towers);
  const orbit={value:new T.Vector3()}, drift={value:0};
  const dome=new T.Mesh(new T.SphereGeometry(440,48,24),new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false, uniforms:{weather:uniform,orbit,drift},
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir; uniform vec3 weather;
    uniform vec3 orbit; uniform float drift;
    float hash(vec2 p){return fract(sin(dot(p,vec2(53.21,17.65)))*1791.49);}
    float noise(vec2 v){
      vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
        mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec3 d=normalize(dir);float h=max(0.,d.y);
      float light=weather.x, warm=weather.y, cloud=weather.z;
      vec3 edge=mix(vec3(.026,.048,.098),vec3(.78,.85,.89),light);
      edge=mix(edge,vec3(1.,.57,.29),warm*.78);
      vec3 zenith=mix(vec3(.004,.009,.034),vec3(.09,.35,.68),light);
      vec3 col=mix(edge,zenith,smoothstep(0.,.46,h));
      // Horizon glow and a moving sun or moon behind the cloud layer.
      float alignment=max(0.,dot(d,orbit));
      float disk=1.-smoothstep(.00008,.00018,1.-alignment);
      vec3 glow=mix(vec3(.19,.32,.57),vec3(1.,.72,.39),light);
      col+=glow*(.38*pow(alignment,24.)+.65*pow(alignment,280.)+disk);
      if(light<.45 && h>.04){
        vec2 grid=d.xz/(.45+h)*170.;
        float seed=hash(floor(grid));
        float star=1.-smoothstep(.035,.19,length(fract(grid)-.5));
        col+=vec3(.78,.86,1.)*star*step(.985,seed)*(1.-smoothstep(.0,.45,light))*smoothstep(.04,.2,h);
      }
      vec2 u=d.xz/(.05+h)*1.6+vec2(.009,.003)*drift;
      float vapor=noise(u)*.58+noise(u*2.2)*.26+noise(u*5.)*.16;
      col=mix(col,mix(vec3(.05,.07,.12),vec3(.94,.91,.84),light),
        smoothstep(.51-.16*cloud,.81-.12*cloud,vapor)*smoothstep(.02,.24,h)*.85);
      col=mix(col,vec3(.46,.53,.58)*(.12+light),cloud*.71);
      for(int k=0;k<3;k++){
        float f=float(k);
        float ridge=.02-f*.027+.056*noise(d.xz*9.+f*4.)+.018*noise(d.xz*38.+f)+.008*noise(d.xz*131.);
        vec3 rock=mix(vec3(.012,.024,.045),vec3(.16,.24,.27),light);
        col=mix(col,mix(rock,edge,.6-f*.22),1.-smoothstep(ridge-.001,ridge+.001,d.y));
      }
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  }));
  dome.renderOrder=-100;
  group.add(dome);
  return {group,update(camera,light,warm,cloud,angle,time){
    orbit.value.set(-Math.cos(angle),Math.sin(angle),.47).normalize();
    if(light<.5) orbit.value.negate();
    drift.value=time;
    uniform.value.set(light,warm,cloud);
    dome.position.copy(camera.position);
  }};
}

export function panorama(scene,reduced) {
  const camera=new T.PerspectiveCamera(49,1,0.35,500);
  let sky,active=false,angle=0,auto=!reduced,range=38,altitude=14,drag;
  const centre=new T.Vector3();
  let roofs=[],lift=0;
  const ui=document.createElement("div");
  ui.id="panorama";
  ui.hidden=true;
  ui.innerHTML=`<div class="filmCaption"><span>BLOCKHOUSE</span><b></b><small></small></div>
    <button class="leaveFilm">Back to city</button>
    <div class="filmTools"><button>Centre</button><button>Highway</button><button>River</button>
    <button aria-label="Toggle camera motion"></button></div>`;
  document.body.append(ui);
  const [exit,town,road,river,play]=ui.querySelectorAll("button");
  function motion(v){auto=v;play.textContent=v?"Pause":"Orbit";}
  function leave(){
    active=false;
    ui.hidden=true;
    if(sky) sky.group.visible=false;
    document.body.classList.remove("filming");
  }
  exit.onclick=leave;
  play.onclick=()=>motion(!auto);
  window.addEventListener("keydown",e=>{if(active && e.key==="Escape") leave();});
  ui.onpointerdown=e=>{
    if(e.target!==ui)return;
    drag=[e.clientX,e.clientY];ui.setPointerCapture(e.pointerId);motion(false);
  };
  ui.onpointermove=e=>{
    if(!drag)return;
    angle-=(e.clientX-drag[0])*0.007;
    altitude=T.MathUtils.clamp(altitude+(e.clientY-drag[1])*0.06,6,42);
    drag=[e.clientX,e.clientY];
  };
  ui.onlostpointercapture=()=>drag=null;
  ui.onwheel=e=>range=T.MathUtils.clamp(range+e.deltaY*0.025,21,68);
  function frame(name,x,z,y,d,a) {
    centre.set(x,height(x,z)+y*0.37,z);
    angle=a; altitude=y; range=d;lift=0;
    [town,road,river].forEach((button,i)=>button.setAttribute("aria-pressed",
      String(i===(name==="Willow River"?2:name==="Northern approach"?1:0))));
    ui.querySelector("b").textContent=name;
  }
  return {
    camera,leave,focus:centre,get active(){return active;},
    open(s){
      if(!sky){sky=backdrop();scene.add(sky.group);}
      sky.group.visible=active=true;
      ui.hidden=false;document.body.classList.add("filming");motion(!reduced);
      const lots=s.objects.filter(o=>o.units||["store","company","factory"].includes(o.type));
      const towers=lots.filter(o=>o.roomsPerFloor||o.type==="company");
      roofs=towers.map(o=>({x:o.x,z:o.z,top:height(o.x,o.z)+
        (o.type==="company"?14+3*(o.level||1):2+(o.floors+(o.level||1))*1.65)}));
      const sites=towers.length?towers:lots;
      const avg=sites.reduce((p,o)=>({x:p.x+o.x/sites.length,z:p.z+o.z/sites.length}),{x:0,z:0});
      const anchor=sites.reduce((a,b)=>Math.hypot(a.x-avg.x,a.z-avg.z)<Math.hypot(b.x-avg.x,b.z-avg.z)?a:b,
        sites[0]||{x:0,z:-38});
      town.onclick=()=>frame(towers.length?"City centre":"Town centre",anchor.x,anchor.z,towers.length?19:11,towers.length?43:31,-.41);
      const h=s.objects.find(o=>o.highway);
      const link=s.objects.find(o=>o.type==="road" && !o.highway && Math.abs(o.z-h?.z)<o.len/2+1);
      road.onclick=()=>frame("Northern approach",link?.x||0,(h?.z??-51)+5,12,30,-1.26);
      river.onclick=()=>frame("Willow River",anchor.x,riverZ(anchor.x),11,31,-1.15);
      town.onclick();
    },
    move(dt,s){
      if(auto)angle+=dt*.048;
      camera.aspect=innerWidth/innerHeight;
      camera.fov=camera.aspect>1?43:54;
      // Raise the eye over foreground towers before they obscure the subject.
      const dx=Math.sin(angle),dz=Math.cos(angle);
      let clear=0;
      for(const b of roofs){
        const x=b.x-centre.x,z=b.z-centre.z;
        const along=(x*dx+z*dz)/range;
        const side=Math.abs(x*dz-z*dx);
        if(along<.36 || along>1.24 || side>10)continue;
        const obstacle=(b.top-centre.y)/along+centre.y-altitude;
        clear=Math.max(clear,Math.min(19,obstacle)*(1-T.MathUtils.smoothstep(side,3,10))*
          T.MathUtils.smoothstep(along,.36,.75)*(1-T.MathUtils.smoothstep(along,1.08,1.24)));
      }
      lift=lift===0?clear:T.MathUtils.damp(lift,clear,6,dt);
      camera.position.set(centre.x+dx*range,altitude+lift,centre.z+dz*range);
      camera.lookAt(centre);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const time=Math.floor(s.clock);
      const text=String(time).padStart(2,"0")+":00   ·   "+s.weather+"   ·   "+s.census.population.toLocaleString()+" residents";
      const label=ui.querySelector("small");
      if(label.textContent!==text)label.textContent=text;
    },
    render(renderer,light,warm,cloud,angle,time){
      sky.update(camera,light,warm,cloud,angle,time);
      scene.fog.near=25-cloud*12;
      scene.fog.far=194-cloud*75;
      renderer.render(scene,camera);
    }
  };
}
