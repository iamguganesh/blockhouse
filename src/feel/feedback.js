import * as T from "three";
import { construction, decal, pop, smooth } from "./site.js";

import { variation } from "./sound.js";
export { variation };
// Exact critically damped step. Input impulses are velocities, not frame deltas.
export function spring(x, v, dt, k = 21) {
  const b = v + k * x,
    e = Math.exp(-k * dt);
  return [(x + b * dt) * e, (v - b * k * dt) * e];
}
export function feedback({
  scene,
  terrain = () => 0,
  play = () => {},
  reduced = false,
}) {
  const sites = new Map(),
    pulses = [];
  let shake = 1,
    weight = 0,
    previous = null,
    bob = 0,
    lift = 0,
    lean = 0,
    turn = 0;
  function impulse(kind, strength) {
    play(kind, variation());
    if (!reduced) {
      shake = 0;
      weight = strength;
    }
  }
  function pulse(foot) {
    if (reduced) return;
    if (pulses.length >= 40) pulses.shift().fx.dispose();
    pulses.push({ age: 0, fx: decal(scene, foot, terrain) });
  }
  function placed(footprints, kind = "build") {
    impulse(kind, kind === "road" ? 0.035 : 0.055);
    for (const f of footprints.slice(-40)) pulse(f);
  }
  function bind(record, root) {
    record.root = root;
    record.scale = root.scale.clone();
    record.pos = root.position.clone();
  }
  function attach(id, root, foot, seconds = 1.35) {
    if (reduced || sites.has(id)) return;

    const h =
      foot.h ?? Math.max(0.5, new T.Box3().setFromObject(root).max.y - foot.y);
    const record = {
      age: 0,
      duration: Math.max(0.01, seconds),
      foot,
      landed: false,
      fx: construction(scene, { ...foot, h }),
    };
    bind(record, root);
    sites.set(id, record);
  }
  function cancel(id) {
    sites.get(id)?.fx.dispose();
    sites.delete(id);
  }
  function rebind(roots) {
    for (const [id, r] of sites) {
      const next = roots.get(id);
      if (!next) cancel(id);
      else bind(r, next);
    }
  }
  // Render-time transforms only. Never feed the display offset back into picking.
  function render(dt, camera, pixels, ghost, draw) {
    if (!ghost && !sites.size && !pulses.length && shake >= 0.38) {
      previous = null;
      return draw();
    }
    const restore = [];
    try {
      if (!reduced && ghost) {
        const { object, x, z, a } = ghost;
        if (previous) {
          const dx = x - previous.x,
            dz = z - previous.z,
            da = Math.sin(a - previous.a);
          lift += Math.min(3, Math.hypot(dx, dz) * 0.9 + Math.abs(da) * 5);
          turn += T.MathUtils.clamp(da * 3 + (dx - dz) * 0.2, -1.6, 1.6);
        } else lift = 3;
        previous = { x, z, a };
        [bob, lift] = spring(bob, lift, dt, 17);
        [lean, turn] = spring(lean, turn, dt);
        const y = object.position.y,
          angle = object.rotation.z;
        object.position.y += Math.min(0.19, bob);
        object.rotation.z +=
          T.MathUtils.clamp(lean, -0.08, 0.08) /
          Math.max(1, (ghost.width ?? object.scale.x) / 3);
        restore.push(() => {
          object.position.y = y;
          object.rotation.z = angle;
        });
      } else previous = null;
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.age += dt;
        if (p.age >= 0.52) {
          p.fx.dispose();
          pulses.splice(i, 1);
        } else p.fx.update(p.age / 0.52);
      }
      for (const [id, r] of sites) {
        r.age += dt;
        const end = r.age - r.duration;
        if (end >= 0 && !r.landed) {
          r.landed = true;
          impulse("thud", 0.062);
          pulse(r.foot);
        }
        if (end >= 0.48) {
          cancel(id);
          continue;
        }
        const rise = smooth(Math.min(1, r.age / r.duration));
        const factor = end < 0 ? Math.max(0.0001, rise) : pop(end);
        const { root, scale, pos, foot } = r;
        root.scale.copy(scale).multiplyScalar(end < 0 ? 1 : factor);
        root.scale.y = scale.y * factor;
        root.position.y = foot.y + (pos.y - foot.y) * factor;
        restore.push(() => {
          root.scale.copy(scale);
          root.position.copy(pos);
          root.updateMatrixWorld(true);
        });
        r.fx.update(r.age, rise, end, pixels);
      }
      if (shake < 0.38) {
        const pos = camera.position.clone(),
          k = (weight * Math.exp(-13 * shake)) / (camera.zoom || 1);
        camera.translateX(k * Math.sin(69 * shake));
        camera.translateY(-k * Math.cos(49 * shake));
        shake += dt;
        restore.push(() => {
          camera.position.copy(pos);
          camera.updateMatrixWorld(true);
        });
      }
      draw();
    } finally {
      for (const undo of restore) undo();
    }
  }
  function dispose() {
    for (const id of sites.keys()) cancel(id);
    for (const p of pulses) p.fx.dispose();
    pulses.length = 0;
    previous = null;
    shake = 1;
  }
  return {
    attach,
    placed,
    rebind,
    cancel,
    render,
    dispose,
    get active() {
      return sites.size;
    },
  };
}
