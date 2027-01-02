import { box2 } from "./config.js";
// Project half extents directly onto both footprints' axes, preserving
// the 5 cm seam tolerance without allocating corners for every pair.
export function footprintsOverlap(a, b) {
  const A = box2(a),
    B = box2(b),
    dx = b.x - a.x,
    dz = b.z - a.z;
  if (2 * Math.max(Math.abs(dx), Math.abs(dz)) > A.w + A.d + B.w + B.d)
    return false;
  const c = Math.abs(Math.cos(a.a - b.a)),
    s = Math.abs(Math.sin(a.a - b.a));
  const ca = Math.cos(a.a),
    sa = Math.sin(a.a),
    cb = Math.cos(b.a),
    sb = Math.sin(b.a);
  return (
    Math.abs(dx * ca - dz * sa) * 2 + 0.1 < A.w + c * B.w + s * B.d &&
    Math.abs(dx * sa + dz * ca) * 2 + 0.1 < A.d + s * B.w + c * B.d &&
    Math.abs(dx * cb - dz * sb) * 2 + 0.1 < B.w + c * A.w + s * A.d &&
    Math.abs(dx * sb + dz * cb) * 2 + 0.1 < B.d + s * A.w + c * A.d
  );
}

// Two-metre cells run along the local X axis of each street. A home's
// front (+Z) points back at the pavement on either side of the street.
export const cell = 2;
// A street drawn in short strokes can have several IDs. Project a single
// grid along the run, retaining the real road under each front door.
function streetRuns(objects) {
  const nodes = new Map(), seen = new Set(), runs = [];
  const end = (r, sign) => [r.x + sign*r.len/2*Math.cos(r.a),
    r.z - sign*r.len/2*Math.sin(r.a)].map(v=>Math.round(v*1000)).join("/");
  const roads = objects.filter(r=>r.type==="road" && !r.highway && !r.controlled && r.cond!==0);
  for (const r of roads) for (const side of [-1,1]) {
    const key=end(r,side);
    if (!nodes.has(key)) nodes.set(key,[]);
    nodes.get(key).push({r,side});
  }
  for (const first of roads) {
    if (seen.has(first)) continue;
    seen.add(first);
    const parts=[first], bends={};
    let left=0,right=0;
    for (const sign of [-1,1]) {
      let key=end(first,sign);
      while (true) {
        const next=nodes.get(key).find(({r,side})=>!seen.has(r) &&
          !!r.wide===!!first.wide && Math.cos(first.a-r.a)*sign*side < -0.9999999);
        if (!next) break;
        const {r,side}=next;
        seen.add(r);
        if (sign===1) { parts.push(r); right+=r.len; }
        else { parts.unshift(r); left+=r.len; }
        key=end(r,-side);
      }
      // Signed side of the outgoing street. A T or crossing has no outside edge.
      const exits = nodes.get(key).filter(({r}) => !parts.includes(r));
      if (exits.length === 1) {
        const {r, side} = exits[0];
        const turn = side * Math.sin(r.a - first.a);
        if (Math.abs(turn) > 0.5) bends[sign] = Math.sign(turn);
      }
    }
    const offset=(right-left)/2;
    runs.push({...first,parts,bends,len:first.len+left+right,
      x:first.x+offset*Math.cos(first.a),z:first.z-offset*Math.sin(first.a)});
  }
  return runs;
}
export function frontage(objects, fits) {
  const groups = [];
  // Reserve two buildable rows on both curbs before extending yards.
  // Within each pass arterials win, then longer
  // streets, with insertion order breaking ties on equal roads.
  const roads = streetRuns(objects).sort((a,b) =>
    Number(!!b.wide) - Number(!!a.wide) || b.len - a.len);
  const bins = new Map();
  function reserve(tile) {
    const i = Math.floor(tile.x / 3), j = Math.floor(tile.z / 3);
    for (let u = i-1; u <= i+1; u++)
      for (let v = j-1; v <= j+1; v++)
        if (bins.get(u + ":" + v)?.some(other => footprintsOverlap(tile, other)))
          return false;
    const key = i + ":" + j;
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(tile);
    return true;
  }
  const yards = [];
  for (const road of roads) {
    if (
      road.type !== "road" ||
      road.highway || road.controlled ||
      road.cond === 0 ||
      road.len + 1e-6 < cell
    )
      continue;
    const count = Math.floor((road.len + 1e-6) / cell);
    for (const side of [-1, 1]) {
      const a = road.a + (side > 0 ? Math.PI : 0),
        c = Math.cos(a),
        s = Math.sin(a);
      const parts = side > 0 ? road.parts.slice().reverse() : road.parts;
      let part=0, boundary=parts[0].len;
      // A single extra column wraps the outside of an elbow. The adjoining
      // street-facing column must be present, even when painting manually.
      const firstCol = road.bends[side] === -side ? -1 : 0;
      const lastCol = road.bends[-side] === -side ? count : count-1;
      const curb = new Set();
      const columns = Array.from({length: count}, (_,i)=>i);
      if (firstCol < 0) columns.push(-1);
      if (lastCol === count) columns.push(count);
      for (const col of columns) {
        const corner = col < 0 || col >= count;
        if (corner && !curb.has(col < 0 ? 0 : count-1)) continue;
        if (col < 0) {
          part = 0;
          boundary = parts[0].len;
        }
        const u = (col - (count - 1) / 2) * cell;
        while (u+road.len/2 > boundary && part+1<parts.length)
          boundary += parts[++part].len;
        const id = parts[part].id;
        const column = [];
        groups.push(column);
        function extend(first) {
          for (let row = first; row < first + 2; row++) {
            const v = (road.wide ? 3.9 : 2.8) + row * cell;
            const x = road.x + c * u - s * v,
              z = road.z - s * u - c * v;
            const tile = { type: "flat", x, z, a, lotW: 1.96, lotD: 1.96 };
            if (!fits(tile) || !reserve(tile)) return false;
            if (!row) curb.add(col);
            column.push({
              x,
              z,
              a,
              col,
              ...(corner ? {corner: true} : {}),
              row,
              road: id,
              strip: road.id + ":" + side,
            });
          }
          return true;
        }
        if (extend(0)) yards.push(extend);
      }
    }
  }
  for (const extend of yards) extend(2);
  return groups.flat();
}
export function nearestCell(cells, p) {
  let best = 2.3,
    found;
  for (const q of cells) {
    const d = Math.hypot(p.x - q.x, p.z - q.z);
    if (d < best) {
      best = d;
      found = q;
    }
  }
  return found;
}
// Anchor the rectangle in street coordinates, even for gestures that begin
// in a gutter or finish off-grid. Complete each selected column to its curb.
export function marquee(cells, from, to = from) {
  if (!from || !cells.length) return [];
  const first =
    nearestCell(cells, from) ??
    nearestCell(cells, to) ??
    cells.reduce((best, q) => (distance(q) < distance(best) ? q : best));
  function distance(q) {
    return (q.x - from.x) ** 2 + (q.z - from.z) ** 2;
  }
  const project = axes({ ...from, a: first.a });
  const [u, v] = project(to);
  const depth = new Map();
  const key = (q) => q.strip + ":" + q.col;
  for (const q of cells) {
    const [x, y] = project(q);
    if (
      x < Math.min(0, u) - cell / 2 ||
      x >= Math.max(0, u) + cell / 2 ||
      y < Math.min(0, v) - cell / 2 ||
      y >= Math.max(0, v) + cell / 2
    )
      continue;
    depth.set(key(q), Math.max(depth.get(key(q)) ?? 0, q.row));
  }
  return cells.filter((q) => q.row <= depth.get(key(q)));
}
export function selection(cells, first, last, mode) {
  if (!first) return [];
  const strip = cells.filter((q) => q.strip === first.strip);
  if (mode === "Fill") {
    let lo = first.col,
      hi = lo;
    const cols = new Set(strip.map((q) => q.col));
    while (cols.has(lo - 1)) lo--;
    while (cols.has(hi + 1)) hi++;
    return strip.filter((q) => q.col >= lo && q.col <= hi);
  }
  if (!last) return [first];
  // Project the marquee onto the starting street, including the opposite
  // frontage of a block when two four-row strips meet.
  const project = axes(first);
  const [u, v] = project(last);
  return cells.filter((q) => {
    if (Math.abs(Math.sin(q.a - first.a)) > 0.001) return false;
    const [x, y] = project(q);
    if (
      q.strip !== first.strip &&
      (Math.cos(q.a - first.a) > -0.99999 ||
        Math.abs(y + (first.row + q.row - 7) * cell) > 0.45 ||
        Math.abs(x / cell - Math.round(x / cell)) > 0.025)
    )
      return false;
    return (
      x >= Math.min(0, u) - 0.01 &&
      x <= Math.max(0, u) + 0.01 &&
      y >= Math.min(0, v) - 0.01 &&
      y <= Math.max(0, v) + 0.01
    );
  });
}
function axes(origin) {
  const c = Math.cos(origin.a),
    s = Math.sin(origin.a);
  return (q) => [
    (q.x - origin.x) * c - (q.z - origin.z) * s,
    -(q.x - origin.x) * s - (q.z - origin.z) * c,
  ];
}
export function lots(cells, apartment = false, fits = () => true, kind = "", rows = false) {
  const plots = [], strips = new Map();
  const min = apartment ? 3 : kind === "house" ? 2 : 1;
  // Homes own the garden right up to the 10 cm grading strip on each
  // boundary. Leave other zones and previously saved plot sizes unchanged.
  const dimension = count => kind === "house" ? count*cell-0.2 :
    useFrontage && count === 1 ? 1.8 : count*cell-1;
  const useFrontage = kind === "company" || kind === "factory";
  // A column ends at its first gap. Never borrow another road's backyard.
  for (const q of cells) {
    if (!strips.has(q.strip)) strips.set(q.strip, new Map());
    const cols = strips.get(q.strip);
    if (!cols.has(q.col)) cols.set(q.col, []);
    cols.get(q.col)[q.row] = q;
  }
  for (const cols of strips.values()) {
    const depth = x => {
      let d = 0;
      while (d < 4 && cols.get(x)?.[d]) d++;
      return d;
    };
    const starts = [...cols.keys()].sort((a,b) => a-b);
    // Count curb cells twice to prefer usable frontage. Score homes from the far end. A greedy first parcel
    // can leave a single unusable column where the garden depth changes.
    const remaining = new Map();
    if (kind === "house") {
      for (let i = starts.length-1; i >= 0; i--) {
        const x = starts[i];
        let area = 0, h = depth(x);
        for (let w = 2; w <= 4; w++) {
          h = Math.min(h, depth(x+w-1));
          if (h < min) break;
          area = Math.max(area, w*(h+1) + (remaining.get(x+w) || 0));
        }
        remaining.set(x, area);
      }
    }
    for (const start of starts) {
      const d = depth(start);
      if (d < min) continue;
      let run = 1;
      while (depth(start + run) === d) run++;
      // Balance a long frontage, avoiding a 4+1 split or a thin remainder.
      const width = kind === "house" ? (rows ? 2 : 3) : 4;
      const target = apartment && run === 5 ? 4 : Math.ceil(run / Math.ceil(run / width));
      const anchor = cols.get(start)[0];
      let best;
      for (let w = 1, limit = d; w <= 4; w++) {
        limit = Math.min(limit, depth(start + w - 1));
        if (limit < min) break;
        if (w < min) continue;
        const middle = cols.get(start+Math.floor((w-1)/2))[0];
        if (middle.corner && cols.get(start+w-1)[0].corner) continue;
        for (let h = limit; h >= min; h--) {
          const end = cols.get(start + w - 1)[h - 1];
          const plot = [(anchor.x + end.x)/2, (anchor.z + end.z)/2,
            anchor.a, dimension(w), dimension(h),
            (middle.corner ? cols.get(start+1)[0] : middle).road];
          // A one-column step should not split off a whole rowhouse when
          // a wider rectangle uses at least as much of the available land.
          const coverage = kind === "house" ? w*(h+1) + (remaining.get(start+w) || 0) : 0;
          const score = 100*coverage + (h === d && w <= target && (w > 1 || run > 1) ? 20 : 0)
            + w*h + (w > 1 ? 0.5 : 0);
          if ((!best || score > best.score) && fits(plot, plots))
            best = { plot, w, score };
        }
      }
      if (!best) continue;
      plots.push(best.plot);
      for (let i = 0; i < best.w; i++) cols.delete(start+i);
    }
  }
  return plots;
}

// A tap previews one complete parcel around the selected cell. Keep explicit
// drags and Paint exact, subject to the zone minimum.
export function suggestedParcel(cells, at, width = 4, minimum = 1) {
  if (!at) return [];
  const strip = cells.filter(q => q.strip === at.strip &&
    Math.abs(q.col - at.col) < width);
  let best = [], score = -Infinity;
  for (let w = width; w >= minimum; w--) {
    for (let lo = at.col-w+1; lo <= at.col; lo++) {
      const columns = strip.filter(q => q.col >= lo && q.col < lo+w);
      const d = Math.min(...Array.from({length:w}, (_,i) =>
        columns.filter(q => q.col === lo+i).length));
      if (d < minimum || d <= at.row || columns.every(q=>q.corner)) continue;
      const value = w*d*10 - Math.abs(lo+(w-1)/2-at.col);
      if (value > score) {
        best = columns.filter(q => q.row < d);
        score = value;
      }
    }
  }
  return best;
}

// A planting option for selected tiles left over after homes are packed.
// Check rotated footprints too, since a marquee may span multiple streets.
export function plantingGaps(cells, plots, fits) {
  const lots = plots.map(([x,z,a,lotW,lotD]) => ({type:"flat",x,z,a,lotW,lotD}));
  const trees = [];
  for (const {x,z,a} of cells) {
    const tree = {type:"tree", x,z,a};
    if (lots.some(lot => footprintsOverlap(tree, lot)) ||
        trees.some(other => footprintsOverlap(tree, other)) || !fits(tree)) continue;
    trees.push(tree);
  }
  return trees;
}

// A street-facing home can straddle the grid lines of an older street.
// Search along the actual curb, keeping the tapped ground inside the lot.
export function infill(objects, tap, fits, ramps=[], compact=false, pair=false) {
  const maxWidth=pair?11.8:compact?3.8:5.8;
  if (!tap) return [];
  let best, score=-Infinity;
  for (const road of streetRuns(objects)) {
    const dx=tap.x-road.x, dz=tap.z-road.z;
    const c=Math.cos(road.a), s=Math.sin(road.a);
    const along=dx*c-dz*s, across=dx*s+dz*c;
    const side=Math.sign(across), curb=box2(road).d/2+0.18;
    const depth=Math.abs(across)-curb;
    if (depth<0 || depth>(compact?3.8:7.8) || Math.abs(along)>road.len/2) continue;
    const a=road.a+(side>0?Math.PI:0);
    function candidate(u,w,d) {
      const v=side*(curb+d/2);
      const b={type:"flat", x:road.x+c*u+s*v,z:road.z-s*u+c*v,a,lotW:w,lotD:d};
      if (Math.abs(u)+w/2>road.len/2+0.001 || !fits({...b,lotW:w+0.1,lotD:d+0.1})) return;
      if (ramps.some(path=>path.some(p=>footprintsOverlap(b,
          {x:p.x,z:p.z,a:0,lotW:1.6,lotD:1.6})))) return;
      return b;
    }
    for (let k=0;k<=30;k++) {
      const shift=(k%2?1:-1)*Math.ceil(k/2)*0.1;
      const u=along+shift;
      let w=pair?6.2:3, d=Math.max(3,Math.ceil(depth*10)/10);
      let lot=candidate(u,w,d);
      if (!lot) continue;
      for (const step of compact?[0.8,0.4,0.2,0.1]:[2,1,0.5,0.2,0.1]) {
        for (const axis of ["width","depth"]) {
          while (true) {
            const x=axis==="width"?+(w+step).toFixed(1):w;
            const y=axis==="depth"?+(d+step).toFixed(1):d;
            if (x>maxWidth || y>(compact?3.8:7.8)) break;
            const next=candidate(u,x,y);
            if (!next) break;
            lot=next; w=x; d=y;
          }
        }
      }
      const value=w*d-Math.abs(shift)*2-depth*0.1;
      if (value>score) {
        const segmentAt=offset=>{
          let t=u+offset+road.len/2;
          return (road.parts.find(r=>(t-=r.len)<=0) || road.parts.at(-1)).id;
        };
        // Divide a single verified clear envelope, retaining a 20 cm gap
        // and the correct road segment under each front door.
        const width=pair?+((w-.2)/2).toFixed(2):w;
        best=(pair?[-1,1]:[0]).map(sign=>{
          const offset=sign*(width+.2)/2;
          return [lot.x+c*offset,lot.z-s*offset,a,width,d,segmentAt(offset)];
        });
        score=value;
      }
      if (w===maxWidth && d===(compact?3.8:7.8)) break;
    }
  }
  return best || [];
}
