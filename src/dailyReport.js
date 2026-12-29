import { journal, sector, revenueNames } from "./commerce.js";
const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const money = (n) => rupees.format(n || 0);
const line = (label, value) =>
  '<section class="ledger"><span>' +
  label +
  "</span><b>" +
  money(value) +
  "</b></section>";
export function dailyReport(s, selected) {
  const today = journal(s);
  const days = s.economy.days;
  const d = days.find((a) => a.day === selected) || today;
  const peak = Math.max(1, ...days.map((a) => Math.abs(a.net)));
  const bars = days
    .slice()
    .reverse()
    .map(
      (a) =>
        '<button data-day="' +
        a.day +
        '" aria-pressed="' +
        (a === d) +
        '" title="' +
        money(a.net) +
        '"><i style="height:' +
        Math.max(2, Math.round((34 * Math.abs(a.net)) / peak)) +
        "px;" +
        (a.net < 0 ? "background:#d37645;top:50%" : "bottom:50%") +
        '"></i><span>' +
        a.day +
        "</span></button>",
    )
    .join("");
  return (
    '<section class="dailyHeading"><b>' +
    (d === today
      ? "Today"
      : d.day === s.day - 1
        ? "Yesterday"
        : "Day " + d.day) +
    " · Operating balance</b><strong>" +
    money(d.net) +
    "</strong></section>" +
    '<section class="dayTotals"><span>Income<b>' +
    money(d.income) +
    "</b></span><span>Costs<b>" +
    money(d.cost) +
    "</b></span></section>" +
    '<small class="balanceTip">' +
    (d.net < 0
      ? "Running costs exceed income by " + money(-d.net) + ". Check your weekly forecast before expanding."
      : d.net > 0
        ? "Income covers running costs with " + money(d.net) + " left over."
        : "Income and running costs are equal.") +
    '</small><small>Tap a day to compare income and costs.</small><section class="dayGraph">' +
    bars +
    "</section>" +
    Object.entries(revenueNames)
      .filter(([k]) => d[k] || k === "tax")
      .map(([k, label]) =>
        line(
          label +
            (d.units?.[k] ? " · " + d.units[k].toLocaleString("en-IN") : ""),
          d[k],
        ),
      )
      .join("") +
    line("Running costs", d.operating) +
    "<small>Includes fractional rupees. Excludes construction, borrowing and rewards. Counts show purchases, cargo units and contracts.</small>"
  );
}
export function businessReport(s, o) {
  const b = o.trade?.day === s.day ? o.trade : {};
  let activity;
  switch (o.type) {
    case "store":
      activity = (b.customers || 0) + " purchases · 5% sales tax";
      break;
    case "company":
      activity =
        sector(o)[0] +
        " · " +
        (b.contracts || 0) +
        " contracts · " +
        (b.hours || 0) +
        " staff hours · Settles at 17:00";
      break;
    case "factory":
      activity =
        (b.imports || 0) +
        " imported · " +
        (b.output || 0) +
        " produced · " +
        (b.deliveries || 0) +
        " local · " +
        (b.exports || 0) +
        " exported · Dispatch 18:00";
      if (b.market) {
        const { orders, stock, local, abroad } = b.market;
        const trend = orders > stock ? "Short supply" : orders < stock ? "Surplus" : "Balanced";
        activity += `<br><b>${trend}</b> · ${orders} local orders for ${stock} goods
          <br>Local price ${money(local)} · Export price ${money(abroad)}
          <br>Export fee · 2.5% of export sales`;
      }
      break;
    case "farm":
      activity = Math.round(b.deliveries || 0) + " kg sent to shops";
      break;
    default:
      return "";
  }
  const issue = !o.connected
    ? "Needs road access, water and power"
    : o.abandoned || !o.cond
      ? "Production stopped"
      : !(o.staff || o.localStaff)
        ? "Needs workers"
        : "";
  return (
    '<section class="tradeToday"><b>Today · ' +
    money(b.gross) +
    " sales</b><small>" +
    activity +
    "</small><small>City share " +
    money(b.city) +
    (issue ? " · " + issue : "") +
    "</small></section>"
  );
}
