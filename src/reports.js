import { inspectPlots, zoneNames, zoneDemand } from "./zone.js";
import { seats } from "./stories.js";
import { requirement } from "./progression.js";

export function report(s, pressure = zoneDemand(s)) {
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
    crops += o.harvest || 0;
    orders += o.produceNeed || 0;
    supplied += (o.produceNeed || 0) * (o.localShare || 0);
  }
  if (s.peak >= 500 || crops)
    add(
      "Produce · kg/day",
      orders,
      crops,
      "Connect staffed farms to shops",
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
    "Place a clinic near homes",
    "clinic",
    s.healthShort,
  );
  add(
    "School seats",
    students + (s.schoolShort || 0),
    schools,
    "Build a school near families",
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
  const high = rows.find((r) => r.tip && !r.locked);
  const demand = Object.entries(pressure)
    .filter(([k]) => k !== "apartment")
    .sort((a, b) => b[1] - a[1]);
  const advice = !roads
    ? "Connect a local road to the highway"
    : blocked
      ? groups[0].reason
      : !power.max
        ? "Connect a solar array"
        : !water.max
          ? "Connect a water tower"
          : s.satisfaction < 40
            ? "Raise satisfaction above 40%"
            : busy
              ? "Upgrade overloaded roads or add transit"
              : high?.tip ||
                (c.seeking > 0 && c.unemployment > 15
                  ? "Zone more workplaces"
                  : demand[0][1] > 65
                    ? "Zone more " +
                      zoneNames[demand[0][0]].toLowerCase() +
                      " land"
                    : "Capacity looks healthy");
  return { rows, groups, plots, blocked, advice, demand, busy, roads, backlog };
}

const format = (n) => n.toLocaleString();
export function reportView(data, page) {
  const bar = (label, value, ratio, color, tip = "") =>
    `<article><label>${label}<b>${value}</b></label><span class="track"><i style="width:${Math.min(100, Math.round(ratio * 100))}%;background:${color}"></i></span>${tip ? "<small>" + tip + "</small>" : ""}</article>`;
  const colors = {
    house: "#129668",
    store: "#2687c3",
    factory: "#e9a320",
    farm: "#91ae27",
    company: "#8962c9",
  };
  let body = "";
  if (page === 0) {
    body =
      "<strong>Zone demand</strong>" +
      data.demand
        .map(([kind, n]) =>
          bar(zoneNames[kind], n + "%", n / 100, colors[kind]),
        )
        .join("") +
      "<small>" +
      data.busy +
      " of " +
      data.roads +
      " streets overloaded · " +
      format(data.backlog) +
      " kg awaiting pickup</small>";
  } else if (page === 1) {
    body =
      "<strong>Demand / capacity</strong>" +
      data.rows
        .map((r) =>
          bar(
            r.name,
            format(r.need) + " / " + format(r.max),
            r.ratio,
            r.locked
              ? "#98a6aa"
              : r.short || r.ratio > 1
                ? "#c54d35"
                : r.ratio >= 0.85
                  ? "#df9227"
                  : "#169477",
            r.tip,
          ),
        )
        .join("");
  } else {
    body =
      "<strong>" +
      data.blocked +
      " waiting · " +
      (data.plots - data.blocked) +
      " eligible</strong>" +
      (data.groups.length
        ? data.groups
            .map(
              ({ kind, reason, plots }, i) =>
                `<article><button data-find="${i}">Locate</button><b>${zoneNames[kind]} · ${plots.length}</b><small>${reason || "Ready · builds in turn while time runs"}</small></article>`,
            )
            .join("")
        : "<small>No unbuilt lots. Use Zones beside a connected street.</small>");
  }
  return (
    "<b>City reports</b><p>" +
    data.advice +
    '</p><section class="rTabs">' +
    ["Demand", "Services", "Zones · " + data.plots]
      .map(
        (t, i) =>
          '<button data-page="' +
          i +
          '" aria-pressed="' +
          (page === i) +
          '">' +
          t +
          "</button>",
      )
      .join("") +
    "</section>" +
    body
  );
}
