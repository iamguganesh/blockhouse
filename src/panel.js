export function renderPanel(html, actions = []) {
  document.body.classList.remove("inPage");
  const p = document.getElementById("panel");
  if (!html) delete p.dataset.catalog;
  p.hidden = !html;
  p.innerHTML = html || "";
  if (!html) return;
  const row = document.createElement("div");
  for (const [label, fn, off] of actions) {
    const b = document.createElement("button");
    b.textContent = label;
    b.disabled = !!off;
    b.onclick = fn;
    row.append(b);
  }
  p.append(row);
}
