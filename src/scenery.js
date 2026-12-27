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
    sun = { value: 1 };
  const surface = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      uniforms: { clock, sun },
      vertexShader: `varying vec2 pos;varying float edge;
 void main(){pos=position.xz;edge=uv.y*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float clock,sun;varying vec2 pos;varying float edge;
 void main(){
 float t=clock*.76;
 vec2 p=pos;
 float d=abs(edge);
 float swell=sin(p.x*2.-t)*.16+sin(p.y*2.4-t)*.2;
 float ripples=sin(p.y*12.+t*2.+sin(p.x*3.-t)+swell*4.)*.5+.5;
 float glint=pow(ripples,12.)*smoothstep(.3,.95,sin(p.x*3.3-t)*cos(p.y*4.-t));
 vec3 col=mix(vec3(.012,.155,.245),vec3(.027,.46,.49),smoothstep(.04,.84,d+swell*.13));
 col=mix(col,vec3(.38,.77,.65),smoothstep(.68,.94,d));
 col+=.04*swell+.023*ripples+.43*glint;
 col+=smoothstep(.79,.87,d+.02*sin(d*90.-t*3.))*.22;
 gl_FragColor=vec4(col*(.18+sun*.82),1.);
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
  function update(s, light, viewing, connected) {
    const time = (s.day - 1) * 24 + s.clock;
    clock.value = time * 2.5;
    sun.value = light;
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

// One additive draw for the warm pools falling on the street at dusk.
export function lampPools(scene) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d"),
    gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "#ffdf95eb");
  gradient.addColorStop(0.48, "#ffbc596b");
  gradient.addColorStop(1, "#ffb13a00");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const material = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const shape = new THREE.PlaneGeometry(5.7, 5.7).rotateX(-Math.PI / 2);
  let pools;
  return {
    rebuild(objects) {
      if (pools) {
        scene.remove(pools);
        pools.dispose();
      }
      const lamps = objects.filter((o) => o.type === "lamp" && o.cond > 0);
      pools = new THREE.InstancedMesh(shape, material, lamps.length);
      const d = new THREE.Object3D();
      lamps.forEach((o, i) => {
        const x = o.x + 1.35 * Math.sin(o.a),
          z = o.z + 1.35 * Math.cos(o.a);
        d.position.set(x, height(x, z) + 0.28, z);
        d.rotation.set(
          -Math.atan2(height(x, z + 1) - height(x, z - 1), 2),
          0,
          Math.atan2(height(x + 1, z) - height(x - 1, z), 2),
        );
        d.updateMatrix();
        pools.setMatrixAt(i, d.matrix);
      });
      scene.add(pools);
    },
    update(day) {
      pools.visible = day < 0.98;
      material.opacity = (1 - day) * 0.54;
    },
  };
}
