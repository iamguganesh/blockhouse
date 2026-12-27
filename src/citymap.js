import { box2 } from "./config.js";
import { riverZ } from "./river.js";
import { tiles } from "./land.js";
import { weekly, privateLot } from "./economy.js";

const colors = {
  flat: "#76dc94",
  store: "#59baff",
  factory: "#ffc667",
  company: "#c7a2ff",
};
export function citymap(jump, switchCity) {
  const block = document.createElement("aside");
  block.id = "district";
  block.innerHTML = `<button id="place"><b></b> <span>⇄</span></button>
 <canvas width="480" height="312" aria-label="Navigate city"></canvas>
 <section><button id="layer">Districts</button><button id="expand" aria-label="Expand map">⛶</button></section>
 <small></small>`;
  document.body.append(block);
  const canvas = block.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  const demand = document.createElement("button");
  demand.id = "pulse";
  demand.innerHTML = "<strong></strong><section></section>";
  for (const [i, c] of Object.values(colors).entries())
    demand.lastChild.insertAdjacentHTML(
      "beforeend",
      '<span style="--color:' + c + '">' + "RCIO"[i] + "<i></i></span>",
    );
  demand.title =
    "Weekly balance and demand · Residential, commercial, industry, offices";
  document.body.append(demand);
  demand.onclick = () => document.getElementById("money").click();
  let layer = 0,
    last = -Infinity,
    scale = 1,
    x0 = 0,
    z0 = 0;
  const modes = ["Districts", "Traffic", "Utilities"];
  block.querySelector("#place").onclick = switchCity;
  block.querySelector("#layer").onclick = (e) => {
    layer = (layer + 1) % 3;
    e.currentTarget.textContent = modes[layer];
    last = -Infinity;
  };
  function expand() {
    block.classList.toggle("expanded");
    last = -Infinity;
  }
  block.querySelector("#expand").onclick = expand;
  canvas.onclick = (e) => {
    const b = canvas.getBoundingClientRect();
    jump(
      x0 + ((e.clientX - b.left) * 480) / b.width / scale,
      z0 + ((e.clientY - b.top) * 312) / b.height / scale,
    );
    block.classList.remove("expanded");
    last = -Infinity;
  };
  return function update(now, s, pressure, target, yaw, cam, pitch) {
    if (now - last < 400) return;
    last = now;
    const expanded = block.classList.contains("expanded");
    block.querySelector("b").textContent = s.quay ? "Willow Quay" : "My town";
    block.querySelector("#place").title = s.quay
      ? "Return to your town"
      : "Play Willow Quay in a separate save";
    const net = Math.round(weekly(s).net);
    const output = demand.firstChild;
    output.textContent =
      (net < 0 ? "−" : "+") +
      "₹" +
      Math.abs(net).toLocaleString("en-IN") +
      " / wk";
    output.style.color = net < 0 ? "#ffad92" : "#7ef4c2";
    demand.querySelectorAll("i").forEach((el, i) => {
      const val = pressure[["house", "store", "factory", "company"][i]];
      el.style.setProperty("--pressure", val + "%");
      el.parentNode.title = val + "% demand";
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
    for (const o of s.objects) {
      if (
        o.type !== "road" &&
        !privateLot(o) &&
        !["water", "solar", "park"].includes(o.type)
      )
        continue;
      const { w, d } = box2(o);
      ctx.save();
      ctx.translate(o.x, o.z);
      ctx.rotate(-o.a);
      ctx.fillStyle =
        o.type === "road"
          ? layer === 1
            ? o.load > 100
              ? "#ff6251"
              : o.load > 60
                ? "#ffbe5f"
                : "#59d891"
            : "#d1dbde"
          : layer === 2
            ? o.missing?.length || o.attached === false
              ? "#ff725d"
              : "#54dfd2"
            : colors[o.type] || "#a2bab5";
      ctx.fillRect(-w / 2, -d / 2, w, d);
      ctx.restore();
    }
    ctx.translate(target.x, target.z);
    ctx.rotate(-yaw);
    ctx.lineWidth = 3 / scale;
    ctx.strokeStyle = "#fff";
    const w = cam.right / cam.zoom,
      h = cam.top / cam.zoom / Math.sin(pitch);
    ctx.strokeRect(-w, -h, 2 * w, 2 * h);
    block.querySelector("small").textContent = [
      "Green homes · Blue retail · Gold industry · Violet offices",
      "Green flowing · Amber busy · Red overloaded",
      "Coral needs service · Aqua supplied",
    ][layer];
  };
}
