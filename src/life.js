import {outdoorKind} from "./tourism.js";
import {activities,site,joinActivity} from "./neighborhoodEvents.js";
import {eligible} from "./qualifications.js";
import { appointment, sessionType, completeSession, sessionState } from "./sessions.js";
import { seeking } from "./dailyLife.js";
import { tileAt } from "./land.js";
import { homeDrive } from "./driveways.js";
import { errandPlanner } from "./errands.js";
import { foodShop, shops, shoppingNeed, specialty, shopOpen } from "./shops.js";
import { arrangeDate, serveDate } from "./evening.js";
import { nearby } from "./nearby.js";
import { purchase } from "./commerce.js";
import { countUnit, totals } from "./census.js";
import { walkingCost, waitForCrossing } from "./footways.js";
import { junctionGraph } from "./junctions.js";
const walkCache = new WeakMap();
function walkNetwork(objects, lanes) {
  const key = lanes
    .map((o) =>
      [o.type, o.x, o.z, o.a, o.len, o.wide, o.controlled, o.signal, o.toll?.offset].join(
        ",",
      ),
    )
    .join(";");
  const cached = walkCache.get(objects);
  if (cached?.key === key) return cached.cost;
  const cost = walkingCost(
    lanes,
    junctionGraph(objects).lights.flatMap((j) => j.stripes),
  );
  walkCache.set(objects, { key, cost });
  return cost;
}
import { wet,seasonIndex,calendar,preparing } from "./climate.js";
import { bankDistance } from "./river.js";
import { admit, venues, showing, chair, seatsAt } from "./shows.js";
import { festivalPlan } from "./festivals.js";
import { enroll, attend, planMeetup, meetFriends } from "./stories.js";
import { accounts } from "./banking.js";
import { distribute, utilities } from "./utilities.js";
import { requested, fulfill } from "./progress.js";
import { meetingPlaces, rendezvous, conversation } from "./community.js";
import { ITEMS, box2, WOODS } from "./config.js";
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function local(o, x, z) {
  const c = Math.cos(o.a),
    s = Math.sin(o.a);
  return { x: o.x + x * c + z * s, z: o.z - x * s + z * c };
}
export function contains(o, p, pad = 0) {
  if (["gate", "bridge", "circle"].includes(o.type)) return false;
  const { w, d } = box2(o),
    x = p.x - o.x,
    z = p.z - o.z,
    c = Math.cos(o.a),
    s = Math.sin(o.a);
  return (
    Math.abs(x * c - z * s) < w / 2 + pad &&
    Math.abs(x * s + z * c) < d / 2 + pad
  );
}
export function facility(o) {
  const level = o.level || 1;
  const capacity = venues[o.type]
    ? seatsAt(o)
    : {
        store: level,
        hall: 6 + level * 2,
        gardens: 12,
        park: 4 + level * 2,
        parking: 3 + level,
        bench: level + 1,
        flat: (o.units?.length || o.floors) * 2,
      }[o.type] || 0;
  const entrance = local(
    o,
    o.type === "flat"
      ? ((o.terrace ? -1.47 : -0.8) * box2(o).w) / 5
      : o.type === "store"
        ? (1.4 * box2(o).w) / 5
        : 0,
    box2(o).d / 2 + 0.45,
  );
  const points = Array.from({ length: capacity }, (_, i) =>
    venues[o.type]
      ? local(o, ...chair(o, i))
      : o.type==="gardens" ? local(o,(i%2?1:-1)*.43,5+i*.52) : local(
          o,
          o.type === "parking"
            ? ((i - (capacity - 1) / 2) * 4.6) / capacity
            : o.type === "park"
              ? (i % 2 ? 1 : -1) * (i < 2 ? 1.2 : 0.55)
              : (i - (capacity - 1) / 2) * 0.42,
          o.type === "park"
            ? (i % 2 ? -1 : 1) * (1 + Math.floor(i / 2) * 0.5)
            : o.type === "store"
              ? box2(o).d / 2 + 0.18
              : 0,
        ),
  );
  return {
    capacity,
    entrance,
    points,
    condition: o.units
      ? Math.min(...o.units.map((u) => u.cond))
      : (o.cond ?? 100),
  };
}
export const blocked = (objects) =>
  objects.some(
    (o) =>
      facility(o).capacity &&
      objects.some(
        (b) => b !== o && !b.len && contains(b, facility(o).entrance, 0.12),
      ),
  );
export const homes = (s) =>
  s.objects.flatMap((o) => (o.units || []).map((u, i) => ({ o, u, i })));
export function people(s) {
  const residents = [];
  for (const o of s.objects)
    if (o.units)
      for (const u of o.units) if (u.family) residents.push(...u.family);
  return residents;
}
export function carBays(o) {
  const offset = homeDrive(o);
  return offset == null ? facility(o) :
    { capacity: 1, points: [local(o, offset, o.lotD / 2 - 1)], offset };
}
export function settle(s) {
  const lots = [];
  for (const o of s.objects) {
    o.level ??= 1;
    o.cond ??= 100;
    if (o.type === "parking") lots.push(o);
    if (o.type === "parking" || homeDrive(o) != null) o.cars = [];
    else if (o.type === "flat") delete o.cars;
  }
  for (const { o, u } of homes(s)) {
    if (!u.occupied) {
      delete u.family;
      delete u.parking;
      continue;
    }
    if (!u.family) {
      const id = ++s.serial,
        surname = ["Rao", "Das", "Ali", "Roy", "Sen", "Iyer"][id % 6];
      u.family = Array.from(
        { length: u.newFamilySize || 1 + (id % 2) },
        (_, i) => ({
          id: i < 2 ? id * 2 + i : ++s.serial * 2,
          name:
            [
              "Anu",
              "Dev",
              "Nila",
              "Asha",
              "Ravi",
              "Maya",
              "Arun",
              "Tara",
              "Kiran",
            ][(id * 2 + i) % 9] +
            " " +
            surname,
          trait: ["Social", "Quiet", "Active"][(id + i) % 3],
          ...facility(o).entrance,
          relations: {},
          mood: 0,
          activity: "Home",
        }),
      );
    }
    delete u.newFamilySize;
    for (const [index, p] of u.family.entries()) {
      p.age ??=
        index && p.id % 4 === 3 ? 10 + (p.id % 6) : 23 + ((p.id * 7) % 41);
      p.health ??= 100;
    }
    u.family[0].budgetFactor ??= 0.8 + Math.random() * 0.4;
    delete u.listAfter;
    const lot = o.cars && !o.cars.length && o.cond > 0 ? o : lots
      .filter(
        (b) =>
          b.type === "parking" &&
          b.cond > 0 &&
          distance(b, o) < 12 &&
          b.cars.length < facility(b).capacity,
      )
      .sort((a, b) => distance(a, o) - distance(b, o))[0];
    u.parking = lot?.id;
    lot?.cars.push(u.family[0].id);
  }
  distribute(s);
  if (s.economy) totals(s);
  enroll(s);
  accounts(s);
}
// A long walking route tests thousands of candidate positions. Restrict
// exact rotated footprint checks to the buildings near each position.
export function footprintTest(barriers, pad) {
  const candidates = nearby(barriers, (o) => {
    const { w, d } = box2(o),
      c = Math.abs(Math.cos(o.a)),
      s = Math.abs(Math.sin(o.a)),
      rx = c * (w / 2 + pad) + s * (d / 2 + pad),
      rz = s * (w / 2 + pad) + c * (d / 2 + pad);
    return { x: o.x, z: o.z, rx, rz };
  });
  return (p) => candidates(p).some((o) => contains(o, p, pad));
}
// A* with integer half-metre coordinates and a binary min heap.
function routeMap(objects, pad) {
  const lanes = objects.filter(
    (o) =>
      o.cond !== 0 && (o.type === "road" || (pad < 0.5 && o.type === "path")),
  );
  const walkCost = pad < 0.5 ? walkNetwork(objects, lanes) : null;
  const blockedAt = footprintTest(
    objects.filter((o) => !o.len || (pad<.5 && o.controlled)).flatMap(o=>{
      if(!o.controlled) return [o];
      return [-1,1].map(sign=>({...o,...local(o,sign*(o.len/2-6),0),len:12}));
    }),
    pad,
  );
  const nearLot = footprintTest(
    objects.filter((o) => o.zoned || o.investor),
    0.85,
  );
  const nearLane = footprintTest(lanes, 0.35);
  const onLane = footprintTest(lanes, 0);

  const ok = (p) =>
    Math.abs(p.x) < 199 &&
    p.z >= -80 &&
    p.z < 343 &&
    (bankDistance(p.x, p.z) >= 0 || onLane(p)) &&
    (!WOODS.some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r) ||
      nearLane(p) ||
      nearLot(p)) &&
    !blockedAt(p);
  return { lanes, ok, walkCost };
}
export function route(
  objects,
  start,
  end,
  pad = 0.12,
  budget = Infinity,
  map = routeMap(objects, pad),
) {
  const { lanes, ok, walkCost } = map;
  if (!ok(end)) return null;

  const heap = [],
    best = new Map();
  function push(p) {
    let i = heap.length;
    while (i) {
      const parent = (i - 1) >> 1;
      if (heap[parent].f <= p.f) break;
      heap[i] = heap[parent];
      i = parent;
    }
    heap[i] = p;
  }
  function pop() {
    const top = heap[0],
      last = heap.pop();
    if (heap.length) {
      let i = 0;
      while (2 * i + 1 < heap.length) {
        let j = 2 * i + 1;
        if (heap[j + 1]?.f < heap[j].f) j++;
        if (heap[j].f >= last.f) break;
        heap[i] = heap[j];
        i = j;
      }
      heap[i] = last;
    }
    return top;
  }
  push({ x: start.x, z: start.z, g: 0, f: 0, key: 0 });
  best.set(0, 0);
  const offsets = [
    [0.5, 0],
    [-0.5, 0],
    [0, 0.5],
    [0, -0.5],
  ];
  while (heap.length && budget-- > 0) {
    const p = pop();
    if (best.get(p.key) !== p.g) continue;
    if (distance(p, end) < 0.55) {
      const path = [end];
      for (let q = p; q.prev; q = q.prev) path.push({ x: q.x, z: q.z });
      return path;
    }
    for (const [dx, dz] of offsets) {
      const key = p.key + dx * 2048 + dz * 2;
      if (best.get(key) <= p.g + 0.45) continue;
      const next = { x: p.x + dx, z: p.z + dz };
      const g =
        p.g +
        (walkCost
          ? walkCost(next)
          : lanes.some((o) => contains(o, next) && !contains(o, next, -0.58))
            ? 0.5
            : 1.8);
      if (best.get(key) <= g) continue;
      const q = { x: p.x + dx, z: p.z + dz, key, g, prev: p };
      if (!ok(q)) continue;
      best.set(key, g);
      q.f =
        g +
        (walkCost ? 0.9 : 1) * (Math.abs(end.x - q.x) + Math.abs(end.z - q.z));
      push(q);
    }
  }
  return null;
}
export const event = (s) =>
  wet(s.weather)
    ? ""
    : s.festival?.status !== "live" && (s.day % 7 === 0 || s.day % 3 === 0)
      ? "Party"
      : "";
// Stable preferences and changing daily choices survive save/load and UI refreshes.
function variety(...keys) {
  let n = 2166136261;
  for (const ch of keys.join(":"))
    n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}
const hobbies = {
  Gardener: ["tree", "fence"],
  Reader: ["bench", "lamp"],
  Runner: ["road", "path"],
  Host: ["flat", "store"],
  Explorer: ["park", "parking"],
};
const district = o => tileAt(o.x,o.z)?.name;
function choices(s, p, home, u, open, crowd, booking, nightRole) {
  const hour = Math.floor(s.clock),
    stamp = s.day * 24 + hour;
  p.interest ??= Object.keys(hobbies)[Math.floor(variety(home.id, p.id) * 5)];
  p.history ??= [];
  p.home = home.id;
  const rest = {
    b: home,
    action: wet(s.weather) ? "Sheltering" : "Home",
    score: 0,
    why: "Time at home",
  };
  if (p.age < 6 || p.warnedNight === s.day || p.plan === "Ice cream date")
    return [rest];
  if (booking) return [{b:booking,action:sessionType(booking),
    why:booking.type==="clinic"?"Booked an evening health check":"Extra study after class"},rest];
  if (s.festival?.status === "live") {
    const plan = festivalPlan(s, p, home, open, variety(s.day, p.id, "permit"));
    if (plan) return [plan, rest];
  }
  if (hour >= 8 && hour < 15) {
    const care = p.health<80 && open.filter(b=>b.type==="clinic").sort((a,b)=>
      distance(home,a)-distance(home,b)+3*((crowd.get(a.id)||0)-(crowd.get(b.id)||0)))[0];
    if (p.health < 80 && care)
      return [
        { b: care, action: "Health check", why: "Visiting the clinic" },
        rest,
      ];
    const school = open.find((b) => b.id === p.campus);
    if (school && s.day % 7 < 6)
      return [{ b: school, action: "In class", why: "School day" }, rest];
  }
  if (hour >= 15 && p.plan==="In class" && !p.memorial && distance(home,p)>24) return [rest];
  const workplace = p.job && open.find((o) => o.id === p.job);
  if (workplace && !(workplace.type==="farm" && seasonIndex(s.day)===3) && hour >= 8 && hour < (workplace.type === "store" ? 13 : 16)) {
    const offset = ((p.id % 5) - 2) * 0.55;
    return [
      {
        b: workplace,
        action: "Working",
        why: "On shift at " + ITEMS[workplace.type].name,
        point: local(workplace, offset, box2(workplace).d / 2 + 0.5),
      },
      rest,
    ];
  }
  if (hour>=21 && s.community) {
    if (p.age<18 || wet(s.weather)) return [rest];
    const plans=[];
    if (nightRole) {
      const streets=open.filter(b=>b.type==="road" && !b.highway && !b.controlled && !b.ring &&
        b.len>=4 && distance(b,home)<40);
      streets.sort((a,b)=>distance(home,a)-distance(home,b));
      for (const b of streets.slice(0,3)) {
        const c=Math.cos(b.a), sn=Math.sin(b.a);
        const along=(home.x-b.x)*c-(home.z-b.z)*sn;
        const side=(home.x-b.x)*sn+(home.z-b.z)*c>0?1:-1;
        const v=side*(box2(b).d/2-0.28);
        const edge=b.len/2-0.5, span=Math.min(edge,4);
        const center=Math.max(span-edge,Math.min(edge-span,along));
        const dir=(p.id+s.day+hour)%2 ? span : -span;
        plans.push({b,action:nightRole,point:local(b,center-dir,v),finish:local(b,center+dir,v),
          why:nightRole==="Night stroll" ? "Taking some air before bed" :
            "Checking the pavement and patching small cracks"});
      }
    }
    if (variety(s.day,p.id,hour,"tickets")<(hour===23 ? 0.18 : 0.54)) {
      const live=open.filter(b=>venues[b.type] && showing(s,b) &&
        (crowd.get(b.id)||0)<seatsAt(b));
      live.sort((a,b)=>variety(a.id,p.id,stamp)-variety(b.id,p.id,stamp));
      for(const b of live) {
        const show=showing(s,b);
        const meal=b.type==="nightmarket" || b.type==="teahouse";
        plans.push({b,action:(meal?"Enjoying ":"Watching ")+show.title,
          why:(meal?"Late supper at ":"Late show at ")+ITEMS[b.type].name});
      }
    }
    return [...plans,rest];
  }
  const wake = 6 + Math.floor(variety(p.id, s.day, "wake") * 3);
  const season=seasonIndex(s.day);
  if(season===3 && hour<7) return [rest];
  if(season===3 && hour>=15 && hour<17 && (p.age<18 || (p.id+s.day)%3===0)){
    const side=p.id%2?1:-1;
    return [{b:home,action:p.age<18?"Throwing snowballs":"Playing in snow",
      point:local(home,side*Math.min(1,box2(home).w*.32),box2(home).d/2+.23),
      why:"Playing outside before sunset"},rest];
  }
  if(season===1 && hour>=13 && hour<16) return [{...rest,why:"Keeping cool during the afternoon heat"}];
  if(season===5 && (hour<9 || hour>=18)) return [{...rest,why:"Staying warm through the frost"}];
  const stock=hour>=9 && hour<13 && p.age>=16 && p.shopped!==s.day && preparing(s,home) &&
    open.find(o=>foodShop(o) && shopOpen(s,o));
  if(p.plan==="Shopping" && p.shopped===s.day && p.lastBinDay!==s.day &&
      !wet(s.weather) && distance(home,p)<18){
    const bin=open.filter(b=>b.type==="bin" && (b.waste||0)<binLimit(b) &&
      distance(b,p)<9 && !crowd.get(b.id))
      .sort((a,b)=>distance(a,p)-distance(b,p))[0];
    if(bin) return [{b:bin,action:"Using street bin",why:"Throwing away the shopping wrapper"},rest];
  }
  if (
    (wet(s.weather) && !stock) ||
    hour < wake ||
    hour >= 22 ||
    (hour === 13 && (p.shopped === s.day || p.plan === "Shopping"))
  )
    return [rest];
  if (p.shopped === s.day && ["Shopping","Using street bin"].includes(p.plan)) return [rest];
  // Rotate afternoon visitors across the active households. A new park in
  // another district is worth a trip even after the city passes 60 objects.
  if (p.outing && p.dest===p.outing) return [rest];
  const shopping = hour >= 9 && hour < 13 && p.shopped !== s.day;
  const need = stock ? specialty(stock) : shopping && shoppingNeed(p,s.day,open.filter(o => shopOpen(s,o)));
  const festival = hour >= 15 && hour < 20 && event(s);
  const plans = [];
  const e=s.streetEvent;
  if(e && activities[e.kind] && stamp<e.end && p.lastActivity!==e.start &&
     (e.kind!=="produce" || e.visitors<e.baskets) && p.age>=12){
    const b=open.find(o=>o.id===e.road);
    if(b){
      const spot=site(b,e),load=crowd.get(b.id)||0;
      const point=local(spot,(load%2?1:-1)*(1.25+.4*Math.floor(load/2)),b.wide?2.45:1.43);
      if(load<5 && distance(p,point)<24)
        plans.push({b,point,action:activities[e.kind],score:54,
          why:e.kind==="cleanup"?"Helping neighbours collect litter":"Picking up a basket from the local farm"});
    }
  }
  if (seeking(p) && hour===13+p.id%2 && p.searchDay!==s.day && p.meetup?.day!==s.day) {
    const openings=open.filter(b=>b.type==="company" && eligible(b,p) && b.connected!==false &&
      !b.abandoned && (b.staff||0)+(b.localStaff||0)<(b.jobs||24) &&
      distance(home,b)<40).sort((a,b)=>distance(home,a)-distance(home,b));
    if (openings.length) plans.push({b:openings[0],action:"Applying for work",
      why:"Dropping off an application at a nearby office",score:45});
    plans.push({b:home,action:"Checking vacancies",why:"Looking for a job on the town listings",score:35});
  }
  if (!festival && s.festival?.status!=="live" && hour>=16 && hour<19 &&
      p.age>=16 && p.health>=80 && p.outingDay!==s.day && p.meetup?.day!==s.day &&
      (p.id+s.day)%3===hour-16) {
    const parks=open.filter(b=>b.type==="park" && district(b)!==district(home) &&
      distance(b,home)>=32 && (crowd.get(b.id)||0)<facility(b).capacity);
    parks.sort((a,b)=>Number(p.history.some(h=>h.id===a.id))-Number(p.history.some(h=>h.id===b.id)) ||
      (crowd.get(a.id)||0)-(crowd.get(b.id)||0) || distance(a,home)-distance(b,home));
    for (const b of parks.slice(0,3)) plans.push({b,action:"Park outing",outing:true,
      why:"Visiting the park in "+district(b),score:48-(crowd.get(b.id)||0)*3});
  }
  for (const b of open) {
    // Keep neighbourhood scenery local, even in a large city.
    const shared = venues[b.type] || ["hall","park","gardens","bank","security","graveyard","store","parking"].includes(b.type);
    if (
      b.highway ||
      (b !== home &&
        open.length > 60 &&
        !shared && distance(b, home) > 22 &&
        b.type !== "road")
    )
      continue;
    const t = outdoorKind(b.type),
      own = b === home;
    const seen = p.history.find((h) => h.id === b.id);
    const seed = variety(p.id, b.id, stamp);
    const near = (type) =>
      open.some((v) => v.type === type && distance(v, b) < 4);
    const load = (crowd.get(b.id) || 0) - (p.dest === b.id ? 1 : 0);
    const likes = hobbies[p.interest].includes(t);
    let score =
      seed * 7 +
      (!b.visits && !b.fixed ? 3 : 0) +
      (likes ? 5 : 0) +
      (b.level - 1) * 0.6;
    let why = likes
      ? p.interest + "’s favourite"
      : !seen
        ? "Exploring a new place"
        : "A change of scenery";
    let action, point, finish;
    if (venues[t]) {
      const show = showing(s, b);
      if (!show || show.audience.length >= seatsAt(b) || seed < 0.28) continue;
      action =
        ["nightmarket","teahouse"].includes(t) ? "Eating " + show.title : "Watching " + show.title;
      why =
        ["nightmarket","teahouse"].includes(t)
          ? "Dinner at the "+ITEMS[t].name
          : "Show at the " + ITEMS[t].name.toLowerCase();
      score += 32;
    } else if (t === "store") {
      if (
        !need || !shopOpen(s,b) || specialty(b) !== need ||
        (hour < 9 + Math.floor(variety(p.id, s.day, "shop") * 3) && s.day !== 1)
      )
        continue;
      action = "Shopping";
      why = stock ? "Stocking up for "+calendar(calendar(s.day).end).name : shops.find(shop => shop.special === b.special)?.errand || "Picking up groceries";
    } else if (t === "flat") {
      if (own) {
        action =
          hour < 10
            ? "Sweeping the steps"
            : hour >= 18
              ? "Taking tea on the porch"
              : "Watering porch plants";
        if(season===0 && hour>=14 && hour<17){
          action="Watering porch plants";
          why="Helping the spring garden bloom";
          score+=5;
        }
        if(season===2 && hour>=15 && hour<18){
          action="Sweeping the steps";
          why="Clearing fallen autumn leaves";
          score+=7;
        }
        score += hour < 9 || hour >= 19 ? 4 : -2;
        point = local(b, -0.8 + (p.id % 2 ? 0.5 : -0.5), 2.85);
      } else {
        const hosts = b.units
          .flatMap((unit) => unit.family || [])
          .filter((q) => q.dest === b.id && !q.path?.length);
        if (!hosts.length || hour < 13 || hour > 20) continue;
        const spouse = hosts.find((q) => q.id === p.spouse);
        const friend =
          spouse ||
          hosts.sort(
            (a, c) => (p.relations[c.id] || 0) - (p.relations[a.id] || 0),
          )[0];
        action = "Visiting " + friend.name;
        // Favour nearby hosts when the trip can start or end on a footpath.
        if (
          distance(home, b) < 18 &&
          open.some(
            (o) =>
              o.type === "path" &&
              (contains(o, facility(b).entrance, 6) ||
                contains(o, facility(home).entrance, 6)),
          )
        )
          score += 5;
        why =
          p.relations[friend.id] > 0
            ? "Catching up with a friend"
            : "Meeting a neighbour";
        if (spouse) {
          why = "Spending time with my spouse";
          score += 10;
        }
        score +=
          (p.snack === s.day ? 7 : 0) +
          (p.trait === "Social" ? 6 : 1) +
          Math.min(5, (p.relations[friend.id] || 0) / 4);
        point = local(b, 1, 2.95);
      }
    } else if (t === "parking") {
      if (
        u.parking !== b.id ||
        u.family[0] !== p ||
        s.vehicles?.[p.id]?.status !== "Parked"
      )
        continue;
      const slot = facility(b).points[b.cars.indexOf(p.id)];
      if (!slot) continue;
      const side = variety(p.id, b.id) > 0.5 ? 1 : -1;
      point = {
        x: slot.x + Math.sin(b.a) * 2.1 * side,
        z: slot.z + Math.cos(b.a) * 2.1 * side,
      };
      action = "Polishing the car";
      why = "Looking after the family car";
    } else if (t === "park") {
      action =
        festival ||
        (p.trait === "Active"
          ? "Stretching by the fountain"
          : "Watching the fountain");
      if (festival) {
        score += 70;
        why = "Joining the neighbourhood " + festival.toLowerCase();
      } else if (hour >= 15 && hour < 19)
        score += s.day === 1 && hour === 15 ? 24 : 5;
      if (p.trait === "Social") score += 3 * load;
      if (
        hour === 15 &&
        open.every(
          (v) => !["bench", "tree", "path", "lamp", "fence"].includes(v.type),
        )
      )
        score += 20;
    } else if (t === "bench") {
      action =
        hour >= 18 && near("lamp")
          ? "Reading under a lamp"
          : hour < 18 && near("tree")
            ? "Reading in the shade"
            : "Sitting";
      if (action !== "Sitting") {
        score += 5;
        why = "Found a comfortable reading spot";
      }
      if (p.trait === "Quiet") score += 3;
    } else if (t === "gate") {
      action = "Greeting arrivals";
      why = "Welcoming new neighbours";
      if (hour === 10) score += 6;
    } else if (t === "hall") {
      if (hour < 16 || hour >= 20) continue;
      action = "Community gathering";
      why = "Meeting neighbours after work";
      score += p.trait === "Social" ? 17 : 10;
    } else if (t === "bank") {
      if (p.age < 18 || b.id !== u.account?.bank || hour < 10 || hour >= 18)
        continue;
      action = "Checking savings";
      why = "Reviewing the household account";
      if ((s.day + p.id) % 5 === 0) score += 13;
    } else if (t === "security") {
      if (hour < 17) continue;
      action = "Checking in with the guard";
      why = "An evening safety check";
      score += 3;
    } else if (t === "bin") {
      if (
        p.lastBinDay === s.day ||
        hour < 11 ||
        hour >= 21 ||
        distance(p, b) > 24 ||
        (b.waste || 0) >= binLimit(b)
      )
        continue;
      if (hour < 12 + (p.id % 4) && p.shopped !== s.day) continue;
      action = "Using street bin";
      why = "Throwing away a wrapper";
      score += (p.shopped===s.day ? 66 : 32) - distance(p,b)*.65;
    } else if (t === "lamp") {
      if (hour < 18 && hour > 6) continue;
      action = near("bench") ? "Waiting for a friend" : "Reading under a lamp";
      score += 9;
      why = "The street light is on";
    } else if (t === "tree") {
      action =
        hour < 10
          ? "Watering the tree"
          : hour < 16
            ? "Cooling off in the shade"
            : "Watching birds";
      score += hour >= 11 && hour < 16 ? 5 : 1;
      if (s.weather === "Clear" && hour >= 11 && hour < 16)
        why = "Escaping the midday sun";
    } else if (t === "graveyard") {
      if (p.memorial !== b.id || hour < 15 || hour > 18) continue;
      action = "Leaving flowers";
      why = "Remembering family";
      score += 16;
    } else if (utilities[t]) {
      if (distance(home, b) > utilities[t].range || !b.used) continue;
      action =
        t === "water"
          ? "Filling a water bottle"
          : t === "solar"
            ? b.generator
              ? "Checking generator output"
              : "Checking solar output"
            : "Dropping off recycling";
      if ((t === "water" && hour === 9) || (t === "recycling" && hour === 17))
        score += 8;
    } else if (t === "fence") {
      action = b.cond < 99 ? "Mending the fence" : "Painting the fence";
      score += b.cond < 90 ? 6 : 0;
      point = local(b, (seed - 0.5) * 2, 0.65);
    } else if (b.len) {
      const along = (p.x - b.x) * Math.cos(b.a) - (p.z - b.z) * Math.sin(b.a);
      const side =
        (p.x - b.x) * Math.sin(b.a) + (p.z - b.z) * Math.cos(b.a) > 0 ? 1 : -1;
      const offset = t === "road" ? side * (box2(b).d / 2 - 0.28) : 0;
      const span = Math.min(8, b.len * 0.8),
        center = Math.max(
          -b.len / 2 + span / 2,
          Math.min(b.len / 2 - span / 2, along),
        );
      const delta = (span / 2) * (seed > 0.5 ? 1 : -1);
      point = local(b, center - delta, offset);
      finish = local(b, center + delta, offset);
      action =
        p.trait === "Active" || likes
          ? "Jogging"
          : t === "road"
            ? "Walking the sidewalk"
            : "Strolling";
      if (p.trait === "Active") score += 4;
      if (b.fixed) score -= 4;
    } else continue;
    const cap = b.len ? 5 : Math.max(1, facility(b).capacity);
    if (load >= cap && t !== "store" && !own) continue;
    if (hour >= 19 && t !== "lamp" && !own && !festival && !near("lamp"))
      score -= 6;
    if (seen && !festival && t !== "store")
      score -= Math.max(0, 11 - (stamp - seen.stamp) * 1.5);
    if (b.newUntil >= stamp && !seen) {
      score += 15;
      why = "Curious about the new " + ITEMS[t].name.toLowerCase();
    }
    if (p.trait === "Quiet") score -= load * 2;
    score -= Math.min(shared ? 30 : Infinity, distance(point || b, p)) * 0.27;
    if (!festival && p.meetup?.day === s.day && !p.meetup.met &&
        b.id === p.meetup.place && hour >= 16 && hour < 18) {
      score += 32;
      why = "Meeting a friend as planned";
    }
    if (requested(s, p, b)) {
      score += 55;
      why = "Trying the " + ITEMS[b.type].name.toLowerCase() + " I asked for";
    }
    if (action === "Shopping") score = 90 - Math.min(40, distance(home,b)*0.35) - Math.min(10,load);
    plans.push({ b, action, point, finish, why, score });
  }
  return [
    ...plans
      .sort((a, b) => b.score - a.score)
      .filter((x) => x.score > 0)
      .slice(0, need ? plans.length : 5),
    rest,
  ];
}
function recordVisit(s, p, b, stamp) {
  if (p.visitStart === p.start && p.visitId === b.id) return;
  if (["Home", "Sheltering", "Queuing"].includes(p.activity)) return;
  joinActivity(s,p,b);
  if (p.plan === "In class") attend(s, p, b);
  if (p.plan==="Checking vacancies" || p.plan==="Applying for work") {
    p.searchDay=s.day;
    if (p.plan==="Applying for work") p.application={office:b.id,day:s.day};
  }
  const origin=p.originDistrict;
  const destination=district(b);
  if (origin && destination && origin!==destination) {
    s.districtVisits ??= {};
    const key=origin+" → "+destination;
    s.districtVisits[key]=(s.districtVisits[key]||0)+1;
    p.lastDistrictTrip={day:s.day,key,activity:p.plan};
  }
  p.visitStart = p.start;
  p.visitId = b.id;
  p.history.unshift({ stamp, id: b.id, action: p.plan });
  p.history.length = Math.min(6, p.history.length);
  b.visits = (b.visits || 0) + 1;
  fulfill(s, p, b);
  b.lastVisit = { name: p.name, action: p.plan, day: s.day };
  if (
    ["tree", "fence"].includes(b.type) &&
    /Watering|Mending|Painting/.test(p.activity)
  )
    b.cond = Math.min(100, b.cond + 2);
  if (b.type === "clinic" && p.plan==="Health check") p.health = Math.min(100, p.health + 12);
  if (p.interest && hobbies[p.interest].includes(b.type))
    p.mood = Math.min(20, p.mood + 1);
}
// Rotate the outdoor simulation through households in dense towns.
// All households still pay rent and make their own monthly decisions.
export function activePeople(s) {
  const all = people(s);
  const limit = s.graphics === "low" ? 48 : 96;
  if (all.length <= limit) return all;
  const start = ((s.day - 1) * limit) % all.length;
  const booked=new Set(s.objects.flatMap(b=>sessionState(s,b)==="Open"?b.session.ids:[]));
  return all.filter(
    (p, i) =>
      p.ride || p.shopCar ||
      p.movingIn ||
      booked.has(p.id) || p.id === s.request?.resident ||
      p.id === s.festival?.organizer ||
      (i - start + all.length) % all.length < limit,
  );
}
export const binLimit = (b) => 20 * (b.level || 1);
export function toss(s, p, b, seconds) {
  if (
    b?.type !== "bin" ||
    p.activity !== "Using street bin" ||
    p.path?.length ||
    p.lastBinDay === s.day ||
    !b.cond
  ) {
    if (p.throwTime) delete p.throwTime;
    return false;
  }
  if ((b.waste || 0) >= binLimit(b)) return false;
  p.throwTime = (p.throwTime || 0) + seconds / 1.3;
  if (p.throwTime < 1) return false;
  delete p.throwTime;
  p.lastBinDay = s.day;
  b.waste = (b.waste || 0) + 1;
  b.uses = (b.uses || 0) + 1;
  p.activity = "Taking a break";
  return true;
}
// Map the same household order used by aftershock() onto visible walkers.
// Statistical households reserve seats too, but need no individual actors.
function evacuationDestinations(s) {
  const trips = s.incident?.evacuation?.trips;
  const destinations = new Map();
  if (!trips?.length) return destinations;
  const places = new Map(s.objects.map(o => [o.id, o]));
  const offset = new Map();
  for (const trip of trips) {
    const home = places.get(trip.home), site = places.get(trip.site);
    if (!home || !site?.cond) continue;
    const first = offset.get(home) || 0, end = first + trip.count;
    offset.set(home, end);
    let index = 0;
    for (const u of home.units) {
      if (index >= end) break;
      if (u.occupied) {
        for (const [i, person] of (u.family || []).entries())
          if (index + i >= first && index + i < end) destinations.set(person, site);
      }
      index += countUnit(u);
    }
  }
  return destinations;
}

export function routines(s) {
  // All walkers choosing a destination this hour share the same obstacle map.
  let map;
  const pathTo = (a, b) =>
    route(s.objects, a, b, 0.12, Infinity, (map ??= routeMap(s.objects, 0.12)));
  const hour = Math.floor(s.clock),
    stamp = s.day * 24 + hour,
    residents = activePeople(s);
  const traffic = [...(s.trips||[]),...residents.map(p=>p.shopCar).filter(Boolean),
    ...Object.values(s.vehicles||{}).filter(c=>["Arriving","Leaving"].includes(c.status))];
  const travel = errandPlanner(s.objects,pathTo,b => facility(b).entrance,traffic,wet(s.weather));
  const streets = s.objects.filter(b=>b.cond && ["road","bridge","circle"].includes(b.type))
    .map(b=>[b.id,b.x,b.z,b.a,b.len].join(",")).join("/");
  const byId = new Map(s.objects.map(b=>[b.id,b]));
  function transitNearby(a,b) {
    return s.lines?.some(line=>{
      const stops=line.ids.map(id=>byId.get(id)).filter(o=>o?.cond);
      return stops.some(x=>distance(x,a)<12) && stops.some(x=>distance(x,b)<12);
    });
  }
  const active = new Set(residents);
  const evacuation = evacuationDestinations(s);
  if (s.community && (hour === 19 || hour === 20 || s.cart)) {
    for (const { o, u } of homes(s))
      for (const p of u.family || []) p.home = o.id;
    arrangeDate(s, evacuation.size ? residents.filter(p => !evacuation.has(p)) : residents, pathTo);
  }
  const showtime = s.objects.some((b) => venues[b.type] && showing(s, b));
  const trips = new Map(),
    open = s.objects.filter((o) => o.cond > 0),
    crowd = new Map();
  const nightRoster=new Map();
  if (s.community && hour>=21 && !wet(s.weather)) {
    const adults=residents.filter(p=>p.age>=18 && !p.ride && !p.shopCar && !p.movingIn &&
      p.warnedNight!==s.day && !evacuation.has(p) && !(p.meeting>=stamp));
    const count=Math.min(Math.ceil(adults.length/3),Math.ceil(adults.length/8)+1);
    for(let i=0;i<count;i++) {
      const p=adults[(s.day+hour-22+i)%adults.length];
      const duty=(i+hour+s.day)%2;
      nightRoster.set(p,duty ? "Street maintenance" : "Night stroll");
    }
  }
  const appointments=new Map();
  for(const b of open) if(sessionState(s,b)==="Open")
    for(const id of b.session.ids) appointments.set(id,b);
  for (const p of residents) crowd.set(p.dest, (crowd.get(p.dest) || 0) + 1);
  for (const { o, u } of homes(s))
    for (const p of u.family || []) {
      if (p.away) {
        Object.assign(p,facility(o).entrance,{activity:"Regional commute",plan:"Regional commute",
          why:"Shift in "+p.regionalJob.town,path:[],dest:null});
        continue;
      }
      if (p.ride) continue;
      if (!active.has(p)) {
        if (p.dest !== o.id || p.activity !== "Home") {
          Object.assign(p, facility(o).entrance, {
            activity: "Home",
            dest: o.id,
            plan: "Home",
          });
          delete p.path;
          delete p.partner;
          delete p.meeting;
        }
        continue;
      }
      const bunker = evacuation.get(p);
      if (p.shopCar) {
        if (!bunker && open.some(b=>b.id===p.dest) &&
            (!(p.shopCar.cab || p.shopCar.schoolBus) || p.shopCar.streets===streets)) continue;
        delete p.shopCar;
        delete p.path;
      }
      if (bunker) {
        if (p.plan === "Sheltering" && p.dest === bunker.id && p.path) continue;
        const previous = open.find(b => b.id === p.dest);
        const from = previous && !previous.len && contains(previous, p)
          ? facility(previous).entrance : p;
        const path = pathTo(from, facility(bunker).entrance);
        if (path) {
          delete p.meeting;
          delete p.partner;
          delete p.seat;
          Object.assign(p, { x: from.x, z: from.z, path, dest: bunker.id,
            plan: "Sheltering", activity: "Walking", start: stamp, until: stamp,
            why: "Heading to a reserved bunker place before the aftershock" });
          continue;
        }
      } else if (p.plan === "Sheltering" && s.objects.some(b => b.id === p.dest && b.type === "shelter")) {
        p.until = p.chosen = -1;
        delete p.path;
      }
      if (p.plan === "Ice cream date") {
        if (
          s.cart?.pair?.includes(p.id) &&
          s.cart.road === p.dest &&
          s.cart.pair.every((id) =>
            residents.some((q) => q.id === id && q.plan === p.plan),
          )
        )
          continue;
        p.until = p.chosen = 0;
        delete p.partner;
      }
      if (p.movingIn && p.path?.length) continue;
      if (p.movingIn) {
        delete p.movingIn;
        p.until = stamp;
        p.chosen = stamp;
      }
      if (
        p.meeting >= stamp &&
        !wet(s.weather) &&
        (meetingPlaces.some((v) => v.id === p.dest) ||
          open.some((v) => v.id === p.dest))
      )
        continue;
      delete p.meeting;
      const previous = open.find((b) => b.id === p.dest);
      const site=appointments.get(p.id);
      const booking=site && appointment(s,site,p) ? site : null;
      const urgent =
        !!booking || p.plan==="Tutoring" || p.plan==="Evening checkup" ||
        p.plan === "Ice cream date" ||
        showtime ||
        venues[previous?.type] ||
        (p.plan === "Festival" && s.festival?.status !== "live") ||
        (hour === 16 && s.festival?.status === "live") ||
        (seeking(p) && hour===13+p.id%2 && p.searchDay!==s.day && !p.path?.length) ||
        (p.campus && hour === 8) || (p.plan==="In class" && hour>=15) ||
        (p.outing && !p.path?.length && p.until<stamp) ||
        (p.job &&
          (hour === 8 ||
            hour === 16 ||
            (p.plan !== "Working" && hour < 13 && hour >= 8))) ||
        p.weather !== s.weather ||
        (p.plan === "Polishing the car" &&
          s.vehicles?.[p.id]?.status !== "Parked") ||
        wet(s.weather) ||
        hour >= 21 || hour === 0 ||
        (previous?.type === "store" && hour >= 13) ||
        hour === 9 ||
        (seasonIndex(s.day)===3 && (hour===15 || hour===17)) ||
        (seasonIndex(s.day)===1 && hour===13) ||
        (hour === 15 && event(s)) ||
        (hour === 13 && p.shopped === s.day);
      if (
        previous &&
        p.plan &&
        p.path &&
        !urgent &&
        (p.path.length || p.until >= stamp)
      )
        continue;
      if (
        previous &&
        p.plan &&
        p.chosen === stamp &&
        p.path &&
        p.weather === s.weather
      )
        continue;
      const start =
        previous && !previous.len && contains(previous, p)
          ? facility(previous).entrance
          : p;
      for (const plan of choices(s, p, o, u, open, crowd, booking, nightRoster.get(p))) {
        const { b, action, point, finish, why } = plan;
        const targets = [point || facility(b).entrance];
        if (["bin", "tree", "lamp", "fence", "parking"].includes(outdoorKind(b.type))) {
          const first = targets[0];
          const depth =
            (first.x - b.x) * Math.sin(b.a) + (first.z - b.z) * Math.cos(b.a);
          targets.push({
            x: first.x - 2 * depth * Math.sin(b.a),
            z: first.z - 2 * depth * Math.cos(b.a),
          });
          if (outdoorKind(b.type) === "tree" || b.type === "lamp" || b.type === "bin") {
            const r = box2(b).w / 2 + 0.4;
            // Stand alongside a curb bin, away from moving traffic.
            if(b.type==="bin" && b.street) targets.unshift(local(b,r,0),local(b,-r,0));
            else targets.push(local(b, r, 0), local(b, -r, 0));
          }
        }

        const same = p.dest === b.id && p.plan === action && p.path && !nightRoster.has(p);
        const errand = !same && (action === "Shopping" ||
          (action === "Home" && previous?.type === "store"));
        const from = previous || o;
        const schoolRide = !same && from!==b && distance(start,from)<12 &&
          (b.type==="school" || (from.type==="school" && b===o)) &&
          distance(start,b)>24 && !transitNearby(start,b);
        const familyRide = !same && from!==b && distance(start,from)<12 && p.age<16 &&
          b.type==="clinic" && distance(start,b)>24 && !transitNearby(start,b);
        const commute = !same && !finish && p.age>=18 && from!==b &&
          (action==="Working" || (action==="Home" && previous?.id===p.job && p.job)) &&
          distance(start,from)<10 && distance(start,b)>24 && !transitNearby(start,b) &&
          homeDrive(o)!=null;
        const cab = !commute && !schoolRide && !same && !finish && p.age>=16 && from!==b &&
          distance(start,from)<10 && distance(start,b)>(wet(s.weather)?14:24) &&
          !transitNearby(start,b) && !["Festival","Moving in"].includes(action);
        const transit=plan.outing && transitNearby(start,b);
        if (plan.outing && !cab && !transit) continue;
        const trip = (schoolRide || familyRide) ? travel(start,from,b,false,true) : commute ? travel(start,from,b) : cab ? travel(start,from,b,true,plan.outing) :
          errand && travel(start, action === "Shopping" ? o : previous, b);
        if (plan.outing && !transit && !trip?.car) continue;
        if (errand && !trip && action === "Shopping") continue;
        let path = same ? p.path : trip?.path;
        for (const end of targets) {
          if (path) break;
          const key = [start.x, start.z, end.x, end.z].join("/");
          if (!trips.has(key)) trips.set(key, pathTo(start, end));
          path = trips.get(key)?.slice();
        }
        if (!path && action !== "Home" && action !== "Sheltering") continue;
        if (!same && finish) {
          const next = pathTo(point, finish);
          if (!next) continue;
          path.unshift(...next);
        }
        crowd.set(p.dest, (crowd.get(p.dest) || 1) - 1);
        crowd.set(b.id, (crowd.get(b.id) || 0) + 1);
        if (!same) {
          p.originDistrict=district(start);
          if (plan.outing) {
            p.outing=b.id;
            p.outingDay=s.day;
          } else delete p.outing;
          if (trip?.car) {
            p.shopCar = trip.car;
            if (schoolRide) Object.assign(trip.car,{schoolBus:true,scale:0.8});
            if (trip.car.cab || schoolRide || commute) trip.car.streets=streets;
          }
          p.x = start.x;
          p.z = start.z;
          delete p.partner;
          delete p.seat;
          Object.assign(p, {
            dest: b.id,
            path: path || null,
            activity: path ? (finish ? action : "Walking") : "Blocked",
            start: stamp,
          });
        }
        Object.assign(p, {
          plan: action,
          why,
          chosen: stamp,
          weather: s.weather,
          until:
            stamp +
            (b.type === "store" || b.type === "bin"
              ? 0
              : 1 + Math.floor(variety(p.id, stamp, "stay") * 2)),
        });
        break;
      }
    }
  rendezvous(s, evacuation.size ? residents.filter(p => !evacuation.has(p)) : residents);
  resolveVisits(s);
}
export function resolveVisits(s) {
  const hour = Math.floor(s.clock),
    stamp = s.day * 24 + hour,
    residents = activePeople(s),
    open = s.objects.filter((b) => b.cond > 0);
  serveDate(s, residents);
  const groups = new Map();
  for (const p of residents) {
    if (p.plan === "Ice cream date") {
      if (!p.path?.length && p.activity !== "Eating ice cream")
        p.activity = "Waiting for a date";
      continue;
    }
    if (p.away || p.ride || p.shopCar || p.path?.length || !p.path) continue;
    const b =
      open.find((b) => b.id === p.dest) ||
      meetingPlaces.find((v) => v.id === p.dest);
    if (!b) continue;
    if (p.plan==="Tutoring" || p.plan==="Evening checkup") {
      if (!b.session?.served.includes(p.id) && !completeSession(s,b,p)) {
        p.activity="Waiting";
        p.chosen=p.until=-1;
        continue;
      }
    }
    if (p.plan === "Shopping" && (hour >= 13 || !shopOpen(s,b))) {
      p.activity = "Waiting";
      p.chosen = p.until = -1;
      continue;
    }
    const group = groups.get(b) || [];
    groups.set(b, group);
    group.push(p);
  }
  for (const [b, group] of groups) {
    const meeting = group.filter((p) => p.meeting >= stamp);
    for (const [i, p] of meeting.entries()) {
      p.activity = meeting.length > 1 ? "Talking" : "Waiting for a friend";
      p.seat = true;
      if (b.type === "bench") Object.assign(p, facility(b).points[i]);
      if (b.type !== "shore") recordVisit(s, p, b, stamp);
    }
    if (meeting.length === 2) {
      const [a, c] = meeting;
      a.partner = c.id;
      c.partner = a.id;
      if (a.lastSocial !== stamp) {
        for (const [p, q] of [
          [a, c],
          [c, a],
        ]) {
          p.socialSince=s.day; p.lonely=false;
          p.lastSocial = stamp;
          p.relations[q.id] = Math.min(100, (p.relations[q.id] || 0) + 2);
        }
      }
      if (!s.chat || s.day * 24 + s.clock - s.chat.start >= 2.4)
        s.chat = conversation(s, b.type, a, c);
    }
    if (b.type === "shore") continue;
    if (meeting.length)
      group.splice(
        0,
        group.length,
        ...group.filter((p) => !meeting.includes(p)),
      );
    for (let i = group.length - 1; i >= 0; i--) {
      if (group[i].plan === "Working") {
        group[i].activity = "Working";
        group.splice(i, 1);
      }
    }
    if (!group.length) continue;
    const { capacity, points } = facility(b);
    group.sort(
      (a, c) =>
        (c.shopped === s.day && c.service === hour) -
          (a.shopped === s.day && a.service === hour) || a.start - c.start,
    );
    group.forEach((p, i) => {
      if (venues[b.type]) {
        const index = admit(s, b, p);
        if (index < 0) {
          p.activity = "Waiting";
          delete p.seat;
          return;
        }
        Object.assign(p, points[index]);
        p.seat = true;
        p.activity = p.plan;
        delete p.partner;
        recordVisit(s, p, b, stamp);
        return;
      }
      if (!["store", "bench", "park"].includes(b.type)) {
        p.activity =
          b.type === "bin" && p.lastBinDay === s.day
            ? "Taking a break"
            : p.plan;
        if (p.plan === "Festival" && s.festival?.status === "live") {
          const guests = s.festival.guests;
          if (!guests.includes(p.id)) guests.push(p.id);
        } else if (b.len && p.plan==="Street maintenance") {
          if (b.patchedNight!==s.day && b.cond>0 && b.cond<100) {
            b.cond=Math.min(100,b.cond+2);
            b.patchedNight=s.day;
          }
          p.activity="Inspecting pavement";
        } else if (b.len && p.plan && p.plan===activities[s.streetEvent?.kind] && s.streetEvent.road===b.id) {
          p.activity=p.plan;
        } else if (b.len)
          p.activity =
            p.plan === "Jogging"
              ? "Catching breath"
              : b.type === "road"
                ? "Watching traffic"
                : "Taking in the view";
        delete p.partner;
        recordVisit(s, p, b, stamp);
        return;
      }
      const extra = i + meeting.length >= capacity;
      p.activity = extra
        ? "Queuing"
        : {
            flat: wet(s.weather) ? "Sheltering" : "Home",
            bench: p.plan,
            store: "Shopping",
            park: p.plan,
          }[b.type];
      const pos = extra
        ? local(b, 1.4, box2(b).d / 2 + 0.5 + (i - capacity) * 0.55)
        : points[i + meeting.length];
      delete p.partner;
      p.seat = b.type === "bench" && !extra;
      if (b.type !== "flat") Object.assign(p, pos);
      recordVisit(s, p, b, stamp);
      if (p.activity === "Shopping") {
        if (p.shopped !== s.day) {
          if (!purchase(s, b)) {
            p.activity = "Waiting";
            return;
          }
          if(foodShop(b) && calendar(s.day).end-s.day<=7){
            const home=s.objects.find(o=>o.id===p.home);
            if(home && preparing(s,home)) home.pantryUntil=calendar(s.day).end+6;
          }
          p.checkout = 0;
          p.snack = s.day;
        }
        p.shopped = s.day;
        p.service = hour;
      }
    });
    if (b.type === "flat") {
      const host = group.find((p) => p.home === b.id);
      const guest = group.find((p) => p.home !== b.id);
      if (host && guest) {
        host.activity = "Welcoming " + guest.name;
        if (guest.snack === s.day || guest.shared === stamp) {
          host.activity = guest.activity = "Sharing food";
          guest.shared = stamp;
          delete guest.snack;
        }
        for (const [p, q] of [
          [host, guest],
          [guest, host],
        ]) {
          p.partner = q.id;
          if (p.lastSocial !== stamp)
            p.relations[q.id] = Math.min(100, (p.relations[q.id] || 0) + 3);
          p.socialSince=s.day; p.lonely=false;
          p.lastSocial = stamp;
        }
      }
      continue;
    }
    if (!["park", "bench"].includes(b.type) || group.length < 2) continue;
    const visitors = group.slice(0, capacity);
    // Recognise both friends arriving even when the crowd pairs them differently.
    for (const p of visitors) {
      if (p.meetup?.day !== s.day || p.meetup.met) continue;
      const friend = visitors.find(q => q.id === p.meetup.friend);
      if (friend) meetFriends(p, friend, b, s.day, hour);
    }
    const offset = stamp % visitors.length;
    visitors.push(...visitors.splice(0, offset));
    for (let i = 0; i + 1 < visitors.length; i += 2) {
      const a = visitors[i],
        c = visitors[i + 1];
      const bond = a.relations[c.id] || 0;
      const action =
        b.type === "park" && hour >= 15 && hour < 20 && event(s)
          ? event(s)
          : [
              "Talking",
              "Sharing food",
              bond > 25 && variety(stamp, "calm") > 0.3
                ? "Sharing food"
                : "Arguing",
              bond < -15 ? "Arguing" : "Talking",
            ][
              Math.floor(
                variety(stamp, Math.min(a.id, c.id), Math.max(a.id, c.id)) * 4,
              )
            ];
      for (const [p, q] of [
        [a, c],
        [c, a],
      ]) {
        p.partner = q.id;
        const repeat = p.lastSocial === stamp;
        p.lastSocial = stamp;
        const delta =
          action === "Arguing"
            ? p.trait === "Quiet"
              ? -9
              : -5
            : p.trait === "Social"
              ? 4
              : 2;
        if (!repeat) {
          p.relations[q.id] = Math.max(
            -100,
            Math.min(100, (p.relations[q.id] || 0) + delta),
          );
          if(delta>0){p.socialSince=s.day; p.lonely=false;}
          p.mood = Math.max(-50, Math.min(20, p.mood + delta));
        }
        if (!(b.type === "park" && hour >= 15 && hour < 20 && event(s)))
          p.activity = action;
      }
      if (action === "Talking" || action === "Sharing food")
        planMeetup(a, c, b, s.day);
      if (
        action === "Talking" &&
        (!s.chat || s.day * 24 + s.clock - s.chat.start >= 2.4)
      )
        s.chat = conversation(s, b.type, a, c);
      if (action === "Arguing" && b.type === "park") {
        for (const p of visitors.slice(i + 2)) {
          p.activity = "Watching";
          p.partner = a.id;
        }
        break;
      }
    }
  }
}
// Check the next steps across the kerb, ignoring walkers following the sidewalk.
export const waitAtLight = waitForCrossing;
export function walk(p, step, lights) {
  while (step > 0 && p.path?.length) {
    if (lights && waitAtLight(p, lights)) return true;
    const next = p.path.at(-1),
      d = distance(next, p);
    p.angle = Math.atan2(next.x - p.x, next.z - p.z);
    if (d <= step) {
      Object.assign(p, p.path.pop());
      step -= d;
    } else {
      p.x += ((next.x - p.x) * step) / d;
      p.z += ((next.z - p.z) * step) / d;
      break;
    }
  }
}
