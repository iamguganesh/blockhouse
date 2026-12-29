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
    if (pair.length !== 2) continue;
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
const material = new THREE.MeshLambertMaterial({
  vertexColors: true,
  side: THREE.DoubleSide,
});
// The same shader covers pavement and markings. Sample lamps at build time
// and vary only three shared uniforms as daylight and weather change.
const roadSky = {value:new THREE.Vector3()};
export function roadWeather(weather,light,dt,time) {
  const sky=roadSky.value;
  sky.x=THREE.MathUtils.smoothstep(1-light,0.14,0.92);
  sky.y=THREE.MathUtils.damp(sky.y,weather==="Rain"?1:0,weather==="Rain"?0.55:0.075,dt);
  sky.z=time;
}
material.onBeforeCompile = shader => {
  shader.uniforms.roadSky=roadSky;
  shader.vertexShader="attribute vec4 street; varying vec4 road;\n"+shader.vertexShader
    .replace("#include <begin_vertex>","#include <begin_vertex>\nroad=street;");
  shader.fragmentShader="uniform vec3 roadSky; varying vec4 road;\n"+shader.fragmentShader
    .replace("#include <opaque_fragment>",`
      float lamp=road.z*roadSky.x;
      vec3 amber=vec3(1.,.62,.28);
      outgoingLight+=lamp*amber*(.14+diffuseColor.rgb*.53);
      if(roadSky.y>.01 && road.w>0.){
        vec2 p=road.xy;
        float pools=.46+.19*sin(3.3*p.x+sin(p.y*4.))+.17*sin(5.*p.y-p.x)
          +.105*sin(11.*p.x+3.*p.y)+.08*sin(p.y*16.-p.x*6.);
        float puddle=smoothstep(.56,.75,pools+.24*road.w)*roadSky.y;
        vec2 cell=floor(p*2.4);
        float phase=fract(roadSky.z*1.9+fract(sin(dot(cell,vec2(11.7,45.3)))*4375.));
        float ring=abs(length(fract(p*2.4)-.5)-phase*.43);
        float ripple=(1.-phase)*(1.-smoothstep(.01,.062,ring));
        outgoingLight*=1.-.29*roadSky.y;
        outgoingLight+=puddle*(vec3(.10,.15,.19)*(1.-.87*roadSky.x)
          +lamp*amber*.36+vec3(.13)*ripple);
      }
      #include <opaque_fragment>`);
};
// Sweep all pavement, shoulder and lane strips into a single draw call.
export function pavement(o, profile, preview) {
  const rows = sections(o, profile),
    positions = [],
    colors = [], street=[],
    indices = [];
  const c = Math.cos(o.a),
    s = Math.sin(o.a);
  function surface(x,z,wet) {
    let nearest=20;
    for (const [u,v] of profile?.lights || []) nearest=Math.min(nearest,(x-u)**2+(z-v)**2);
    street.push(o.x+c*x+s*z,o.z-s*x+c*z,(1-nearest/20)**2,wet);
  }
  function strip(width, color, offset, lift, path = rows, wet=false) {
    const rgb = new THREE.Color(color);
    for (let i = 0; i < path.length; i++) {
      const [u, v, nx, nz] = path[i],
        j = positions.length / 3;
      for (const d of [offset - width / 2, offset + width / 2]) {
        const x = u + d * nx,
          z = v + d * nz;
        positions.push(
          x,
          height(o.x + c * x + s * z, o.z - s * x + c * z) + lift,
          z,
        );
        surface(x,z,wet ? 0.05+Math.abs(d)/(o.wide?2.2:1.1) : 0);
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
  } else if (o.wide) {
    for (const side of [-1,1]) strip(2.2,0x414c59,side*1.1,0.12,rows,true);
    for (const side of [-1, 1]) {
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
        strip(0.52, sand ? 0xebc784 : 0xbcb5a8, side * 1.36, 0.12);
        for (const tire of [0.24, 0.79])
          strip(0.13, sand ? 0xb7844b : 0x756f68, side * tire, 0.13);
      } else {
        strip(0.56, 0xd2cec5, side * 1.38, 0.16);
        paving(side * 1.38, 0.5, 0.17);
        drains(side, 1.1, 0.193);
        strip(0.09, 0xe6e1d9, side * 1.13, 0.18);
        strip(0.045, 0xeeeade, side * 0.99, 0.125);
      }
    }
    if (!dirt && !(o.level >= 3)) dashes(0, 0.1, 0xf4e7b0);
  }
  // Flush circular storm inlets share the road mesh, including the raised
  // rim, recessed iron cover and parallel openings. Follow the local tangent.
  if (!preview && o.type==="road" && !o.tunnel) {
    const count=Math.max(1,Math.round(distances.at(-1)/12));
    const spacing=distances.at(-1)/count;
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
  geo.setAttribute("street",new THREE.Float32BufferAttribute(street,4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, preview || material);
  mesh.receiveShadow = true;
  mesh.userData.own = true;
  return mesh;
}
