import { active, radius } from "./noise.js";
import { box2 } from "./config.js";
import { riverZ } from "./river.js";
import { tiles } from "./land.js";
import { weekly, privateLot } from "./economy.js";

const colors = {
  flat: "#76dc94",
  store: "#59baff",
  factory: "#ffc667",
  company: "#c7a2ff",
  farm: "#b3d65c",
};
export function planningColor(mode, o) {
  if (o.type === "road") return "#83989d";
  if (mode === "Land value" && o.landValue != null)
    return o.landValue > 1 ? "#63e4bb" : o.landValue < 1 ? "#ff775e" : "#ffda83";
  if (mode === "Air" && o.units && o.environment) {
    const impact = o.environment.air || 0;
    return impact >= 10 ? "#ff634a" : impact > 0 ? "#ffbe5f" : "#68dfb8";
  }
  if (mode === "Air" && o.type === "factory") return "#cf98ff";
  if (mode === "Jobs" && (o.jobs || ["company","store","factory","farm"].includes(o.type))) {
    if (!o.connected || o.abandoned || !o.cond || !o.jobs) return "#ff725d";
    return (o.staff || 0) + (o.localStaff || 0) + (o.visitingStaff||0) < o.jobs ? "#69e9be" : "#ffc767";
  }
  return "#465965";
}

export function citymap(jump, showReports, trips, population) {
  const block = document.createElement("aside");
  block.id = "district";
  block.innerHTML = `
 <canvas width="480" height="312" aria-label="Navigate city"></canvas>
 <section><button id="layer">Districts</button><button id="expand" aria-label="Expand map">⛶</button></section>
 <small></small>`;
  document.body.append(block);
  const canvas = block.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  const demand = document.createElement("button");
  demand.id = "pulse";
  demand.innerHTML =
    '<strong></strong><b title="Citizen satisfaction"></b><section>Demand</section>';
  for (const [i, c] of Object.values(colors).entries())
    demand.lastChild.insertAdjacentHTML(
      "beforeend",
      '<span style="--color:' + c + '">' + "<i></i></span>",
    );
  demand.title =
    "Open city reports and see what to build next";
  document.body.append(demand);
  demand.onclick = showReports;
  let layer = 0,
    last = -Infinity,
    scale = 1,
    x0 = 0,
    z0 = 0;
  const modes = ["Districts", "Traffic", "Utilities", "Walking", "Noise", "Land value", "Air", "Jobs"];

  const guide=document.createElement("small");
  guide.textContent="Use Districts to see how each area is used. Jobs highlights workplaces with open positions. Unemployment counts residents without work. Use Live trips to follow people on their way to work or shops.";
  guide.style.display="none";
  block.append(guide);
  const picker = document.createElement("select");
  picker.setAttribute("aria-label", "Planning layer");
  for (const name of modes) picker.add(new Option(name, name));
  block.querySelector("#layer").replaceWith(picker);
  picker.add(new Option("Map guide…","guide"));
  picker.add(new Option("Live trips…","trips"));
  picker.add(new Option("Unemployment…","population"));
  picker.add(new Option("Buy land…","land"));
  picker.onchange = () => {
    guide.style.display="none";
    if (picker.value==="guide") {
      guide.style.display="block";
      picker.selectedIndex=layer;
      block.classList.add("expanded");
      last=-Infinity;
      return;
    }
    if (picker.value==="population" || picker.value==="trips") {
      const action=picker.value==="trips"?trips:population;
      picker.selectedIndex=layer;
      block.classList.remove("expanded");
      action();
      return;
    }
    if (picker.value==="land") {
      picker.selectedIndex=layer;
      block.classList.remove("expanded");
      document.getElementById("map").click();
      return;
    }
    layer = picker.selectedIndex;
    last = -Infinity;
  };
  function expand() {
    guide.style.display="none";
    block.classList.toggle("expanded");
    last = -Infinity;
  }
  block.querySelector("#expand").onclick = expand;
  canvas.onclick = (e) => {
    guide.style.display="none";
    const b = canvas.getBoundingClientRect();
    jump(
      x0 + ((e.clientX - b.left) * 480) / b.width / scale,
      z0 + ((e.clientY - b.top) * 312) / b.height / scale,
    );
    block.classList.remove("expanded");
    last = -Infinity;
  };
  function update(now, s, pressure, target, yaw, cam, pitch) {
    if (now - last < 400) return;
    last = now;
    const expanded = block.classList.contains("expanded");
    const net = Math.round(weekly(s).net);
    const mood = demand.querySelector("b");
    mood.textContent = "☺ " + s.satisfaction + "%";
    mood.style.color =
      s.satisfaction < 40
        ? "#ff9679"
        : s.satisfaction < 60
          ? "#ffd275"
          : "#79efba";
    const output = demand.firstChild;
    output.textContent =
      (net < 0 ? "−" : "+") +
      "₹" +
      Math.abs(net).toLocaleString("en-IN") +
      " / wk";
    output.style.color = net < 0 ? "#ffad92" : "#7ef4c2";
    demand.querySelectorAll("i").forEach((el, i) => {
      const val = pressure[["house", "store", "factory", "company", "farm"][i]];
      el.style.setProperty("--pressure", val + "%");
      el.parentNode.title = ["Homes", "Shops", "Factories", "Offices", "Farms"][i] + " · " + val + "% demand";
    });
    if (!expanded && canvas.offsetWidth === 0) return;
    const owned = tiles.filter((t) => s.tiles.includes(t.id));
    const xs = owned.map((t) => t.x),
      zs = owned.map((t) => t.z);
    const minX = Math.min(...xs),
      maxX = Math.max(...xs),
      minZ = Math.min(...zs),
      maxZ = Math.max(...zs);
    scale = Math.min(480 / (maxX - minX + 48), 312 / (maxZ - minZ + 48));
    x0 = (maxX + minX) / 2 - 240 / scale;
    z0 = (maxZ + minZ) / 2 - 156 / scale;
    ctx.setTransform(scale, 0, 0, scale, -x0 * scale, -z0 * scale);
    ctx.fillStyle = "#182f38";
    ctx.fillRect(x0, z0, 480 / scale, 312 / scale);
    ctx.fillStyle = "#365851";
    for (const t of owned) ctx.fillRect(t.x - 18, t.z - 18, 36, 36);
    ctx.beginPath();
    for (let x = -265; x <= 265; x += 2) ctx.lineTo(x, riverZ(x));
    ctx.lineWidth = 12;
    ctx.strokeStyle = "#2988aa";
    ctx.stroke();
    if (layer === 4)
      for (const o of s.objects) {
        if (!active(o) && !(o.type === "factory" && o.cond && !o.abandoned))
          continue;
        const r = o.type === "factory" ? 15 : radius(o);
        const wash = ctx.createRadialGradient(o.x, o.z, 0, o.x, o.z, r);
        wash.addColorStop(0, "#ff5024ea");
        wash.addColorStop(1, "#ffb53125");
        ctx.fillStyle = wash;
        ctx.fillRect(o.x - r, o.z - r, 2 * r, 2 * r);
      }
    for (const o of s.objects) {
      if (
        o.type !== "road" &&
        !privateLot(o) &&
        !(layer === 7 && o.jobs) &&
        !["water", "solar", "park"].includes(o.type)
      )
        continue;
      const { w, d } = box2(o);
      ctx.save();
      ctx.translate(o.x, o.z);
      ctx.rotate(-o.a);
      ctx.fillStyle =
        o.type === "farm" && layer === 0
          ? "#b6dc48"
          : o.type === "road"
            ? layer === 1
              ? o.load > 100
                ? "#ff6251"
                : o.load > 60
                  ? "#ffbe5f"
                  : "#59d891"
              : "#d1dbde"
            : layer === 4 && o.units
              ? o.environment?.noise
                ? "#ff5640"
                : "#61e7ba"
              : layer === 2
                ? o.missing?.length || o.attached === false
                  ? "#ff725d"
                  : "#54dfd2"
                : colors[o.type] || "#a2bab5";
      if (layer >= 5) ctx.fillStyle = planningColor(modes[layer], o);
      ctx.fillRect(-w / 2, -d / 2, w, d);
      ctx.restore();
    }
    if (layer === 3) {
      for (const o of s.objects) {
        if (o.cond === 0 || o.highway || !["road", "path"].includes(o.type))
          continue;
        ctx.save();
        ctx.translate(o.x, o.z);
        ctx.rotate(-o.a);
        if (o.type === "path") {
          ctx.fillStyle = "#ffbc54";
          ctx.fillRect(-o.len / 2, -0.52, o.len, 1.04);
        } else {
          ctx.fillStyle = "#243e50";
          ctx.fillRect(-o.len / 2, -box2(o).d / 2, o.len, box2(o).d);
          ctx.fillStyle = "#54e3cb";
          for (const side of [-1, 1])
            ctx.fillRect(
              -o.len / 2,
              side * (o.wide ? 2.48 : 1.38) - 0.32,
              o.len,
              0.64,
            );
        }
        ctx.restore();
      }
      ctx.fillStyle = "white";
      for (const home of s.objects)
        for (const unit of home.units || [])
          for (const person of unit.family || []) {
            if (!person.path?.length || person.ride?.on) continue;
            ctx.beginPath();
            ctx.arc(person.x, person.z, 1.8 / scale, 0, 2 * Math.PI);
            ctx.fill();
          }
    }
    ctx.translate(target.x, target.z);
    ctx.rotate(-yaw);
    ctx.lineWidth = 3 / scale;
    ctx.strokeStyle = "#fff";
    const w = cam.right / cam.zoom,
      h = cam.top / cam.zoom / Math.sin(pitch);
    ctx.strokeRect(-w, -h, 2 * w, 2 * h);
    block.querySelector("small").textContent = [
      "Tap the map to move there. Districts show land use. Green homes · Blue retail · Gold industry · Lime farms · Violet offices",
      "Green flowing · Amber busy · Red overloaded",
      "Coral needs service · Aqua supplied",
      "Teal sidewalks · Gold pavement · White walkers",
      "Power & industry · Red homes affected · Green quiet",
      "Green above base value · Gold normal · Red below base. Parks raise nearby values.",
      "Homes · Green clean · Amber affected · Red high exposure · Purple factories",
      "Green has vacancies · Gold fully staffed · Red offline. Check road, water and power.",
    ][layer];
  }
  update.open = (name) => {
    picker.value = name;
    picker.onchange();
    block.classList.add("expanded");
  };
  update.mode=()=>modes[layer];
  return update;
}
