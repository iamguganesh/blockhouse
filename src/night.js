import * as T from "three";
import { height, box2 } from "./config.js";
import { showing } from "./shows.js";

// World-space footprint, camera-facing halo, and directional beam.
// All three use the same quad, with no shadow maps or extra scene lights.
const ground = 0,
  halo = 1,
  beam = 2,
  lantern = 3;
const honey = [1, 0.64, 0.28],
  ice = [0.67, 0.86, 1],
  coral = [1, 0.08, 0.025];
function batch(scene, capacity, uniforms) {
  const g = new T.InstancedBufferGeometry();
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3),
  );
  const attr = (name, n) => {
    const a = new T.InstancedBufferAttribute(new Float32Array(capacity * n), n);
    a.setUsage(T.DynamicDrawUsage);
    g.setAttribute(name, a);
    return a;
  };
  const centers = attr("center", 3),
    shape = attr("shape", 4),
    paint = attr("paint", 4);
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
 attribute vec3 center;
 attribute vec4 shape,paint;
 varying vec2 q;
 varying vec4 tint;
 varying float kind;
 void main(){
 q=position.xy;
 tint=paint;
 kind=shape.w;
 vec2 size=q*shape.xy;
 vec4 p=modelViewMatrix*vec4(center,1.);
 if(kind==1. || kind==3.){
 p.xy+=size;
 p.z+=.24;
 }else{
 float c=cos(shape.z),s=sin(shape.z);
 p+=modelViewMatrix*vec4(c*size.x-s*size.y,0.,-s*size.x-c*size.y,0.);
 }
 gl_Position=projectionMatrix*p;
 }`,
    fragmentShader: `
 uniform float power,wet;
 varying vec2 q;
 varying vec4 tint;
 varying float kind;
 void main(){
 float r=dot(q,q);
 float edge=max(0.,1.-r);
 float f=edge*edge;
 if(kind==3.){
 // Small luminous lens and a faint atmospheric skirt on wet nights.
 f*=1.12*exp(-r*64.)+(.085+wet*.055)*exp(-r*4.8);
 }else if(kind==1.){
 f*=.38+1.4/(1.+90.*r);
 }else if(kind==2.){
 float t=(1.-q.y)*.5;
 float width=.48+.52*t;
 float spread=abs(q.x)/width;
 float pair=exp(-12.*pow(abs(spread-.42),2.));
 f=(.6+.4*pair)*(1.-smoothstep(.38,1.,spread))*(1.-t)*(1.-t)*smoothstep(0.,.16,t);
 }else{
 f*=1.+wet*.48;
 }
 gl_FragColor=vec4(tint.rgb,power*tint.a*f);
 }`,
  });
  const mesh = new T.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 2;
  scene.add(mesh);
  let n = 0;
  return {
    reset() {
      n = 0;
    },
    add(kind, x, y, z, w, d, a, color, strength) {
      if (n >= capacity) return;
      centers.setXYZ(n, x, y, z);
      shape.setXYZW(n, w, d, a, kind);
      paint.setXYZW(n, ...color, strength);
      n++;
    },
    finish() {
      g.instanceCount = n;
      for (const a of [centers, shape, paint]) {
        a.clearUpdateRanges();
        if (n) a.addUpdateRange(0, n * a.itemSize);
        a.needsUpdate = true;
      }
    },
    show(active) {
      mesh.visible = active && g.instanceCount > 0;
    },
    dispose() {
      scene.remove(mesh);
      g.dispose();
      material.dispose();
    },
  };
}
export const lampRadius = (o) => 3.65 + 0.68 * ((o.level || 1) - 1);
export function nightPower(day) {
  return T.MathUtils.smoothstep(1 - day, 0.14, 0.92);
}
export function nightLights(scene) {
  const uniforms = { power: { value: 0 }, wet: { value: 0 } };
  let streetFixtures = [];
  let fixed,
    capacity = 0,
    dirty = true,
    stamp;
  const moving = batch(scene, 180 * 7, uniforms);
  const view = new T.Frustum(),
    matrix = new T.Matrix4(),
    bounds = new T.Sphere(new T.Vector3(), 5);
  function rebuild(s, entries) {
    const fixtures = s.objects.filter(
      (o) =>
        o.cond !== 0 &&
        (o.highway ||
          ["lamp", "nightmarket", "teahouse", "store", "busstop", "company", "factory"].includes(o.type)),
    );
    fixtures.push(...streetFixtures);
    const needed =
      2 +
      fixtures.reduce(
        (n, o) =>
          n +
          (o.highway
            ? 4 * Math.ceil(o.len / 18)
            : ["nightmarket","teahouse"].includes(o.type)
              ? 10
              : 2),
        0,
      );
    if (!fixed || needed > capacity) {
      fixed?.dispose();
      capacity = Math.max(128, needed * 2);
      fixed = batch(scene, capacity, uniforms);
    }
    fixed.reset();
    for (const o of fixtures) {
      const c = Math.cos(o.a),
        sin = Math.sin(o.a);
      function light(u, v, y, color, r, intensity, offset = 0) {
        const x = o.x + c * u + sin * v,
          z = o.z - sin * u + c * v;
        fixed.add(
          o.type==="lamp" ? lantern : halo,
          x,
          o.base != null && o.type==="lamp" ? o.base+2.803 : height(x, z)+y,
          z,
          r * 0.46,
          r * 0.46,
          0,
          color,
          intensity,
        );
        // A faint spill on the verge softens the pavement boundary.
        // The main light remains in the road shader.
        const px = x + sin * offset,
          pz = z + c * offset;
        fixed.add(
          ground,
          px,
          height(px, pz) + 0.33,
          pz,
          r,
          r * 0.84,
          o.a,
          color,
          intensity * (o.type==="lamp" ? 0.11 : 0.58),
        );
      }
      if (o.highway) {
        for (let x = -o.len / 2; x < o.len / 2; x += 3) {
          if (x % 18 !== 0 || entries.some((e) => Math.abs(o.x + x - e.x) <= 12))
            continue;
          for (const side of [-1, 1])
            light(x, side * 2.15, 3, ice, 4, 0.55, -side * 0.65);
        }
      } else if (o.type === "lamp")
        light(
          0,
          0.99,
          2.87,
          o.level === 3 ? [1, 0.90, 0.75] : [1, 0.81, 0.59],
          lampRadius(o),
          0.64,
          0.47,
        );
      else if (o.type === "busstop") light(0, 0, 1.62, ice, 1.8, 0.57);
      else if (
        o.type === "store" &&
        !o.abandoned &&
        s.clock < 22 &&
        s.clock >= 8
      )
        light(0, box2(o).d / 2, 1.47, honey, 2, 0.48, 0.4);
      else if ((o.type === "company" || o.type === "factory") && o.connected && !o.abandoned) {
        const { w, d } = box2(o);
        const office = o.type === "company";
        const narrow = w < 2;
        const front = d / 2 - (narrow ? Math.min(0.48, d * 0.17) : 0);
        light(0, front + 0.12, narrow ? 0.74 : 1.72,
          office ? honey : ice, narrow ? 1.15 : 2.45, office ? 0.38 : 0.46, 0.44);
      }
      else if (["nightmarket","teahouse"].includes(o.type) && showing(s, o)) {
        for (let i = -2; i <= 2; i++)
          light(
            i * 1.16,
            -0.12,
            o.type==="teahouse" ? 2.31 : 2.46 + 0.07 * i * i,
            o.type!=="teahouse" && i % 2 ? [1, 0.24, 0.08] : honey,
            1.86,
            0.84,
            0.54,
          );
      }
    }
    if (s.cart) {
      const { x, z } = s.cart;
      fixed.add(
        halo,
        x,
        height(x, z) + 1.87,
        z,
        0.94,
        0.94,
        0,
        [1, 0.46, 0.31],
        0.72,
      );
      fixed.add(
        ground,
        x,
        height(x, z) + 0.31,
        z,
        2.35,
        1.9,
        s.cart.a,
        honey,
        0.5,
      );
    }
    fixed.finish();
  }
  function vehicle(v) {
    if (
      v.queued ||
      v.done ||
      v.status === "Parked" ||
      v.status === "Away" ||
      v.status === "Blocked" ||
      !Number.isFinite(v.angle)
    )
      return;
    const { x, z, angle: a } = v;
    bounds.center.set(x, v.lift || 0, z);
    if (!view.intersectsSphere(bounds)) return;
    const dx = Math.sin(a),
      dz = Math.cos(a),
      l =
        v.kind === "patrol" || v.kind === "security"
          ? 0.83
          : v.kind === "icecream"
            ? 1.3
            : v.truck || v.kind
              ? 1.48
              : 0.9;
    const y = height(x, z) + (v.lift || 0);
    const reach = v.braking ? 0.86 : 1.84;
    const cx = x + dx * (l + reach),
      cz = z + dz * (l + reach);
    if (!v.slope && !v.lift)
      moving.add(beam, cx, height(cx, cz) + 0.37, cz, 0.91, reach, a, [0.90,0.93,1], 0.39);
    for (const side of [-0.32, 0.32]) {
      moving.add(
        halo,
        x + dx * l + side * dz,
        y + 0.64,
        z + dz * l - side * dx,
        0.35,
        0.35,
        0,
        ice,
        0.77,
      );
      moving.add(
        halo,
        x - dx * l + side * dz,
        y + 0.58,
        z - dz * l - side * dx,
        v.braking ? 0.42 : 0.28,
        v.braking ? 0.42 : 0.28,
        0,
        coral,
        v.braking ? 1.25 : 0.57,
      );
    }
  }
  return {
    invalidate(lamps) {
      if (lamps) streetFixtures = lamps;
      dirty = true;
    },
    update(s, day, camera, through) {
      const power = (uniforms.power.value = nightPower(day));
      uniforms.wet.value = s.weather === "Rain" ? 1 : 0;
      if (!power) {
        fixed?.show(false);
        moving.show(false);
        return;
      }
      const hour = s.day * 24 + Math.floor(s.clock);
      if (dirty || hour !== stamp) {
        rebuild(s, through.net().entries);
        dirty = false;
        stamp = hour;
      }
      fixed.show(true);
      moving.reset();
      if (camera.zoom > 0.43) {
        camera.updateMatrixWorld();
        view.setFromProjectionMatrix(
          matrix.multiplyMatrices(
            camera.projectionMatrix,
            camera.matrixWorldInverse,
          ),
        );
        for (const v of through.cars()) vehicle(v);
        for (const v of s.trips || []) vehicle(v);
        for (const id in s.vehicles) vehicle(s.vehicles[id]);
      }
      moving.finish();
      moving.show(true);
    },
  };
}
