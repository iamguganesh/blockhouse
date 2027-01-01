// Two entry-level posts per office. Skilled seats require completed study.
// Keep the same quota across named, census and intercity hires.
export const graduate = p => !!(p.diploma || p.degree);
export const entrySeats = o => o.type === "company" ? 2 : Infinity;
export function eligible(o,p,used=(o.trainees||0)+(o.localTrainees||0)+(o.visitingTrainees||0)){
  return graduate(p) || used < entrySeats(o);
}
