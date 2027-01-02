import {deck,fromEnd} from "./express.js";
import * as THREE from "three";
import { height, surfaces } from "./config.js";

// Each end owns half a quadratic bend. Work in the road's local coordinates
// so selection, traffic and saved road segments retain their original axes.
export function roadProfiles(objects) {
  const ends = new Map(),
    profiles = new Map();
  for (const road of objects) {
    if (!["road", "path"].includes(road.type) || road.highway) continue;
    profiles.set(road, {});
    if(road.controlled){
      // Keep the spaces above roads and footpaths free of piers.
      const piers=[];
      for(let x=11;x<=road.len-11;x+=10){
        const u=x-road.len/2;
        if(road.flyover && Math.abs(u-road.pierAt)<4) continue;
        const px=road.x+Math.cos(road.a)*u,pz=road.z-Math.sin(road.a)*u;
        if(!objects.some(b=>b!==road && b.len &&
          Math.abs((px-b.x)*Math.cos(b.a)-(pz-b.z)*Math.sin(b.a))<b.len/2+1.6 &&
          Math.abs((px-b.x)*Math.sin(b.a)+(pz-b.z)*Math.cos(b.a))<(b.wide?4.3:3.25))) piers.push(u);
      }
      profiles.get(road).piers=piers;
    }
    for (const sign of [-1, 1]) {
      const half = (sign * road.len) / 2;
      const key =
        road.type +
        ":" +
        Math.round(1000 * (road.x + half * Math.cos(road.a))) +
        ":" +
        Math.round(1000 * (road.z - half * Math.sin(road.a)));
      if (!ends.has(key)) ends.set(key, []);
      ends.get(key).push({ road, sign });
    }
  }
  for (const pair of ends.values()) {
    if (pair.length !== 2 || pair.some(e=>e.road.controlled)) continue;
    for (const end of pair) {
      const other = pair[0] === end ? pair[1] : pair[0];
      const { road, sign } = end;
      const dir = -other.sign * sign,
        angle = road.a - other.road.a;
      const x = dir * Math.cos(angle),
        z = dir * Math.sin(angle);
      if (x < -0.65 || x > 0.999999) continue;
      profiles.get(road)[sign] = {
        x,
        z,
        k: Math.min(3, 0.48 * road.len, 0.48 * other.road.len),
      };
    }
  }
  return profiles;
}
function halfBend(road, sign, join) {
  const tip = (sign * road.len) / 2;
  if (!join) return [[tip, 0, 0, 1]];
  const { x, z, k } = join;
  // Offset the two edge curves through their common miter. This keeps
  // sidewalks joined even when consecutive streets were drawn in reverse.
  const points = [];
  for (let i = 0; i <= 5; i++) {
    const t = i / 10,
      u = 1 - t;
    points.push([
      tip + sign * k * (t * t * x - u * u),
      sign * k * t * t * z,
      -z * (t * t + (2 * u * t) / (1 + x)),
      1 + t * t * (x - 1),
    ]);
  }
  return points;
}
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export function sections(road, profile = {}) {
  const left = halfBend(road, -1, profile[-1]).reverse(),
    right = halfBend(road, 1, profile[1]);
  const a = left.at(-1),
    b = right[0],
    n = Math.ceil(b[0] - a[0]);
  for (let i = 1; i < n; i++) left.push(blend(a, b, i / n));
  return left.concat(right);
}
export const pavementMaterial = new THREE.MeshLambertMaterial({
  vertexColors: true,
  side: THREE.DoubleSide,
});
// The same shader covers pavement and markings. Sample lamps at build time
// and vary shared uniforms as daylight and weather change.
import {streetCrew} from "./winter.js";
const snowLine={value:2};
const rainfall = {value:0};
const roadSky = {value:new THREE.Vector3()};
export function roadWeather(weather,light,dt,time,clock=24) {
  snowLine.value=clock>=24?2:Math.max(0,Math.min(1,(clock-5)/2));
  const sky=roadSky.value;
  sky.x=THREE.MathUtils.smoothstep(1-light,0.14,0.92);
  sky.y=THREE.MathUtils.damp(sky.y,weather==="Rain"?1:0,weather==="Rain"?0.55:0.075,dt);
  sky.z=time;
  rainfall.value=THREE.MathUtils.damp(rainfall.value,weather==="Rain"?1:0,0.85,dt);
}
pavementMaterial.onBeforeCompile = shader => {
  shader.uniforms.snowLine=snowLine;
  shader.uniforms.roadSky=roadSky;
  shader.uniforms.rainfall=rainfall;
  shader.vertexShader="attribute vec2 cover; varying vec2 layer; attribute float pavingType; varying float pavingId; attribute vec4 street,drain; varying vec4 road,gutter;\n"+shader.vertexShader
    .replace("#include <begin_vertex>","#include <begin_vertex>\nlayer=cover; road=street; gutter=drain; pavingId=pavingType;");
  shader.fragmentShader="uniform float snowLine; varying vec2 layer; uniform vec3 roadSky; uniform float rainfall; varying float pavingId; varying vec4 road,gutter;\n"+shader.fragmentShader
    .replace("#include <opaque_fragment>",`
      float lamp=road.z*roadSky.x;
      vec3 amber=vec3(1.,.755,.515);
      // Let the pavement colour and albedo show through the light.
      outgoingLight+=lamp*amber*(.027+diffuseColor.rgb*.48);
      // Fine mineral grain and faint wheel wear stay fixed to the surface.
      if(road.w>0. && pavingId<.5){
        vec2 grit=floor(road.xy*19.);
        float grain=fract(sin(dot(grit,vec2(41.21,37.47)))*1621.);
        float track=abs(fract(abs(gutter.y)/1.1)-.5);
        float wear=1.-smoothstep(.035,.125,abs(track-.26));
        float nearView=1.-smoothstep(.035,.14,length(fwidth(road.xy)));
        outgoingLight*=1.05-.1*wear+nearView*(grain-.5)*.21;
      }
      // Use world coordinates to keep courses continuous across junctions.
      if(pavingId>3.5){
        // Soft irregular tyre ruts, mottled dust and scattered grains.
        vec2 p=road.xy;
        float dust=sin(1.8*p.x+sin(2.7*p.y))*sin(2.5*p.y+.8*p.x);
        float grit=fract(sin(dot(floor(p*14.),vec2(32.8,74.9)))*3127.);
        float track=abs(abs(gutter.y)-.54+.038*dust);
        float rut=1.-smoothstep(.02,.14,abs(track-.28));
        float detail=1.-smoothstep(.035,.15,length(fwidth(p)));
        outgoingLight*=1.+.085*dust+detail*(grit-.5)*.38-rut*(.095+.04*dust);
      }else if(pavingId>.5){
        vec2 scale=pavingId<1.5 ? vec2(.52,.34) :
          (pavingId<2.5 ? vec2(.38,.19) : vec2(2.1,1.55));
        vec2 grid=road.xy/scale;
        float aa=max(fwidth(grid.x),fwidth(grid.y));
        if(pavingId<2.5) grid.x+=.5*mod(floor(grid.y),2.);
        vec2 seam=abs(fract(grid)-.5);
        float edge=.5-max(seam.x,seam.y);
        float joint=1.-smoothstep(.008,.048+aa*.4,edge);
        float tone=fract(sin(dot(floor(grid),vec2(28.7,83.1)))*2397.);
        float detail=1.-smoothstep(.21,.86,aa);
        outgoingLight*=1.+detail*((tone-.5)*(pavingId>2.5?.085:.26)-joint*.38);
      }
      if(roadSky.y>.01 && road.w>0.){
        vec2 p=road.xy;
        float pools=.39+.11*sin(3.3*p.x+sin(p.y*4.))+.10*sin(5.*p.y-p.x)
          +.04*sin(11.*p.x+3.*p.y)+.035*sin(p.y*16.-p.x*6.);
        float puddle=smoothstep(.43,.83,pools+.21*road.w)*roadSky.y;
        vec2 cell=floor(p*2.4);
        float phase=fract(roadSky.z*1.9+fract(sin(dot(cell,vec2(11.7,45.3)))*4375.));
        float ring=abs(length(fract(p*2.4)-.5)-phase*.43);
        float ripple=(1.-phase)*(1.-smoothstep(.01,.062,ring));
        outgoingLight*=1.-.29*roadSky.y;
        outgoingLight+=puddle*(vec3(.10,.15,.19)*(1.-.87*roadSky.x)
          +lamp*amber*.07+vec3(.10)*ripple);
        if(gutter.z>0. && rainfall>.01){
          // Curvilinear coordinates follow bends. Each basin drains towards
          // the actual circular inlet on alternating sides of the street.
          float basin=floor(gutter.x/gutter.z);
          float along=gutter.x-(basin+.5)*gutter.z;
          float side=1.-2.*mod(basin,2.);
          float lane=abs(gutter.y)/max(.001,road.w-.05);
          float turn=exp(-along*along*.75);
          float inlet=side*(lane>1.6 ? 1.84 : .78);
          float lateral=gutter.y-mix(side*(lane-.17),inlet,turn);
          float reach=length(vec2(along,gutter.y-inlet));
          float rate=gutter.w;
          float surge=roadSky.z*(.39+.68*rate);
          float channel=1.-smoothstep(.065,.32+.19*(1.-rate),abs(lateral));
          channel*=1.-smoothstep(.34,.50,abs(along)/gutter.z);
          float streak=sin(11.*reach+surge*11.+1.3*sin(lateral*22.+reach*2.));
          float glint=smoothstep(.42,1.,streak)*(.5+.5*cos(lateral*47.+reach));
          float sink=(1.-smoothstep(.19,.54,reach))*rate;
          float curl=.5+.5*sin(atan(gutter.y-inlet,along)*3.+reach*24.+surge*12.);
          float sheet=(1.-smoothstep(.5,1.12,reach))*(1.-rate);
          vec3 reflection=mix(vec3(.13,.21,.265),vec3(.018,.032,.049),roadSky.x)
            +amber*lamp*(.20+.09*streak);
          float mask=max(channel,max(sheet,sink))*rainfall;
          outgoingLight=mix(outgoingLight,reflection,.56*mask);
          outgoingLight+=mask*(glint*.19+sink*curl*.23)*
            (vec3(.77,.91,1.)*(1.-.80*roadSky.x)+lamp*amber);
        }
      }
      if(road.w>0. && layer.x>=0.){
        float grain=.5+.5*sin(road.x*16.+sin(road.y*9.));
        if(snowLine<=1.){
          float snow=smoothstep(snowLine-.006,snowLine+.006,layer.x);
          float edge=smoothstep(.93,1.05,road.w);
          float coverAmount=max(snow,edge*.78);
          outgoingLight=mix(outgoingLight,vec3(.73,.83,.91)*(.94+.06*grain-.76*roadSky.x)+lamp*amber*.37,coverAmount);
        }else if(layer.y>.45){
          float ripple=sin(dot(road.xy,vec2(3.,8.))+roadSky.z*3.+grain*.4);
          vec3 pool=vec3(.135,.29,.36)*(.94+.17*ripple-.65*roadSky.x)+lamp*amber*.27;
          outgoingLight=mix(outgoingLight,pool,.64+.21*layer.y);
        }
      }
      #include <opaque_fragment>`);
};
export function lampExposure(x,z,lights) {
  let irradiance=0;
  for (const [u,v] of lights || []) {
    const d2=(x-u)**2+(z-v)**2;
    // Lambert cosine times inverse square, softened by the mounting height.
    irradiance+=(1-THREE.MathUtils.smoothstep(d2,16,46))/(1+d2/8.1)**1.5;
  }
  return Math.min(1.35,irradiance);
}

// Sweep all pavement, shoulder and lane strips into a single draw call.
export function pavement(o, profile, preview) {
  const rows = sections(o, profile),
    positions = [],
    colors = [], cover=[], street=[], drainage=[], patterns=[],
    pattern = surfaces[o.surface]?.pattern || 0,
    indices = [];
  const c = Math.cos(o.a),
    s = Math.sin(o.a);
  function surface(x,z,wet,along=0,side=0) {
    cover.push(o.tunnel?-1:along/(distances.at(-1)||1),0);
    patterns.push(wet ? pattern : 0);
    drainage.push(along,side,wet && !o.tunnel && spacing>=3 ? spacing : 0,0);
    street.push(o.x+c*x+s*z,o.z-s*x+c*z,lampExposure(x,z,profile?.lights),wet);
  }
  function strip(width, color, offset, lift, path = rows, wet=false, rise=0, ground=false) {
    const rgb = new THREE.Color(color);
    for (let i = 0; i < path.length; i++) {
      const [u, v, nx, nz] = path[i],
        j = positions.length / 3;
      for (const d of [offset - width / 2, offset + width / 2]) {
        const x = u + d * nx,
          z = v + d * nz;
        positions.push(
          x,
          height(o.x + c * x + s * z, o.z - s * x + c * z) + lift + (ground ? 0 : deck(o,x)) + (d>offset?rise:0),
          z,
        );
        surface(x,z,wet ? 0.05+Math.abs(d)/(o.wide?2.2:1.1) : 0,wet ? distances[i] : 0,d);
        colors.push(rgb.r, rgb.g, rgb.b);
      }
      if (i) indices.push(j - 2, j - 1, j, j, j - 1, j + 1);
    }
  }
  const distances = [0];
  for (let i = 1; i < rows.length; i++) {
    const [x, z] = rows[i];
    distances.push(
      distances[i - 1] + Math.hypot(x - rows[i - 1][0], z - rows[i - 1][1]),
    );
  }
  const count=Math.max(1,Math.round(distances.at(-1)/12));
  const spacing=distances.at(-1)/count;
  function dashes(offset, width, color) {
    const length = distances.at(-1),
      period = length / Math.max(1, Math.round(length / 1.6));
    let i = 1;
    function sample(d) {
      while (distances[i] < d) i++;
      return blend(
        rows[i - 1],
        rows[i],
        (d - distances[i - 1]) / (distances[i] - distances[i - 1]),
      );
    }
    for (let d = 0; d < length - period / 2; d += period) {
      const start = sample(d + period * 0.28),
        from = i,
        end = sample(d + period * 0.72);
      strip(width, color, offset, 0.157, [start, ...rows.slice(from, i), end]);
    }
  }
  const sand = o.surface === "sand",
    dirt = sand || o.surface === "gravel";
  function paving(offset, width, lift) {
    // Transverse expansion joints share the tessellated surface and draw call.
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1],
        b = rows[i],
        length = distances[i] - distances[i - 1];
      if (length < 0.5) continue;
      strip(width, 0x918778, offset, lift, [
        blend(a, b, 1 - 0.048 / length),
        b,
      ]);
    }
  }
  // Set cast-iron grates into the curb. Use the same sweep as the pavement
  // so details follow slope and bend without separate scene objects.
  function drains(side, curb, top) {
    let next = 2.5;
    for (let i = 1; i < rows.length; i++) {
      if (distances[i] < next || distances.at(-1) - distances[i] < 1.5) continue;
      const span = distances[i] - distances[i - 1];
      if (span < 0.56) continue;
      const point = d => blend(rows[i - 1], rows[i], 0.5 + d / span);
      const center = side * (curb + 0.105);
      strip(0.17, 0x424b4b, center, top, [point(-0.24), point(0.24)]);
      for (let j = -2; j <= 2; j++)
        strip(0.14, 0x909892, center, top + 0.008, [
          point(j * 0.085 - 0.015), point(j * 0.085 + 0.015),
        ]);
      next = distances[i] + 9;
    }
  }
  if (preview)
    strip(o.type === "path" ? 1 : o.wide ? 5.52 : 3.32, 0xffffff, 0, 0.28);
  else if (o.type === "path") {
    strip(1, 0xe3c6a1, 0, 0.082);
    paving(0, 0.86, 0.09);
    for (const side of [-1, 1]) strip(0.075, 0xb28260, 0.463 * side, 0.094);
  } else if(o.controlled){
    // Sloped concrete parapets and a continuous raised central divider.
    const span=rows.filter(([x])=>fromEnd(o,x)>=3);
    const raised=rows.filter(([x])=>fromEnd(o,x)>=8);
    strip(5.34,0x596371,0,-.19,raised);
    for(const x of profile?.piers||[]){
      const h=deck(o,x);
      for(const side of [-1,1]){
        const wall=[[x+side*.34,-1.16,1,0],[x+side*.34,1.16,1,0]];
        strip(.01,0x8d9497,0,-h-.36,wall,false,h+.26);
        strip(.01,0xb4b5ab,0,-h-.36,[[x-.34,side*1.16,0,1],[x+.34,side*1.16,0,1]],false,h+.26);
      }
    }
    if(o.flyover && Number.isFinite(o.pierAt)){
      // Cast the support at the centre of the reserved two-cell footing.
      // A street footing sits underground. Only its slim median fin projects
      // above the asphalt, leaving both inside lanes clear.
      const a=o.pierAngle, u=o.pierAt, top=deck(o,u)-.16;
      const cos=Math.cos(a), sin=Math.sin(a);
      function beam(w,d,y,h,color){
        const path=[-w/2,w/2].map(t=>[u+t*cos,-t*sin,sin,cos]);
        strip(d,color,0,y+h,path,false,0,true);
        for(const side of [-1,1]){
          strip(.005,color,side*d/2,y,path,false,h,true);
          const end=[-d/2,d/2].map(t=>[u+side*w/2*cos+t*sin,-side*w/2*sin+t*cos,cos,-sin]);
          strip(.005,color,0,y,end,false,h,true);
        }
      }
      if(!o.median) beam(4,2,-.25,.52,0x868d8c);
      beam(3.55,o.median ? .12 : .85,-.18,top+.1,0xb6b5ad);
      beam(3.92,1.38,top-.34,.35,0x858e91);
      for(const sign of [-1,1]){
        const x=u+sign*1.79*cos,z=-sign*1.79*sin;
        for(let k=0;k<6;k++){
          strip(.007,k%2?0xf4b930:0x2c3134,0,.18+k*.16,
            [-1,1].map(t=>[x+t*.06*sin,z+t*.06*cos,cos,-sin]),false,.16,true);
        }
      }
    }
    strip(.12,0xe1dfd1,0,.47,span);
    for(const side of [-1,1]){
      strip(2.27,surfaces.express.color,side*1.135,.12,rows,true);
      strip(.49,0x59616b,side*2.515,.125);
      strip(.013,0xaaa99d,side*.057,.12,span,false,.35);
      strip(.046,0xffbb39,side*.144,.145);
      strip(.072,0xf7faf8,side*2.18,.146);
      strip(.03,0x78808b,side*2.66,-.19,raised,false,.65);
      strip(.15,0xbac0bd,side*2.66,.46,raised);
      strip(.024,0x909ca3,side*2.59,.125,raised,false,.335);
      dashes(side*1.1,.061,0xf4f4eb);
      // Channelise the separate entry and exit lanes at both terminals.
      for(const sign of [-1,1]){
        const path=span.filter(([x])=>x*sign>0 && fromEnd(o,x)<=10);
        const line=path.map(([x,z,u,v])=>[x,z+side*Math.max(0,9-fromEnd(o,x))*.17,u,v]);
        strip(.078,0xf6f4df,side*1.1,.17,line);
        for(let i=1;i<line.length;i++){
          const [x,z]=line[i];
          if(Math.abs(z)<.2) continue;
          strip(.08,0xe8e6d9,side*1.1,.165,[[x,0,0,1],[x+side*.44,z,0,1]]);
        }
      }
    }
  } else if (o.wide) {
    for (const side of [-1,1]) strip(2.2,o.surface==="express"?surfaces.express.color:0x414c59,side*1.1,0.12,rows,true);
    for (const side of [-1, 1]) {
      if(o.surface==="express"){
        strip(.56,0x56616b,side*2.48,.14);
        strip(.08,0xe9e8df,side*2.64,.155);
        strip(.09,0xffbc43,side*.085,.15);
        strip(.07,0xf9faf6,side*2.14,.15);
        dashes(side*1.1,.083,0xf6fafc);
        continue;
      }
      strip(0.56, 0xd2d0c9, side * 2.48, 0.17);
      paving(side * 2.48, 0.51, 0.18);
      strip(0.09, 0xe6e1d9, side * 2.24, 0.19);
      drains(side, 2.2, 0.202);
      strip(0.082, 0xf2f1dc, side * 2.13, 0.15);
      strip(0.052, 0xffbd4d, side * 0.07, 0.15);
      dashes(side * 1.1, 0.065, 0xeeeade);
    }
  } else {
    for (const side of [-1,1]) strip(1.1,surfaces[o.surface || "asphalt"].color,side*0.55,0.1,rows,true);
    for (const side of [-1, 1]) {
      if (o.level >= 2) strip(0.055, 0xf5c043, side * 1.065, 0.15);
      if (o.level >= 3) strip(0.057, 0xfff1bc, side * 0.083, 0.145);
      if (dirt) {
        strip(0.52, sand ? 0xcaba98 : 0xbcb5a8, side * 1.36, 0.12,rows,sand);
        if(!sand) for (const tire of [0.24, 0.79])
          strip(0.13, 0x756f68, side * tire, 0.13);
      } else {
        strip(0.56, 0xd2cec5, side * 1.38, 0.16);
        paving(side * 1.38, 0.5, 0.17);
        drains(side, 1.1, 0.193);
        strip(0.09, 0xe6e1d9, side * 1.13, 0.18);
        if (!pattern) strip(0.045, 0xeeeade, side * 0.99, 0.125);
      }
    }
    if (!dirt && !pattern && !(o.level >= 3)) dashes(0, 0.1, 0xf4e7b0);
  }
  // Flush circular storm inlets share the road mesh, including the raised
  // rim, recessed iron cover and parallel openings. Follow the local tangent.
  if (!preview && o.type==="road" && !o.tunnel && !o.controlled) {

    let section=1;
    for (let i=0; i<count && spacing>=3; i++) {
      const at=spacing*(i+0.5);
      while (section<rows.length-1 && distances[section]<at) section++;
      const span=distances[section]-distances[section-1];
      if (!span) continue;
      const [u,v,nx,nz]=blend(rows[section-1],rows[section],(at-distances[section-1])/span);
      const offset=(i%2 ? -1:1)*(o.wide?1.84:0.78);
      const top=(o.wide?0.12:0.1)+0.013;
      const point=(a,b,lift,hex)=>{
        const x=u+nx*(offset+b)+nz*a, z=v+nz*(offset+b)-nx*a;
        const color=new THREE.Color(hex);
        positions.push(x,height(o.x+c*x+s*z,o.z-s*x+c*z)+top+lift,z);
        colors.push(color.r,color.g,color.b);
        surface(x,z,false);
      };
      for (const [radius,lift,hex] of [[0.232,0,0x202b2e],[0.213,0.005,0x909597],[0.181,0.009,0x384246]]) {
        const base=positions.length/3;
        for (let j=0;j<16;j++) {
          const angle=j*Math.PI/8;
          point(radius*Math.cos(angle),radius*Math.sin(angle),lift,hex);
          if(j>=2) indices.push(base,base+j-1,base+j);
        }
      }
      for(let k=-2;k<=2;k++){
        const x=k*0.058, width=Math.sqrt(0.16**2-x*x);
        const base=positions.length/3;
        for(const sign of [-1,1]) for(const side of [-1,1])
          point(x+0.015*sign,side*width,0.014,0x899091);
        indices.push(base,base+1,base+2,base+1,base+3,base+2);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute("pavingType",new THREE.Float32BufferAttribute(patterns,1));
  const layer=new THREE.Float32BufferAttribute(cover,2);
  geo.setAttribute("cover",layer);
  geo.setAttribute("street",new THREE.Float32BufferAttribute(street,4));
  const drain = new THREE.Float32BufferAttribute(drainage,4);
  geo.setAttribute("drain",drain);
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, preview || pavementMaterial);
  // Only upload new flow values on a district capacity change.
  mesh.userData.crew=streetCrew(o,rows,distances);
  let lastRate = 0,lastDepth=0;
  mesh.onBeforeRender = () => {
    const rate = Math.round((o.drainRate || 0)*32)/32;
    const depth=o.flooded ? Math.max(.5,(o.ponding||0)/4) : 0;
    if(depth!==lastDepth){
      for(let i=0;i<layer.count;i++) layer.setY(i,depth);
      layer.needsUpdate=true;
      lastDepth=depth;
    }
    if (rate === lastRate) return;
    lastRate = rate;
    for(let i=0;i<drain.count;i++) drain.setW(i,rate);
    drain.needsUpdate = true;
  };
  mesh.receiveShadow = true;
  mesh.userData.own = true;
  return mesh;
}
