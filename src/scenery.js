import * as THREE from "three";
import { height, box2, LAKES } from "./config.js";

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

export function lakes(scene) {
  const clock = { value: 0 },
    sun = { value: 1 };
  for (const [x, z, r] of LAKES) {
    const surface = new THREE.Mesh(
      new THREE.CircleGeometry(0.91 * r, 96).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        uniforms: { clock, sun, radius: { value: r } },
        vertexShader: `varying vec2 pos;
 void main(){pos=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform float clock,sun,radius;varying vec2 pos;
 void main(){
 float t=clock*.55;
 vec2 p=pos;
 float d=length(p)/(.91*radius);
 float swell=sin(p.x*2.+t)*.16+sin(p.y*2.4-t)*.2;
 float ripples=sin(p.y*12.+t*2.+sin(p.x*3.+t)+swell*4.)*.5+.5;
 float glint=pow(ripples,12.)*smoothstep(.3,.95,sin(p.x*3.3+t)*cos(p.y*4.-t));
 vec3 col=mix(vec3(.012,.15,.235),vec3(.024,.43,.49),smoothstep(.04,.94,d+swell*.13));
 col=mix(col,vec3(.38,.77,.65),smoothstep(.79,1.,d));
 col+=.04*swell+.023*ripples+.43*glint;
 col+=smoothstep(.96,1.,d+.01*sin(d*90.-t*3.))*.22;
 gl_FragColor=vec4(col*(.18+sun*.82),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
      }),
    );
    surface.position.set(x, -0.215, z);
    scene.add(surface);
  }
  return (time, light) => {
    clock.value = time;
    sun.value = light;
  };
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
