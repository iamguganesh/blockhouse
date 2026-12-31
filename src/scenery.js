import { riverZ, halfWidth, quay, bankDistance } from "./river.js";
import { miniature } from "./miniatures.js";
import * as THREE from "three";
import { height, box2 } from "./config.js";

// Mipmapped, periodic noise keeps fine detail stable as the camera zooms out.
export function grain(seed = 92) {
  const size = 512;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pixels = new Uint8Array(size * size * 4);
  const fields = [4, 8, 16, 32, 64, 128].map((n) => ({
    n,
    data: Float32Array.from({ length: n * n }, () => random() - 0.5),
  }));
  const smooth = (t) => t * t * (3 - 2 * t);
  function value({ n, data }, x, y) {
    const u = (x * n) / size,
      v = (y * n) / size,
      i = Math.floor(u),
      j = Math.floor(v);
    const a = smooth(u - i),
      b = smooth(v - j);
    const sample = (x, y) => data[(y % n) * n + (x % n)];
    return (
      (sample(i, j) * (1 - a) + sample(i + 1, j) * a) * (1 - b) +
      (sample(i, j + 1) * (1 - a) + sample(i + 1, j + 1) * a) * b
    );
  }
  for (let i = 0; i < size * size; i++) {
    const x = i % size,
      y = Math.floor(i / size);
    const f = fields.map((o) => value(o, x, y));
    const t =
      204 +
      52 * f[0] +
      50 * f[1] +
      44 * f[2] +
      34 * f[3] +
      26 * f[4] +
      26 * f[5] +
      37 * (random() - 0.5);
    pixels[4 * i] = Math.min(255, t + 28 * f[1]);
    pixels[4 * i + 1] = Math.min(255, t);
    pixels[4 * i + 2] = Math.min(255, t - 26 * f[1]);
    pixels[4 * i + 3] = 255;
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function riverView(scene) {
  const geometry = new THREE.PlaneGeometry(448, halfWidth * 2, 448, 1).rotateX(
    -Math.PI / 2,
  );
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setZ(i, pos.getZ(i) + riverZ(pos.getX(i)));
  const clock = { value: 0 },
    sun = { value: 1 },
    pollution = { value: 0 },
    cloud = { value: 0 },
    daylight = { value: new THREE.Vector3() };
  const surface = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      uniforms: { pollution, clock, sun, cloud, daylight },
      vertexShader: `varying vec2 pos;varying float edge;
 void main(){pos=position.xz;edge=uv.y*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float clock,sun,cloud,pollution;
 uniform vec3 daylight;
 varying vec2 pos;
 varying float edge;
 float hashWater(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float current(vec2 p){
   vec2 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(hashWater(i),hashWater(i+vec2(1,0)),f.x),
              mix(hashWater(i+vec2(0,1)),hashWater(i+1.),f.x),f.y);
 }
 void main(){
   // Channel coordinates bend with the shoreline. Different speeds shear
   // the wavelets downstream while the shallows remain fixed to the bank.
   float d=abs(edge),t=clock*(1.-.43*d*d);
   vec2 p=vec2(pos.x,edge*6.);
   float large=current(p*vec2(.47,1.6)-vec2(t*.68,0.));
   float fine=current(p*vec2(1.6,7.)+vec2(-t*1.9,large*2.));
   float chop=current(p*vec2(4.,13.)-vec2(t*3.,t*.28));
   vec2 slope=vec2(fine-.5,large+chop*.55-.775);
   vec3 n=normalize(vec3(slope.x*.22,1.,slope.y*.37));
   vec3 eye=isOrthographic ? vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])
     : normalize(cameraPosition-vec3(pos.x,-1.85,pos.y));
   float grazing=pow(1.-clamp(dot(n,eye),0.,1.),3.);
   float depth=smoothstep(.27,.86,d+.09*(large-.5));
   vec3 bed=mix(vec3(.012,.088,.095),vec3(.115,.248,.184),depth);
   vec3 sky=mix(vec3(.34,.57,.71),vec3(.39,.46,.49),cloud);
   sky=mix(sky,vec3(.85,.46,.24),daylight.z);
   float reflected=clamp(.08+grazing*.72+.15*fine+.05*chop,0.,.9);
   vec3 col=mix(bed,sky,reflected);
   vec3 ray=normalize(vec3(daylight.x,daylight.y,.47));
   float shine=pow(max(dot(reflect(-ray,n),eye),0.),96.);
   col+=vec3(1.,.85,.61)*shine*(1.-cloud)*sun;
   float rim=smoothstep(.69,.81,d+.045*(fine-.5));
   col=mix(col,vec3(.29,.32,.205),rim*.55);
   col+=.24*rim*smoothstep(.56,.91,chop*.55+fine*.45);
   col=mix(col,vec3(.16,.125,.043)*(.65+.5*fine),pollution*.86);
   gl_FragColor=vec4(col*(.12+.88*sun),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    }),
  );
  surface.position.y = -1.85;
  scene.add(surface);
  const dock = miniature("quay", (p) => {
    const b = (...v) => p("block", ...v);
    b(0x73513e, 0, -0.08, 1.27, 2.15, 0.23, 3.54);
    for (let i = 0; i < 16; i++)
      b(0xc5935d, 0, 0.057, -0.4 + 0.218 * i, 2.18, 0.055, 0.196);
    for (const side of [-1, 1]) {
      for (const z of [0.2, 1.55, 2.85])
        p("tube", 0x594539, side * 1.06, -0.96, z, 0.19, 2.56, 0.19);
      for (const z of [0.2, 1.55])
        b(0xfff0d7, side * 0.91, 0.93, z, 0.105, 1.8, 0.105);
      b(0xffc554, side * 0.91, 1.69, 0.88, 0.11, 0.23, 1.53);
    }
    b(0x17516a, 0, 1.89, 0.9, 2.5, 0.2, 2.16);
    for (let i = -3; i <= 3; i++)
      b(0x4d9ca2, i * 0.34, 2, 0.9, 0.04, 0.055, 2.12);
    b(0xe09631, 0, 0.21, 2.89, 2.25, 0.22, 0.15);
    b(0x4c6d81, 0, -0.86, 3.24, 1.44, 0.17, 1.93, 1.12);
  });
  dock.position.set(quay.x, 0, quay.z);
  scene.add(dock);
  const boats = [0xf18d29, 0x1d9b9b].map((color) => {
    const m = miniature("ferry" + color, (p) => {
      const b = (...v) => p("block", ...v);
      p("soft", 0x243f52, 0, 0.05, 0, 3.52, 0.42, 1.28);
      p("soft", 0xfff0cf, 0, 0.28, 0, 3.41, 0.23, 1.26);
      b(color, 0, 0.34, 0, 3.23, 0.1, 1.29);
      b(0x22536a, 0.12, 0.63, 0, 2.25, 0.51, 1.02);
      for (let i = -2; i <= 2; i++)
        b(0xfff1d6, 0.12 + 0.5 * i, 0.64, 0, 0.07, 0.5, 1.06);
      b(0xfff2da, 0.12, 0.91, 0, 2.49, 0.12, 1.16);
      b(color, -0.59, 1.08, 0, 0.34, 0.3, 0.58);
      b(0x263847, -0.59, 1.25, 0, 0.39, 0.08, 0.62);
      b(color, 0.6, 1, 0, 0.52, 0.1, 0.87);
      for (const side of [-1, 1]) {
        p("ring", 0xf06936, -1.19, 0.51, side * 0.55, 0.42, 0.42, 0.42);
        b(0xffdb80, 1.49, 0.46, side * 0.43, 0.14, 0.17, 0.14);
      }
    });
    scene.add(m);
    return m;
  });
  const pilot = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.25, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffdd67 }),
  );
  pilot.position.set(quay.x, 0.17, quay.z - 2);
  scene.add(pilot);
  const spans = new THREE.Group();
  scene.add(spans);
  const block = new THREE.BoxGeometry(),
    steel = new THREE.MeshStandardMaterial({ color: 0x637485 });
  const shadowMat=new THREE.MeshBasicMaterial({
    color:0x08212b,transparent:true,opacity:0.42,depthWrite:false
  });
  function rebuild(objects) {
    spans.clear();
    for (const o of objects) {
      const { w, d } = box2(o);
      if (o.highway || bankDistance(o.x, o.z) > Math.hypot(w, d) * 0.7 + 2)
        continue;
      const c = Math.cos(o.a),
        sn = Math.sin(o.a);
      function span(start, end) {
        const mid = (start + end) / 2;
        const deck = new THREE.Mesh(block, steel);
        deck.rotation.y = o.a;
        deck.position.set(o.x + mid * c, -0.173, o.z - mid * sn);
        deck.scale.set(end - start, 0.34, d);
        deck.receiveShadow = true;
        spans.add(deck);
        if(o.type!=="road" || o.tunnel || end-start<8 || Math.abs(sn)<0.6) return;
        const shade=new THREE.Mesh(block,shadowMat);
        shade.rotation.y=o.a;
        shade.position.set(deck.position.x+.38,-1.84,deck.position.z-.32);
        shade.scale.set(end-start,.012,d+.42);
        spans.add(shade);
        // Keep the middle of the channel free for passing ferries.
        const rail=miniature("river-rail",p=>{
          const box=(...a)=>p("block",...a);
          box(0x40535a,0,-0.27,0,1,0.33,0.14);
          box(0xc9c6b9,0,0.23,0,1,0.23,0.14);
          for(const y of [0.48,0.72]) box(0x42545c,0,y,0,1,0.055,0.085);
          for(let i=-6;i<=6;i++) {
            box(0x546469,i/12,0.53,0,0.006,0.46,0.072);
            if(i%3===0) box(0xffbf57,i/12,0.78,0,0.009,0.07,0.11);
          }
        });
        for(const side of [-1,1]){
          const m=side===1?rail:rail.clone();
          m.scale.x=end-start;
          m.rotation.y=o.a;
          const v=side*(d/2-0.035);
          m.position.set(deck.position.x+v*sn,0,deck.position.z+v*c);
          spans.add(m);
          const u=mid+side*(end-start)*0.32;
          const pier=new THREE.Mesh(block,steel);
          pier.rotation.y=o.a;
          pier.position.set(o.x+u*c,-1.72,o.z-u*sn);
          pier.scale.set(.62,2.98,d-.36);
          spans.add(pier);
        }
      }
      // Older saves can contain buildings on the new channel. Support
      // their footprints while limiting new road decks to actual crossings.
      if (!o.len) {
        if (bankDistance(o.x, o.z) < Math.hypot(w, d) / 2) span(-w / 2, w / 2);
        continue;
      }
      const samples = Math.ceil(w * 2),
        step = w / samples;
      let start = null;
      for (let i = 0; i <= samples; i++) {
        const u = i * step - w / 2;
        const crossing =
          i < samples &&
          bankDistance(o.x + (u + step / 2) * c, o.z - (u + step / 2) * sn) <=
            1 + d * 0.5 * Math.abs(c);
        if (crossing && start === null) start = u;
        if (!crossing && start !== null) {
          span(start, u);
          start = null;
        }
      }
    }
  }
  function update(s, light, viewing, connected, angle, warm, cover) {
    const time = (s.day - 1) * 24 + s.clock;
    clock.value = time * 2.5;
    sun.value = light;
    cloud.value=cover;
    pollution.value=(s.riverPollution||0)/100;
    daylight.value.set(-Math.cos(angle),Math.max(.1,Math.sin(angle)),warm);
    pilot.visible = viewing;
    dock.visible = !!s.pier;
    boats.forEach((m, i) => {
      const side = i ? 1 : -1;
      const delta = ((s.clock - 6 - i * 4 + 12) % 8) - 4;
      m.visible =
        !!s.pier &&
        connected &&
        s.weather !== "Fog" &&
        s.clock >= 2 &&
        s.clock < 22 &&
        Math.abs(delta) < 3.95;
      if (!m.visible) return;
      const x = quay.x + side * Math.max(0, Math.abs(delta) - 0.72) * 57;
      const slope = (riverZ(x + 0.1) - riverZ(x - 0.1)) * 5;
      m.position.set(
        x,
        -1.84 + 0.039 * Math.sin(time * 7),
        riverZ(x) - 1.1 + 0.6 * Math.min(4, Math.abs(x - quay.x)),
      );
      m.rotation.y =
        -Math.atan(slope) +
        (i ? Math.PI : 0) +
        Math.PI * THREE.MathUtils.smoothstep(delta, -0.35, 0.35);
    });
  }
  return { update, rebuild };
}
// Soft contact shadows also work on devices without shadow maps.
export function footprints(scene) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d"),
    gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "#142323ee");
  gradient.addColorStop(0.58, "#142323ad");
  gradient.addColorStop(1, "#14232300");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const material = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas),
    transparent: true,
    opacity: 0.64,
    depthWrite: false,
  });
  const shape = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  let decals;
  return (objects) => {
    if (decals) {
      scene.remove(decals);
      decals.dispose();
    }
    const props = objects.filter(
      (o) => !o.len && o.type !== "bridge" && o.type !== "circle",
    );
    decals = new THREE.InstancedMesh(shape, material, props.length);
    const d = new THREE.Object3D();
    props.forEach((o, i) => {
      const { w, d: depth } = box2(o),
        x = o.x + 0.32,
        z = o.z - 0.31;
      d.position.set(x, height(x, z) + 0.05, z);
      d.scale.set(w * 1.68 + 1, 1, depth * 1.68 + 1);
      d.rotation.set(
        -Math.atan2(height(x, z + 1) - height(x, z - 1), 2),
        o.a,
        Math.atan2(height(x + 1, z) - height(x - 1, z), 2),
        "ZXY",
      );
      d.updateMatrix();
      decals.setMatrixAt(i, d.matrix);
    });
    scene.add(decals);
  };
}
