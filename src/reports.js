import {unhappy} from "./wellbeing.js";
import {smellCauses} from "./sewage.js";
import {available} from "./granary.js";
import { inspectPlots, zoneNames, zoneDemand } from "./zone.js";
import { seats } from "./stories.js";
import { farmStart, requirement } from "./progression.js";

export function report(s, pressure = zoneDemand(s), linkedStreet) {
  const c = s.census,
    inspect = inspectPlots(s, pressure);
  const pending = new Map();
  let plots = 0,
    blocked = 0;
  for (const zone of s.zones || [])
    for (const plot of zone.plots) {
      const reason = inspect(zone, plot);
      const key = zone.kind + "/" + reason;
      if (!pending.has(key))
        pending.set(key, { kind: zone.kind, reason, plots: [] });
      pending.get(key).plots.push(plot);
      plots++;
      if (reason) blocked++;
    }
  let jobs = 0,
    schools = 0,
    students = 0,
    health = 0,
    patients = 0,
    waste = 0,
    garbage = 0,
    roads = 0,
    busy = 0,
    backlog = 0;
  const power = { need: 0, max: 0 },
    water = { need: 0, max: 0 };
  for (const o of s.objects) {
    if (o.serviceDemand && !o.abandoned) {
      power.need += o.serviceDemand.solar;
      water.need += o.serviceDemand.water;
    }
    if (!o.cond) continue;
    if (o.type === "road" && !o.highway) {
      roads++;
      if (o.load > 100) busy++;
    }
    if (o.type === "solar" && o.attached) power.max += o.capacity;
    if (o.type === "water" && o.attached) water.max += o.capacity;
    if (o.type === "school") {
      schools += seats(o);
      students += o.students || 0;
    }
    if (o.type === "clinic") {
      health += o.patientLimit || 0;
      patients += o.patients || 0;
    }
    if (o.type === "landfill" || o.type === "recycling")
      garbage += o.capacity || 0;
    if (o.units || o.type === "bin") backlog += o.waste || 0;
    if (o.units) {
      waste += o.population || 0;
    }
    jobs += o.jobs || 0;
  }
  const rows = [];
  let crops = 0,
    orders = 0,
    supplied = 0;
  for (const o of s.objects) {
    if(o.type==="granary") crops+=available(o,s.day)+(o.trade?.day===s.day?o.trade.deliveries||0:0);
    orders += o.produceNeed || 0;
    supplied += (o.produceNeed || 0) * (o.localShare || 0);
  }
  if (s.peak >= farmStart || crops)
    add(
      "Produce · kg available today",
      orders,
      crops,
      "Connect farms, farm storage and shops",
      "farm",
      Math.round(orders - supplied),
    );
  function add(name, need, max, action, key, short = 0) {
    const ratio = max ? need / max : need ? Infinity : 0;
    const unlock = key && requirement({ type: key });
    const locked = unlock > (s.peak || 0);
    const tip = locked
      ? "Unlocks at " + unlock.toLocaleString()
      : short
        ? short.toLocaleString() + " unserved · " + action
        : ratio >= 0.85
          ? action
          : "";
    rows.push({
      name,
      key,
      action,
      need: Math.round(need),
      max: Math.round(max),
      ratio,
      tip,
      locked,
      short,
    });
  }
  add("Power · kWh", power.need, power.max, "Add solar capacity");
  add("Water · L", water.need, water.max, "Add water capacity");
  add("Waste · kg/day", waste, garbage, "Add collection capacity", "landfill");
  add(
    "Healthcare",
    patients + (s.healthShort || 0),
    health,
    "Connect a clinic to the road network",
    "clinic",
    s.healthShort,
  );
  add(
    "School seats",
    students + (s.schoolShort || 0),
    schools,
    "Connect a school to the road network",
    "school",
    s.schoolShort,
  );
  add("Housing", c.population, c.capacity, "Zone more homes");
  add("Jobs filled", c.employed, jobs, "Zone workplaces near housing");
  rows.sort(
    (a, b) =>
      Number(a.locked) - Number(b.locked) ||
      Number(!!b.short) - Number(!!a.short) ||
      b.ratio - a.ratio,
  );
  const groups = [...pending.values()].sort(
    (a, b) =>
      Number(!!b.reason) - Number(!!a.reason) ||
      b.plots.length - a.plots.length,
  );
  const demand = Object.entries(pressure)
    .filter(([kind]) => kind !== "apartment")
    .sort((a, b) => b[1] - a[1]);
  const peak = s.peak || 0;
  const ready = plots - blocked;
  const seeking = c.seeking || 0;
  const street = roads > 0 && (linkedStreet ?? true);
  const starter = !s.awards?.lease?.paid && (peak === 0 || !!s.awards?.lease);
  const home = starter && s.objects.find(o => o.units?.length && o.cond && !o.abandoned);
  const movedIn = !!s.awards?.lease || c.population > 0;
  const steps = starter ? [
    ["Connect a street to the highway", street],
    ["Connect a solar array", power.max > 0],
    ["Connect a water tower", water.max > 0],
    ["Build a home on residential land", !!home || movedIn],
    ["Welcome your first household", movedIn],
  ] : [];
  const grant = ["link", "lease"].some(id => s.awards?.[id] && !s.awards[id].paid);
  const plan = (title, why, action, button) => ({ title, why, action, button });
  const utility = (type, title) => plan(title,
    "Place it within 7 m of a street connected to the highway.",
    type, type === "solar" ? "Place solar array" : "Place water tower");
  function recommend() {
    if (!street)
      return plan("Connect your first street", "Start at the highway. Buildings need a connected street before they can grow.", "road", "Draw a road");
    const detached = s.objects.find(o => o.cond && o.attached === false &&
      ((o.type === "solar" && !power.max) || (o.type === "water" && !water.max)));
    if (detached)
      return { ...plan("Connect your " + (detached.type === "solar" ? "solar array" : "water tower"),
        "A local road linked to the highway must pass within 7 m of this building.",
        "locate", "Show building"), target: detached };
    if (!power.max) return utility("solar", "Bring power to town");
    if (!water.max) return utility("water", "Bring water to town");
    if (power.need > power.max) return utility("solar", "Add power capacity");
    if (water.need > water.max) return utility("water", "Add water capacity");
    if (s.satisfaction < 40)
      return plan("Raise satisfaction to 40%", "Growth pauses below 40%. Check for missing services, then review taxes and fees.", "finances", "Review finances");
    const issue = groups.find(g => g.reason && /road|street|network|highway/i.test(g.reason));
    if (issue)
      return plan("Help stalled construction", issue.reason + ". Use Locate to see the affected lots.", "lots", "Check lots");
    const shortage = rows.find(r => !r.locked && r.short && ["Healthcare", "School seats"].includes(r.name));
    if (shortage)
      return plan(shortage.action, shortage.short + " residents are waiting for this service.", shortage.key, shortage.key === "clinic" ? "Place clinic" : "Place school");
    const wasteRow = rows.find(r => r.key === "landfill");
    if (!wasteRow.locked && wasteRow.ratio > 1)
      return plan("Expand waste collection", "Your town produces more waste than it can collect each day.", "waste", "Manage waste");
    if (ready)
      return plan("Let construction finish", ready + (ready === 1 ? " lot is" : " lots are") + " ready. Run the clock and watch your town grow.", "lots", "See lots");
    if (home && !movedIn && !seeking)
      return { ...plan("Welcome your first household",
        home.connected
          ? "Your home is built. Keep the clock running and check the listing while you wait for residents."
          : "Check the home's road, water and power connections before zoning more land.",
        "locate", "Show home"), target: home };
    const choices = demand.filter(([kind, n]) => n > 0 &&
      (kind !== "farm" || peak >= farmStart) &&
      !groups.some(g => g.kind === kind || (kind === "house" && g.kind === "apartment")));
    const work = seeking && choices.find(([kind, n]) =>
      n >= 30 && (kind === "company" || kind === "factory"));
    const pick = work || choices[0];
    if (pick && pick[1] < 30 && !blocked && c.population)
      return plan("Let demand grow", "Only low demand remains. Give homes time to fill and check your services.", "services", "See services");
    if (pick) {
      const [kind, n] = pick;
      const action = kind === "store" ? "Place a store" : "Zone " + names[kind].toLowerCase();
      return plan(action,
        (work ? seeking + (seeking === 1 ? " resident needs work. " : " residents need work. ") : "") + n + "% demand. " + tips[kind][0],
        kind, action);
    }
    if (blocked) return plan("Check waiting lots", groups[0].reason, "lots", "See lots");
    if (busy) return plan("Ease traffic", "Add another route around overloaded streets.", "road", "Draw a road");
    return plan("Give the town time", "Demand is quiet. Let residents move in and check service capacity before expanding.", "services", "See services");
  }
  const next = recommend();
  return { rows, groups, plots, blocked, next, steps, grant, advice: next.title, demand,
    busy, roads, backlog, peak, seeking, happiness:s.satisfaction, population: c.population };
}

const names = { house: "Homes", store: "Shops", company: "Offices", factory: "Factories", farm: "Farms" };
const tips = {
  house: ["Paint residential lots along a serviced road.", "Let vacant homes fill before adding more."],
  store: ["Place a shop closer to homes to shorten shopping trips.", "Shops need more customers. Fill homes first."],
  company: ["Offices offer two entry jobs each. Build schools for skilled roles.", "Wait for more residents and job seekers."],
  factory: ["Create jobs away from homes to reduce pollution.", "Existing factories cover demand. Add shops or homes."],
  farm: ["Connect farms to shops by road.", "Grow housing or add shops to increase crop demand."],
};
const colors = { house: "#129668", store: "#2687c3", factory: "#de9115", farm: "#859e24", company: "#8962c9" };
export const demandLevel = n => n >= 65 ? "High" : n >= 30 ? "Medium" : n > 0 ? "Low" : "None";
const format = (n = 0) => n.toLocaleString("en-IN");
const meter = (n, color) =>
  `<span class="track"><i style="width:${Math.min(100, Math.round(n))}%;background:${color}"></i></span>`;

export function reportView(data, page = 0, icons = {}, alerts="") {
  const { next, plots, blocked } = data;
  let body;
  if(page===3) body=alerts;
  else if (page === 0) {
    body = `<section class="townStats"><span>${format(data.population)} residents</span><span>${format(data.seeking)} seeking work</span></section><small>Higher demand usually means faster construction. At 0%, new lots wait. Every lot needs a highway link, water and power.</small>` +
      data.demand.map(([kind, n]) => {
        const locked = kind === "farm" && data.peak < farmStart;
        const icon = icons[kind === "house" ? "flat" : kind];
        const waiting = data.groups.filter(g => g.kind === kind || (kind === "house" && g.kind === "apartment"))
          .reduce((sum, g) => sum + g.plots.length, 0);
        const control = locked ? "" : waiting
          ? `<button data-page="2">Lots · ${waiting}</button>`
          : n ? `<button data-guide="${kind}">${kind === "store" ? "Stores" : "Zone"}</button>` : "";
        return `<article class="zoneNeed">
          ${icon ? `<img src="${icon}" alt="">` : ""}
          <section><label>${names[kind]}<b>${locked ? "Locked" : demandLevel(n) + " · " + n + "%"}</b></label>
          ${meter(n, colors[kind])}</section>${control}
          <small>${locked ? "Reach " + farmStart + " residents to unlock farms." : tips[kind][n ? 0 : 1]}</small></article>`;
      }).join("");
  } else if (page === 1) {
    body = "<small>Needed / available. Orange means nearly full. Red means someone is going without or demand exceeds supply.</small>" +
      data.rows.map(r => {
        const urgent = r.short || r.ratio > 1;
        const status = r.locked ? "Locked" : urgent ? "Shortage" : r.ratio >= 1 ? "Full" : r.ratio >= 0.85 ? "Nearly full" : r.max ? "Room left" : "No demand";
        return `<article><label>${r.name}<b>${format(r.need)} / ${format(r.max)}</b></label>
          ${meter(r.ratio * 100, r.locked ? "#98a6aa" : urgent ? "#c54d35" : r.ratio >= 0.85 ? "#df9227" : "#169477")}
          <small>${status}${r.tip ? " · " + r.tip : ""}</small></article>`;
      }).join("") +
      `<small>${data.busy} of ${data.roads} streets overloaded · ${format(data.backlog)} kg awaiting pickup</small>`;
  } else {
    body = `<strong>${blocked} waiting · ${plots - blocked} ready</strong>` +
      (plots ? data.groups.map(({ kind, reason, plots }, i) =>
        `<article><button data-find="${i}">Locate</button><b>${zoneNames[kind]} · ${plots.length}</b>
        <small>${reason || "Ready to build. Keep the clock running."}</small></article>`).join("")
        : "<small>No empty lots. Use Zones to paint land beside a connected street.</small>");
  }
  const done = data.steps.filter(([, completed]) => completed).length;
  const checklist = data.steps.length ? `
    <details class="starter">
      <summary>First town · ${done} of ${data.steps.length}
        <progress max="${data.steps.length}" value="${done}"></progress>
      </summary>
      <ol>${data.steps.map(([label, complete]) =>
        `<li class="${complete ? "built" : ""}"><span>${complete ? "✓" : "○"}</span>${label}</li>`).join("")}</ol>
    </details>` : "";
  const tabs='<section class="rTabs">'+[3,0,1,2].map(i=>
    `<button data-page="${i}" aria-pressed="${page===i}">${["Demand","Services","Lots","Issues"][i]}</button>`).join("")+'</section>';
  const mission=`<section class="mission"><h3>Next move</h3>
    <b>${next.title}</b><small>${next.why}</small>
    <button data-guide="${next.action}">${next.button} →</button></section>
    ${checklist}
    ${data.grant ? '<button class="starterGrant" data-guide="goals">★ Grant ready · Open city goals →</button>' : ""}
    `;
  return '<b>City reports</b>'+(page===3 && data.happiness!=null?'<strong>☺ '+data.happiness+'%</strong>':"")+tabs+body+(page===3 || page===0?mission:"");
}

export function demandView(pressure,peak,icons={},satisfaction){
  return '<b>Demand</b>'+(satisfaction<unhappy?`<small>Growth paused · Raise happiness from ${satisfaction}% to ${unhappy}%.</small>`:"")+Object.entries(names).map(([kind,name])=>{
    const n=pressure[kind]||0,locked=kind==="farm" && peak<farmStart;
    const icon=icons[kind==="house"?"flat":kind];
    return `<article class="zoneNeed">${icon?'<img alt="" src="'+icon+'">':""}<section>
      <label>${name}<b>${locked?"Locked":n+"%"}</b></label>${meter(locked?0:n,colors[kind])}
      </section></article>`;
  }).join("");
}

export function cityIssues(state){
  const issues=new Map();
  function add(o,title,fix,source){
    if(!issues.has(title)) issues.set(title,[]);
    issues.get(title).push({o,fix,source});
  }
  for(const o of state.objects){
    if(o.type==="road" && !o.highway){
      if(!o.cond) add(o,"Broken road","Repair the road to restore access.");
      else if(o.load>100) add(o,"Heavy traffic","Widen this street or build another route.");
    }
    if(!o.units && !o.serviceDemand) continue;
    if(o.odor) for(const reason of smellCauses(state,o)) add(o,reason.title,reason.fix,reason.source);
    if(o.noiseConflict) add(o,"Excess noise",o.noiseConflict+". Move the noise source farther from homes.");
    if(o.roadConnected===false || o.missing?.includes("Road")){
      const missing=["Water","Power"].filter(k=>o.missing?.includes(k));
      add(o,"No road access","Connect this street to the highway."+(missing.length?" Then check "+missing.join(" and ").toLowerCase()+".":""));
      continue;
    }
    for(const key of ["Water","Power"]) if(o.missing?.includes(key)){
      const fix=key==="Water"?"Connect a water tower to this street network.":"Connect a solar array or generator to this street network.";
      add(o,"No "+key.toLowerCase(),fix);
    }
  }
  return [...issues].map(([title,sites])=>({title,sites}));
}
