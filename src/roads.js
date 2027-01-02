import {deck,run,fromEnd,onDeck} from "./express.js";
import { bankDistance } from "./river.js";
import { carBays, contains, facility, local } from "./life.js";
import { WOODS } from "./config.js";
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const mix = (a, b, t) => ({
  x: a.x + (b.x - a.x) * t,
  z: a.z + (b.z - a.z) * t,
});
export function project(r, p) {
  const t = (p.x - r.x) * Math.cos(r.a) - (p.z - r.z) * Math.sin(r.a);
  return local(r, Math.max(-r.len / 2, Math.min(r.len / 2, t)), 0);
}
function roadPieces(objects) {
  return objects.flatMap((o) => {
    if (o.cond === 0) return [];
    if (o.type === "road") return [o];
    if (o.type === "bridge")
      return [{ ...o, type: "road", len: 24, bridge: true }];
    if (o.type !== "circle") return [];
    const points = Array.from({ length: 17 }, (_, i) =>
      local(
        o,
        3.7 * Math.cos((i * Math.PI) / 8),
        3.7 * Math.sin((i * Math.PI) / 8),
      ),
    );
    return street(points, false).map((r) => ({ ...r, ring: o.id }));
  });
}
function atRamp(r, p) {
  if(r.controlled) return fromEnd(r,run(r,p))<.1;
  return (
    !r.bridge ||
    Math.abs((p.x - r.x) * Math.cos(r.a) - (p.z - r.z) * Math.sin(r.a)) > 11.5
  );
}
export function elevation(objects, p, angle) {
  for (const o of objects)
    if(o.controlled && o.cond!==0 && onDeck(o,p,angle)) return deck(o,run(o,p));
    else if (
      o.type === "bridge" &&
      o.cond !== 0 &&
      Math.abs((p.x - o.x) * Math.sin(o.a) + (p.z - o.z) * Math.cos(o.a)) <
        1.75 &&
      Math.abs((p.x - o.x) * Math.cos(o.a) - (p.z - o.z) * Math.sin(o.a)) <
        12 &&
      Math.abs(Math.sin(angle + o.a)) > 0.82
    ) {
      const along = (p.x - o.x) * Math.cos(o.a) - (p.z - o.z) * Math.sin(o.a);
      return bridgeHeight(along);
    }
  return 0;
}
export const bridgeHeight = (x) =>
  Math.min(3, Math.max(0, 12 - Math.abs(x)) * 0.4);
// Split center lines at crossings and snapped endpoints. Search once from town.
export function network(objects, stops, includeEnds = false) {
  const roads = roadPieces(objects);
  const nodes = new Map(roads.map((r) => [r, []]));
  function node(r, p) {
    const n = { ...p, cost: Infinity, edges: [] };
    nodes.get(r).push(n);
    return n;
  }
  function connect(a, b) {
    a.edges.push(b);
    b.edges.push(a);
  }
  // Reject disjoint road bounds before exact crossing and snap tests.
  // Keep original iteration order for equal-distance routes and stops.
  const spans = roads.map(r => {
    const a = local(r, -r.len / 2, 0), b = local(r, r.len / 2, 0);
    return { a, b, rx: Math.abs(a.x-b.x)/2, rz: Math.abs(a.z-b.z)/2 };
  });
  for (let i=0; i<roads.length; i++) {
    const r = roads[i], {a,b,rx,rz} = spans[i];
    for (let j=i+1; j<roads.length; j++) {
      const s = roads[j], other = spans[j];
      if (Math.abs(s.x-r.x) > rx+other.rx+1.65 ||
          Math.abs(s.z-r.z) > rz+other.rz+1.65) continue;
      const side = (p) =>
        (p.x - s.x) * Math.sin(s.a) + (p.z - s.z) * Math.cos(s.a);
      const t = side(a) / (side(a) - side(b));
      if (t >= 0 && t <= 1) {
        const p = mix(a, b, t);
        if (atRamp(r, p) && atRamp(s, p) && dist(project(s, p), p) < 0.001) {
          connect(node(r, p), node(s, p));
          continue;
        }
      }
      for (const [u, v] of [
        [r, s],
        [s, r],
      ])
        for (const sign of [-1, 1]) {
          const p = local(u, (sign * u.len) / 2, 0),
            q = project(v, p);
          if (atRamp(u,p) && atRamp(v, q) && dist(p, q) < (u.ring && v.ring ? 0.01 : 1.65))
            connect(node(u, p), node(v, q));
        }
    }
  }
  if (stops) {
    const highway = roads.find(r => r.highway);
    for (const [building] of stops) {
      if (building.highway) {
        const entry = roads.find((r) => r === building);
        if (entry)
          stops.set(building, node(entry, local(entry, entry.len / 2 - 1, 0)));
        continue;
      }
      let nearest,
        limit = 12;
      const door =
        building.type === "bin" || building.type?.startsWith("bus")
          ? building
          : facility(building).entrance;
      if (building.type === "bin" || building.type?.startsWith("bus"))
        limit = 4.5;
      for (let i=0; i<roads.length; i++) {
        const r = roads[i];
        if (r.highway || r.controlled || r.bridge || r.ring) continue;
        if (Math.abs(door.x-r.x) > spans[i].rx+limit+1e-7 ||
            Math.abs(door.z-r.z) > spans[i].rz+limit+1e-7) continue;
        if (
          building.type === "factory" &&
          building.roadId &&
          building.roadId !== r.id
        )
          continue;
        const point = project(r, door),
          gap = dist(point, door);
        if (gap <= limit) {
          nearest = { r, point };
          limit = gap;
        }
      }
      if (nearest) {
        // No stopping in a merge. Use the first safe curb on this feeder.
        const {r, point} = nearest;
        if (highway && point.z < highway.z + 10 && Math.abs(Math.sin(r.a)) > 0.1) {
          const atZ = z => ({x:r.x + (r.z-z)/Math.tan(r.a), z});
          if (dist(project(r,atZ(highway.z)),atZ(highway.z)) < 0.01) {
            const curb = project(r,atZ(highway.z+10));
            if (curb.z < highway.z+6) continue;
            stops.set(building,node(r,curb));
            continue;
          }
        }
        stops.set(building, node(r, point));
      }
    }
  }
  if (includeEnds)
    for (const r of roads)
      for (const side of [-0.5, 0.5]) node(r, local(r, r.len * side, 0));
  const queue = [];
  for (const r of roads) {
    if (r.fixed && !stops) {
      const start = node(r, local(r, r.len / 2 - 1, 0));
      start.cost = 0;
      queue.push(start);
    }
    const list = nodes.get(r);
    list.sort(
      (a, b) => (a.x - b.x) * Math.cos(r.a) - (a.z - b.z) * Math.sin(r.a),
    );
    for (let j = 1; j < list.length; j++) connect(list[j - 1], list[j]);
  }
  while (queue.length) {
    queue.sort((a, b) => b.cost - a.cost);
    const n = queue.pop();
    for (const m of n.edges) {
      const cost = n.cost + dist(n, m);
      if (cost < m.cost) {
        m.cost = cost;
        m.prev = n;
        queue.push(m);
      }
    }
  }
  return nodes;
}
export function lane(points, offset) {
  return points.map((p, i) => {
    const a = points[i - 1] || p,
      b = points[i + 1] || p;
    const dx =
      (p.x - a.x) / (dist(a, p) || 1) + (b.x - p.x) / (dist(p, b) || 1);
    const dz =
      (p.z - a.z) / (dist(a, p) || 1) + (b.z - p.z) / (dist(p, b) || 1);
    const k =
      (typeof offset === "function" ? offset(p, a, b) : offset) /
      (Math.hypot(dx, dz) || 1);
    return { x: p.x - dz * k, z: p.z + dx * k };
  });
}
// The flyover lands first. Leave a separate merge farther along the
// feeder for each ground slip, ending before the first bend or driveway.
export function rampTip(a, b, z, side) {
  const depth = side === 1 ? Math.max(5.9, Math.min(8.6, b.z - z - 1.25)) : 5.6;
  const t = (z + depth - a.z) / (b.z - a.z);
  return { ...a, x: a.x + (b.x - a.x) * t, z: z + depth };
}

export function ramp(x, z, side, inbound, tip) {
  const sign = inbound ? -1 : 1;
  const dx = tip.x - x;
  // Ease into the street heading before reaching the pavement.
  const end = tip.z - z;
  const slope = (dx - sign * 0.54) / end;
  const high = inbound ? 4.75 : 2.35;
  const shoulder = (depth, offset) =>
    dx - slope * (end - depth) + sign * offset;
  const ground = (fraction, offset) => {
    const depth = 3.2 + fraction * (end - 3.2);
    return [shoulder(depth, offset), depth, 0];
  };
  const controls =
    side === 1
      ? [
          [sign * 13, 1.94, 0],
          [sign * 10, 2.18, 0],
          [sign * 7 + slope * 1.5, 3.2, 0],
          ground(0.18, 4.15),
          ground(0.32, 2.5),
          ground(0.49, 1.08),
          ground(0.64, 0.26),
          ground(0.78, 0.02),
          [dx, end, 0],
        ]
      : [
          [-sign * 13, -1.94, 0],
          // Split at grade. Start climbing only once the entire deck
          // has cleared the outer lane, including the truck roof envelope.
          [-sign * 10, -3.48, 0],
          [-sign * 9, -4.12, high * 0.11],
          [-sign * 6, -5.6, high * 0.59],
          [-sign * 2, -5.8, high],
          [sign * 0.58, -3.3, high],
          [sign * 0.82, -0.35, 2.84],
          [shoulder(1.55, 0.22), 1.55, 2.52],
          [shoulder(2.55, 0.14), 2.55, 2.39],
          [shoulder(4.08, 0.08), 4.08, 0.83],
          [shoulder(4.65, 0.02), 4.65, 0.44],
          [dx, 5.6, 0],
        ];
  const result = [];
  for (let i = 0; i < controls.length - 1; i++) {
    const a = controls[i - 1] || controls[i],
      b = controls[i],
      c = controls[i + 1],
      d = controls[i + 2] || c;
    for (let k = 0; k < 6; k++) {
      const t = k / 6;
      const [u, v, lift] = b.map(
        (f, j) =>
          f +
          0.5 *
            t *
            (c[j] -
              a[j] +
              t *
                (2 * a[j] -
                  5 * f +
                  4 * c[j] -
                  d[j] +
                  t * (3 * f - 3 * c[j] + d[j] - a[j]))),
      );
      result.push({ x: x + u, z: z + v, lift: Math.max(0, lift) });
    }
  }
  result.push({ ...tip, lift: 0 });
  return inbound ? result : result.reverse();
}
export function parallelLane(travel) {
  const path = lane(travel, 0.54);
  // Keep parallel lanes separated right through a bend.
  for (let i = 1; i < path.length - 1; i++) {
    const a = travel[i - 1],
      b = travel[i],
      c = travel[i + 1];
    const dot =
      ((b.x - a.x) * (c.x - b.x) + (b.z - a.z) * (c.z - b.z)) /
      (dist(a, b) * dist(b, c));
    const scale = 1 / Math.sqrt(Math.max(0.2, (1 + dot) / 2));
    path[i] = {
      x: b.x + (path[i].x - b.x) * scale,
      z: b.z + (path[i].z - b.z) * scale,
    };
  }
  return path;
}
export function curved(points, bend = 1.45) {
  const path = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1],
      b = points[i],
      c = points[i + 1];
    const radius = Math.min(bend, dist(a, b) * 0.45, dist(b, c) * 0.45);
    if (radius < 0.03) {
      path.push(b);
      continue;
    }
    const from = mix(b, a, radius / dist(a, b)),
      to = mix(b, c, radius / dist(b, c));
    for (let j = 0; j <= 6; j++) {
      const t = j / 6;
      path.push({ ...mix(mix(from, b, t), mix(b, to, t), t), slow: true });
    }
  }
  path.push(points.at(-1));
  return path;
}
// Input runs from the highway to town, even for the return trip.
function carriageway(line, highway, inbound, drive) {
  const first = line.findIndex((p) => Math.abs(p.z - highway.z) > 0.02);
  if (first < 1) return null;
  const junction = line[first - 1];
  line = line.slice(first - 1);
  // Intermediate curb nodes on the same straight segment are not turns.
  while (line.length > 2 && dist(junction,line[1])+dist(line[1],line[2])
      <= dist(junction,line[2])+0.001) line.splice(1,1);
  // Keep the ramp geometry identical to visitor traffic, including diagonals.
  const edge = {
    x: highway.x + (inbound ? -1 : 1) * (highway.len / 2 - 1),
    z: highway.z + 1.94,
  };
  if (!inbound) line.reverse();
  const travel = parallelLane(line);
  const tip = travel[inbound ? 0 : travel.length - 1],
    next = travel[inbound ? 1 : travel.length - 2];
  if (next.z <= highway.z + 5.8) return null;
  Object.assign(tip, rampTip(tip, next, highway.z, 1));
  const link = ramp(junction.x, highway.z, 1, inbound, tip);
  const local = curved([...travel, ...(drive || [])], 0.86);
  return inbound
    ? [edge, ...link, ...local.slice(1)]
    : [...local.slice(0, -1), ...link, edge];
}

// Interpolate the same sampled deck for vehicles that move waypoint by waypoint.
export function rampPose(next, prev, goal, remaining, roads) {
  next.onRamp = goal.lift != null && prev?.lift != null;
  next.grade = next.onRamp
    ? (goal.lift - prev.lift) / (dist(prev, goal) || 1)
    : 0;
  next.lift = next.onRamp
    ? goal.lift - next.grade * remaining
    : elevation(roads, next, next.angle);
}

export function driveway(objects, lot, index, graph = network(objects)) {
  const { capacity, points, offset: home } = carBays(lot),
    bay = points[index];
  const offset = home ?? ((index - (capacity - 1) / 2) * 4.6) / capacity;
  const obstacles = objects.filter((o) => !o.len && o !== lot);

  const clear = (p) =>
    !obstacles.some((o) => contains(o, p, 0.58)) &&
    (objects.some((o) => o.highway && contains(o, p)) ||
      (bankDistance(p.x, p.z) > 0.6 &&
        (!WOODS.some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r + 0.6) ||
          objects.some((o) => o.type === "road" && contains(o, p)))));
  const highway = objects.find((o) => o.highway);
  let best = null;
  for (const sign of home == null ? [-1, 1] : [1]) {
    const approach = local(lot, offset, home == null ? sign * 2.9 : lot.lotD / 2 + 0.45);
    if (!clear(approach)) continue;
    for (const [r, list] of graph) {
      if (r.controlled || r.bridge || r.ring) continue;
      if (home != null && (r.highway || (lot.roadId && lot.roadId !== r.id))) continue;
      const turn = project(r, approach),
        gap = dist(turn, approach);
      if (gap > 4 || dist(turn, bay) < 2.4) continue;
      for (const n of list) {
        const score = n.cost + dist(n, turn) + gap * 12;
        if (!Number.isFinite(score) || score >= best?.score) continue;
        const line = [],
          junctions = [];
        for (let p = n; p; p = p.prev) {
          if (p.prev && dist(p, p.prev) < 1.65)
            junctions.push({ x: p.x, z: p.z });
          if (!line.length || dist(p, line[0]) > 0.1)
            line.unshift({ x: p.x, z: p.z });
        }
        if (dist(line.at(-1), turn) > 0.15) line.push(turn);
        if (line.length < 2) continue;
        const inbound = lane(line, 0.52),
          outbound = lane(line, -0.52);
        // Keep the last part straight so neighboring bays remain clear.
        const drive = gap > 0.85 ? [approach, bay] : [bay];
        const arrival =
          highway ? carriageway(line, highway, true, drive) :
          curved([...inbound, ...drive]);
        const exit = outbound.reverse();
        const join = exit[0],
          next = exit[1];
        const pull = mix(join, next, -1.15 / dist(join, next));
        const reverse = curved([
          bay,
          ...(gap > 0.85 ? [approach] : []),
          join,
          pull,
        ]);
        const leave = highway ? carriageway(line, highway, false, []) : curved(exit);
        if (!arrival || !leave) continue;
        const departure = [
          ...reverse.map((p) => ({ ...p, reverse: true })),
          ...leave,
        ];
        if (
          ![arrival, departure].every((path) =>
            path.every((p, i) => {
              if (!i) return true;
              if (p.lift != null && path[i - 1].lift != null) return true;
              const prev = path[i - 1],
                steps = Math.ceil(dist(prev, p) / 0.4);
              for (let j = 1; j <= steps; j++) {
                const q = mix(prev, p, j / steps);
                if (!clear(q)) return false;
                if (
                  contains(lot, q) &&
                  Math.abs(
                    (q.x - bay.x) * Math.cos(lot.a) -
                      (q.z - bay.z) * Math.sin(lot.a),
                  ) > 0.08
                )
                  return false;
              }
              return true;
            }),
          )
        )
          continue;
        best = { score, arrival, departure, junctions };
      }
    }
  }
  return best;
}

// Route a removal van from the highway to the closest connected curb.
export function accessRoute(graph, home, outbound = false) {
  const door = facility(home).entrance;
  let best;
  for (const [r, nodes] of graph) {
    if (r.highway || r.controlled || r.bridge || r.ring) continue;
    const curb = project(r, door);
    const walk = dist(curb, door);
    if (walk > 12) continue;
    for (const n of nodes) {
      const score = walk * 100 + n.cost + dist(curb, n);
      if (!Number.isFinite(score) || score >= best?.score) continue;
      const line = [curb];
      for (let p = n; p; p = p.prev)
        if (dist(p, line[0]) > 0.05) line.unshift({ x: p.x, z: p.z });
      if (line.length < 2) continue;
      best = { score, line };
    }
  }
  const highway = best && [...graph.keys()].find((r) => r.highway);
  if (highway) {
    return carriageway(best.line, highway, !outbound, []);
  }
  return best && curved(lane(outbound ? best.line.reverse() : best.line, 0.52));
}

export function atDistance(points, distance) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      len = dist(a, b);
    if (distance <= len || i === points.length - 1)
      return {
        ...mix(a, b, Math.min(1, distance / (len || 1))),
        rise:
          (a.lift || 0) +
          ((b.lift || 0) - (a.lift || 0)) * Math.min(1, distance / (len || 1)),
        slope: Math.atan2((b.lift || 0) - (a.lift || 0), len),
        angle: Math.atan2(b.x - a.x, b.z - a.z),
      };
    distance -= len;
  }
}

// Round interior control points, keeping the two road junctions exact.
export function street(points, smooth = true) {
  const line = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1],
      b = points[i],
      c = points[i + 1];
    if (!smooth) {
      line.push(b);
      continue;
    }
    const r = Math.min(6, dist(a, b) * 0.45, dist(b, c) * 0.45);
    const u = mix(b, a, r / dist(a, b)),
      v = mix(b, c, r / dist(b, c));
    for (let j = 0; j <= 3; j++) {
      const t = j / 3;
      line.push(mix(mix(u, b, t), mix(b, v, t), t));
    }
  }
  if (points.length > 1) line.push(points.at(-1));
  return line
    .slice(1)
    .map((b, i) => {
      const a = line[i];
      return {
        type: "road",
        x: (a.x + b.x) / 2,
        z: (a.z + b.z) / 2,
        a: Math.atan2(a.z - b.z, b.x - a.x),
        len: dist(a, b),
      };
    })
    .filter((r) => r.len > 0.01);
}
export function snap(objects, p, range = 1.7) {
  let nearest = p,
    radius = range;
  for (const r of roadPieces(objects))
    if (r.type === "road") {
      let q = project(r, p);
      if (!r.highway && !r.ring)
        for (const side of [-0.5, 0.5]) {
          const end = local(r, r.len * side, 0);
          if (dist(end, p) < Math.min(1.6, range)) {
            q = end;
            break;
          }
        }
      const d = dist(p, q);
      if (atRamp(r, q) && d < radius) {
        radius = d;
        nearest = q;
      }
    }
  return nearest;
}

// Insert curb stops before splitting streets, so a depot and a home can
// share a street without travelling to town first. Never serialize the graph.
export function serviceMap(objects) {
  const stops = new Map(
    objects
      .filter(
        (o) =>
          o.highway ||
          o.units ||
          [
            "busstop",
            "busstand",
            "recycling",
            "landfill",
            "sewer",
            "bin",
            "graveyard",
            "clinic",
            "security",
            "firehouse",
            "nightmarket", "teahouse",
            "store",
            "factory",
            "company",
            "farm", "granary",
            "bank", "school", "university", "park", "cinema", "theatre", "comedy",
          ].includes(o.type),
      )
      .map((o) => [o, null]),
  );
  const graph = network(objects, stops);
  // Graph nodes lie on a particular street. Read its live load at query
  // time so a cached network can respond to rush hour and storm damage.
  const street = new Map();
  for (const [road,nodes] of graph) for (const n of nodes) street.set(n,road);
  const median = new Set([...graph].find(([road])=>road.highway)?.[1]);
  return (source, target, delay) => {
    const start = stops.get(source),
      end = stops.get(target);
    if (!start || !end) return null;
    const costs = new Map([[start, 0]]),
      prev = new Map(),
      queue = [start];
    while (queue.length) {
      queue.sort((a, b) => costs.get(b) - costs.get(a));
      const n = queue.pop();
      if (n === end) break;
      for (const m of n.edges) {
        if (!source.highway && !target.highway && median.has(m)) continue;
        const r = street.get(n);
        const factor = r === street.get(m) ? Math.min(3,Math.max(1,(r.load||0)/100)) : 1;
        const fast = r && r===street.get(m) && r.surface==="express" && !r.flooded && (r.load||0)<=100;
        const cost = costs.get(n) + dist(n, m)*factor/(fast?1.3:1) + (delay ? delay(n,m) : 0);
        if (cost >= (costs.get(m) ?? Infinity)) continue;
        costs.set(m, cost);
        prev.set(m, n);
        queue.push(m);
      }
    }
    if (!costs.has(end)) return null;
    const line = [];
    for (let n = end; n; n = prev.get(n))
      if (!line.length || dist(n, line[0]) > 0.03)
        line.unshift({ x: n.x, z: n.z });
    const inbound = !!source.highway;
    const highway = inbound ? source : target.highway ? target : null;
    if (highway) {
      if (!inbound) line.reverse();
      return carriageway(line, highway, inbound);
    }
    if (line.length === 1) return [{ ...line[0], angle: 0 }];
    // Through cars use the inner lanes. Buses and service vehicles keep to
    // the curb and merge back before an intersection or narrow segment.
    const wide = objects.filter((o) => o.wide && o.type === "road");
    if (!wide.length) return curved(lane(line, 0.53));
    const samples = [line[0]];
    for (let k = 1; k < line.length; k++) {
      const a = line[k - 1],
        b = line[k],
        n = Math.ceil(dist(a, b) / 2);
      for (let i = 1; i <= n; i++) samples.push(mix(a, b, i / n));
    }
    return curved(
      lane(samples, (p, a, b) => {
        const onAvenue = wide.some(
          (r) =>
            contains(r, p) &&
            Math.abs(
              (b.x - a.x) * Math.sin(r.a) + (b.z - a.z) * Math.cos(r.a),
            ) < 0.01,
        );
        return onAvenue ? 1.61 : 0.53;
      }),
    );
  };
}

// Keep endpoint and junction snaps ahead of angle guides. When starting on
// a sloping street, measure right angles relative to that street.
export function guidedPoint(objects, p, points, range, junctions = []) {
  const prev = points.at(-1);
  const roads = roadPieces(objects);
  let best = Math.min(2, range),
    anchor;
  for (const j of junctions) {
    const d = dist(j, p);
    if (d < best) {
      anchor = { x: j.x, z: j.z };
      best = d;
    }
  }
  for (const r of roads)
    if (!r.highway && !r.ring)
      for (const side of [-0.5, 0.5]) {
        const q = local(r, side * r.len, 0),
          d = dist(p, q);
        if (d < best) {
          anchor = q;
          best = d;
        }
      }
  if (anchor && (!prev || dist(prev, anchor) > 1)) return anchor;
  const target = snap(objects, p, range);
  if (!prev) return target;
  const start = roads.find((r) => dist(project(r, prev), prev) < 0.1);
  const previous = points.at(-2);
  const ref = previous
    ? Math.atan2(prev.z - previous.z, prev.x - previous.x)
    : start
      ? -start.a
      : 0;
  const dx = p.x - prev.x,
    dz = p.z - prev.z;
  const a = Math.atan2(dz, dx),
    guide = ref + (Math.round((a - ref) / (Math.PI / 4)) * Math.PI) / 4;
  const c = Math.cos(guide),
    s = Math.sin(guide),
    len = dx * c + dz * s;
  if (Math.abs(dx * s - dz * c) < Math.min(range * 0.75, len * 0.15)) {
    const q = { x: prev.x + c * len, z: prev.z + s * len };
    if (target !== p && dist(prev, target) > 1) {
      const r = roads.find((r) => dist(project(r, target), target) < 0.01);
      if(r?.controlled) return target;
      if (r && !r.bridge && !r.ring) {
        const nx = Math.sin(r.a),
          nz = Math.cos(r.a),
          den = c * nx + s * nz;
        if (Math.abs(den) > 0.1) {
          const t = ((r.x - prev.x) * nx + (r.z - prev.z) * nz) / den;
          const cross = { x: prev.x + c * t, z: prev.z + s * t };
          if (
            t > 1 &&
            dist(cross, p) < range * 1.4 &&
            dist(project(r, cross), cross) < 0.01
          )
            return cross;
        }
      }
    } else return q;
  }
  return target !== p && dist(prev, target) > 1 ? target : p;
}
export function planStreets(points, mode) {
  if (mode !== "Elbow") return street(points, mode !== "Straight");
  const corners = [];
  for (const q of points) {
    const p = corners.at(-1);
    if (p && Math.min(Math.abs(p.x - q.x), Math.abs(p.z - q.z)) > 1) {
      corners.push(
        Math.abs(q.x - p.x) > Math.abs(q.z - p.z)
          ? { x: q.x, z: p.z }
          : { x: p.x, z: q.z },
      );
    }
    corners.push(q);
  }
  return street(corners, false);
}
