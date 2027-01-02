import { riverZ, quay } from "./river.js";
import { tiles, adjacent, buy, quoteLand, grantsLeft } from "./land.js";
import { WOODS } from "./config.js";

export function atlas(state, focus, commit) {
  const dialog = document.createElement("dialog");
  dialog.className = "atlas";
  document.body.append(dialog);
  const owned = (t) => state.tiles.includes(t.id);
  const selected = new Set();
  const money = (n) => "₹" + n.toLocaleString("en-IN");
  const grants = grantsLeft(state);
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
 <div class="map"><svg aria-hidden="true" viewBox="-198 -54 396 396">${trees + river + roads + buildings + pier}</svg></div>
 <div class="legend"><span>Owned · ${state.tiles.length}/${tiles.length}</span><span>Adjacent</span><span>Selected</span></div>
 <section></section><footer><button>View plot</button><button>Buy</button></footer>`;
  const [close, view, purchase] = dialog.querySelectorAll(
    "header button,footer button",
  );
  const map = dialog.querySelector(".map");
  function render() {
    const {total,grants:used} = quoteLand(state,selected);
    for (const t of tiles) {
      const b = map.children[t.id + 1];
      const locked=!owned(t) && !adjacent(state,t);
      b.style.opacity=locked?".45":"1";
      b.className = locked ? "locked" : owned(t) ? "owned" : selected.has(t.id) ? "chosen" : "sale";
      b.setAttribute("aria-pressed", selected.has(t.id));
      b.textContent = locked ? "·" : owned(t) ? "" : selected.has(t.id) ? "✓" : "+";
      b.title = t.name + " · " + (locked ? "Buy a neighbouring plot first" : owned(t) ? "Owned" : money(t.price));
      b.setAttribute("aria-label", b.title);
    }
    const info = owned(current) ? "Owned" : !adjacent(state,current) ? "Buy a plot sharing an edge first" : "List price " + money(current.price);
    dialog.querySelector("section").innerHTML =
      "<strong>"+current.name+" · "+info+"</strong><small>36 × 36 m · "+
      (grants ? grants+" free plot"+(grants===1?"":"s")+" left · "+used+" applied" :
        "No population requirement")+"</small>";
    purchase.textContent = !selected.size ? "Tap + to select" :
      !total ? "Claim "+selected.size+" free" :
      total > state.money ? "Short "+money(total-state.money) :
      "Buy "+selected.size+" · "+money(total);
    purchase.disabled = !selected.size || (total>0 && state.money<total);
  }
  for (const t of tiles) {
    const b = document.createElement("button");
    b.style.gridColumn = String(t.x / 36 + 6);
    b.style.gridRow = String(t.z / 36 + 2);
    map.append(b);
    b.onclick = () => {
      current = t;
      if (!owned(t) && adjacent(state,t)) {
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
