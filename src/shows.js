import { receipt } from "./commerce.js";
export const venues = {
  teahouse: {
    hours: [19, 20, 21, 22, 23],
    capacity: 8,
    fee: 4,
    plays: ["Ginger chai", "Cardamom tea", "Bun butter jam", "Samosas", "Filter coffee"],
  },
  nightmarket: {
    hours: [18, 19, 20, 21, 22],
    capacity: 8,
    fee: 5,
    plays: [
      "Masala dosa",
      "Mango kulfi",
      "Chilli noodles",
      "Grilled corn",
      "Pani puri",
    ],
  },
  theatre: {
    hours: [17, 20, 22],
    capacity: 8,
    fee: 12,
    plays: ["The Glass Orchard", "A Letter at Dusk", "The Last Ferry"],
  },
  cinema: {
    hours: [14, 18, 21],
    capacity: 10,
    fee: 8,
    plays: ["Moonbound", "The Azure Coast", "Cloud Racers"],
  },
  comedy: {
    hours: [19, 21],
    capacity: 6,
    fee: 6,
    plays: ["Open Mic", "Rent Day Laughs", "The Late Set"],
  },
};
export const seatsAt = (o) =>
  venues[o.type].capacity + ((o.level || 1) - 1) * 2;
const stamp = (s) => s.day * 24 + Math.floor(s.clock);
export function showing(s, o) {
  return o.cond > 0 && o.show?.stamp === stamp(s) ? o.show : null;
}
function credit(s, o, amount) {
  o.boxOffice = (o.boxOffice || 0) + amount;
  s.showIncome = (s.showIncome || 0) + amount;
  s.money += amount;
  receipt(s, "shows", amount);
}
export function curtains(s) {
  let paid = 0;
  for (const o of s.objects) {
    const v = venues[o.type];
    if (!v || !o.cond || showing(s, o)) continue;
    const slot = v.hours.indexOf(Math.floor(s.clock));
    if (slot < 0) continue;
    const fee = v.fee + ((o.level || 1) - 1) * 2;
    o.show = {
      stamp: stamp(s),
      title: v.plays[(s.day + slot) % v.plays.length],
      audience: [],
      income: fee,
    };
    o.performances = (o.performances || 0) + 1;
    credit(s, o, fee);
    paid += fee;
  }
  return paid;
}
export function admit(s, o, p) {
  const show = showing(s, o);
  if (!show) return -1;
  const seat = show.audience.indexOf(p.id);
  if (seat >= 0) return seat;
  if (show.audience.length >= seatsAt(o)) return -1;
  show.audience.push(p.id);
  show.income += 3;
  credit(s, o, 3);
  p.mood = Math.min(20, (p.mood || 0) + 2);
  return show.audience.length - 1;
}
export function chair(o, i) {
  const cols = Math.ceil(seatsAt(o) / 2);
  if (["nightmarket","teahouse"].includes(o.type)) {
    const tables = Math.ceil(cols / 2);
    return [
      ((Math.floor(i / 2) % tables) - (tables - 1) / 2) * (5.5 / tables) +
        (i % 2 ? 0.55 : -0.55),
      i >= tables * 2 ? 1.92 : 0.68,
    ];
  }
  return [
    ((i % cols) - (cols - 1) / 2) * 0.78,
    (o.type === "comedy" ? 0.54 : 0.86) + Math.floor(i / cols) * 0.94,
  ];
}
