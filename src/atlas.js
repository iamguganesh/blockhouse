import { riverZ, quay } from "./river.js";
import { tiles, buy } from "./land.js";
import { WOODS } from "./config.js";

export function atlas(state, focus, commit) {
  const dialog = document.createElement("dialog");
  dialog.className = "atlas";
  document.body.append(dialog);
  const owned = (t) => state.tiles.includes(t.id);
  const selected = new Set();
  const money = (n) => "₹" + n.toLocaleString("en-IN");
  const peak = state.peak || 0;
  let current = tiles[13];
  const trees = WOODS.map(
    ([x, z, r]) =>
      '<circle cx="' + x + '" cy="' + z + '" r="' + r + '" fill="#3c8057"/>',
  ).join("");
  const river =
    '<polyline fill="none" stroke="#298ba9" stroke-width="12" points="' +
    Array.from({ length: 199 }, (_, i) => {
      const x = 2 * i - 198;
      return x + "," + riverZ(x);
    }).join(" ") +
    '"/>';
  const pier =
    '<circle cx="' +
    quay.x +
    '" cy="' +
    quay.z +
    '" r="3" fill="#ffca53" stroke="#143c4b"/>';
  const roads = state.objects
    .filter((o) => o.type === "road")
    .map(
      (o) =>
        '<path transform="translate(' +
        o.x +
        " " +
        o.z +
        ") rotate(" +
        (-o.a * 180) / Math.PI +
        ')" d="M' +
        -o.len / 2 +
        " 0h" +
        o.len +
        '" stroke="#f4e6c4" stroke-width="' +
        (o.highway ? 4 : 1.7) +
        '"/>',
    )
    .join("");
  const buildings = state.objects
    .filter((o) => !o.len)
    .map(
      (o) =>
        '<circle cx="' + o.x + '" cy="' + o.z + '" r="2.3" fill="#264458"/>',
    )
    .join("");
  dialog.innerHTML = `<header><div><small>REGION MAP</small><h2>Land</h2></div><strong>${money(state.money)}</strong><button aria-label="Close">×</button></header>
 <div class="map"><svg aria-hidden="true" viewBox="-198 -54 396 252">${trees + river + roads + buildings + pier}</svg></div>
 <div class="legend"><span>Owned · ${state.tiles.length}/${tiles.length}</span><span>For sale</span><span>Locked</span></div>
 <section></section><footer><button>View plot</button><button>Buy</button></footer>`;
  const [close, view, purchase] = dialog.querySelectorAll(
    "header button,footer button",
  );
  const map = dialog.querySelector(".map");
  function render() {
    const total = [...selected].reduce((sum, i) => sum + tiles[i].price, 0);
    for (const t of tiles) {
      const b = map.children[t.id + 1];
      b.className = owned(t)
        ? "owned"
        : peak < t.need
          ? "locked"
          : selected.has(t.id)
            ? "chosen"
            : "sale";
      b.setAttribute("aria-pressed", selected.has(t.id));
      b.textContent = owned(t)
        ? ""
        : peak < t.need
          ? t.need >= 1000
            ? t.need / 1000 + "k"
            : t.need.toString()
          : selected.has(t.id)
            ? "✓"
            : "+";
      b.title =
        t.name +
        " · " +
        (owned(t)
          ? "Owned"
          : peak < t.need
            ? t.need + " residents"
            : money(t.price));
      b.setAttribute("aria-label", b.title);
    }
    const info = owned(current)
      ? "Owned"
      : peak < current.need
        ? "Unlocks at " + current.need.toLocaleString("en-IN") + " residents"
        : money(current.price);
    dialog.querySelector("section").innerHTML =
      "<strong>" +
      current.name +
      " · " +
      info +
      "</strong><small>Peak population " +
      peak +
      " · 36 × 36 m per plot</small>";
    purchase.textContent =
      total > state.money
        ? "Short " + money(total - state.money)
        : total
          ? "Buy " + selected.size + " · " + money(total)
          : "Select plots";
    purchase.disabled = !total || state.money < total;
  }
  for (const t of tiles) {
    const b = document.createElement("button");
    b.style.gridColumn = String(t.x / 36 + 6);
    b.style.gridRow = String(t.z / 36 + 2);
    map.append(b);
    b.onclick = () => {
      current = t;
      if (!owned(t) && peak >= t.need) {
        if (selected.has(t.id)) selected.delete(t.id);
        else selected.add(t.id);
      }
      render();
    };
  }
  close.onclick = () => dialog.close();
  view.onclick = () => {
    dialog.close();
    focus(current);
  };
  purchase.onclick = () => {
    if (!buy(state, selected)) return;
    const last = tiles[[...selected].at(-1)];
    dialog.close();
    commit();
    focus(last);
  };
  dialog.onclose = () => dialog.remove();
  render();
  dialog.showModal();
}
