// Indoor actions only start after the last walk or ride finishes.
export function seeking(p) {
  return p.age>=18 && !p.job && !p.regionalJob && !p.campus && !p.movingIn;
}
export function indoorAction(p,b,hour) {
  if (!b || p.path?.length || p.ride || p.shopCar || p.movingIn ||
      (p.dest!==b.id && p.dest!==b)) return;
  if (b.type==="flat" && (!p.home || p.home===b.id)) {
    if (p.activity==="Checking vacancies") return p.activity;
    if (["Home","Sheltering"].includes(p.activity))
      return hour>=22 || hour<6 ? "Sleeping" : "Relaxing";
  }
  if (["school","university"].includes(b.type) && ["In class","Tutoring"].includes(p.activity)) return p.activity;
  if (b.type==="clinic" && ["Health check","Evening checkup"].includes(p.activity)) return p.activity;
  if (b.type==="company" && p.activity==="Applying for work") return p.activity;
  if (b.type==="store" && p.activity==="Shopping") return p.activity;
  if (p.activity==="Working" && p.job===b.id)
    return {company:"At the desk",factory:"On the production line",store:"Serving customers"}[b.type];
}
export function entranceProgress(m,p,action,time) {
  if (!action) {
    delete m.entry;
    return 0;
  }
  if (!m.entry || m.entry.dest!==p.dest || m.entry.start!==p.start)
    m.entry={dest:p.dest,start:p.start,at:time};
  return Math.min(1,(time-m.entry.at)/1.25);
}
