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
// Sweep all pavement, shoulder and lane strips into a single draw call.
export function pavement(o, profile, preview) {
  const rows = sections(o, profile),
    positions = [],
    colors = [],
    indices = [];
  const c = Math.cos(o.a),
    s = Math.sin(o.a);
  function strip(width, color, offset, lift, path = rows) {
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
    strip(4.4, 0x414c59, 0, 0.12);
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
    strip(2.2, surfaces[o.surface || "asphalt"].color, 0, 0.1);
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
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, preview || material);
  mesh.receiveShadow = true;
  mesh.userData.own = true;
  return mesh;
}
