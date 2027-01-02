import {settings,preferredGraphics} from "./settings.js";
import {renderPanel} from "./panel.js";
import {planRamp,foundation,rampSnap,endIssue,reserved,rampDepends} from "./flyover.js";
import {spanIssue,minSpan} from "./express.js";
import {dispatchExport} from "./dispatch.js";
import {trafficDemand} from "./rushHour.js";
import {sights,plants,outdoorKind} from "./tourism.js";
import {tourIcon,tourGroup} from "./tourView.js";
import {exportOffer,buyerOrder,invoice,granaryReport,siloCost,capacity as grainCapacity,operational as storageReady,localStores} from "./granary.js";
import {cropReport,dripCost,dripWater,farmStatus,summerReport} from "./farming.js";
import {rush,rushCost,urgentKinds} from "./neighborhoodEvents.js";
import {eligible} from "./qualifications.js";
import {offerHour, currentOffer, answerOffer, buybackCost, buyBack, renovationCosts} from "./ownership.js";
import {monthOf, pollsOpen, voterCount, startElection, resultCard, historyCard} from "./election.js";
import {streetScene} from "./streetScene.js";
import {curbBins,streetEvent,streetHour,eventNames} from "./streetLife.js";
import {friendsMenu,watchSave} from "./friends.js";
import { officeStyles, apartmentStyles } from "./landmarks.js";
import { tollView } from "./tollView.js";
import { plantingSites, avenues } from "./avenues.js";
import { planningView } from "./planning.js";
import { panorama } from "./panorama.js";
import { sessionState, sessionFee, sessionType, sessionHour, teaching, scheduleSession, sessionCandidates } from "./sessions.js";
import { interiorView } from "./interiors.js";
import { indoorAction, entranceProgress, seeking } from "./dailyLife.js";
import { local } from "./life.js";
import { privateLotAt, removePavers, finishes, tilePrice, fitPaver, pavingCost, tileAtPoint, snapPaver, paverArea, canPave, pavingLayer } from "./pavers.js";
import { installOptions } from "./install.js";
import { workshopStack } from "./compact.js";
import { roofLabels } from "./roofStatus.js";
import { pumpReport, pumpBuffer, odorRadius, smellCauses } from "./sewage.js";
import { sewerView } from "./sewerView.js";
import { gradeLots } from "./grading.js";
import { signIcon } from "./shopSigns.js";
import { advanceErrand } from "./errands.js";
import { estatePlan } from "./estates.js";
import { lightRoads, streetlights, lampView, patterns } from "./streetlights.js";
import { shops, walkRange, spendAt } from "./shops.js";
import { demolitionPlan, demolish, demolishGroup } from "./demolition.js";
import { lampRadius, nightLights } from "./night.js";
import {
  terrainWindow, cityWindow,
  indexPlants,
  retainModels,
  modelKey,
} from "./viewBudget.js";
import { footprintTest } from "./life.js";
import { evacuate, bunkerCapacity, isQuake } from "./bunkers.js";
import { quakeDust } from "./quakeView.js";
import { dailyReport, businessReport, retailSummary } from "./dailyReport.js";
import { toss, binLimit } from "./life.js";
import { loadSack, cargoMotion, transitVehicle } from "./models.js";
import {
  plotCount,
  plotLimit,
  wallCount,
  wallLimit,
  waiting,
  serveBurials,
} from "./capacity.js";
import { report, reportView, demandLevel, demandView, cityIssues } from "./reports.js";
import { precipitation } from "./precipitation.js";
import { neighbourhoodWalkers } from "./neighbours.js";
import {
  beds,
  leased,
  totals as censusTotals,
  changes,
} from "./census.js";
import { assess } from "./wellbeing.js";
import { curbSnap } from "./footways.js";
import { placementGhost } from "./feel/ghost.js";
import { feedback } from "./feel/feedback.js";
import { woodland } from "./trees.js";
import { skyMotion } from "./feel/atmosphere.js";
import { diorama } from "./feel/diorama.js";
import { citymap } from "./citymap.js";
import { radius, setback } from "./noise.js";
import { drainAt, readyAt, updateHarvest } from "./grid.js";
import {
  startEconomy,
  emergencyLoan,
  weekly,
  operating,
  funding,
  capitalCost, repairPrice,
  expansion,
  extend,
  privateLot,
  taxes,
  utilization,
  department,
  departments,
  policies,
} from "./economy.js";
import {
  sky,
  forecast, outlook,
  seasonIndex,
  warning,advice,announce,calendar,
  daySeconds,
  symbols,
} from "./climate.js";
import {
  quay,
  riverZ,
  halfWidth,
  bankDistance,
  ports,
  pierFee,
  ferryUnlock,
  roadToPier,
  openPier,
  ferryTrip,
} from "./river.js";
import {
  stages,
  advance,
  permits,
  tierAt,
  requirement,
  nextStage,
  collectionEnabled,
  wasteStart,
} from "./progression.js";
import { roadWeather, pavement, roadProfiles } from "./roadmesh.js";
import { tollCost, rates, tollSite } from "./tolls.js";
import { castShow } from "./models.js";
import { quote } from "./purchases.js";
import { venues, showing, curtains } from "./shows.js";
import { progress, claim } from "./goals.js";
import { festivalScene } from "./festivalScene.js";
import {
  advanceFestival,
  expense,
  budget,
  decide,
  permitUnlocks,
} from "./festivals.js";
import { ageBand } from "./miniatures.js";
import {
  modes,
  colours,
  planLine,
  newLine,
  routes,
  connectRiders,
  runLines,
} from "./transit.js";
import { transportView } from "./transportView.js";
import { seats, study } from "./stories.js";
import { roadside, roadLoads } from "./streets.js";
import { gameAudio } from "./audio.js";
import { forestIndex, plantedInWay } from "./forest.js";
import { owns, borders, tileAt } from "./land.js";
import { atlas } from "./atlas.js";
import { grain, riverView, footprints } from "./scenery.js";
const pictures = import.meta.glob("./icons/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const icons = Object.fromEntries(
  Object.entries(pictures).map(([path, url]) => [
    path.split("/").pop().split(".")[0],
    url,
  ]),
);
icons.sewer=new URL("./sewer.svg",import.meta.url).href;
icons.generator=new URL("./generator.svg",import.meta.url).href;
for(const t of ["busstop","busstand","metro","rail"]){
  const rail=t==="metro" || t==="rail";
  const color={busstop:"#e59b32",busstand:"#198873",metro:"#377ab0",rail:"#bb4d37"}[t];
  icons[t]="data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <path fill="#779596" d="m2 51 30-8 30 8-30 9z"/>
    <rect x="11" y="10" width="42" height="40" rx="8" fill="${color}"/>
    <rect x="15" y="17" width="34" height="18" rx="3" fill="#234257"/>
    <path d="M16 39h32M32 17v18" stroke="white" stroke-width="2"/>
    <path d="M16 44h7m18 0h7" stroke="#fff5b7" stroke-width="4"/>
    <path d="${rail?"M22 49l-6 8m26-8 6 8M24 9l8-6 8 6":"M19 48v6m26-6v6"}" stroke="#264153" stroke-width="4" fill="none"/></svg>`);
}
icons.bin = new URL("./bin.svg", import.meta.url).href;
icons.teahouse = new URL("./teahouse.svg", import.meta.url).href;
icons.nightmarket = new URL("./nightmarket.svg", import.meta.url).href;
for(const type of Object.keys({...plants,...sights})) icons[type]=tourIcon(type);
icons.granary=new URL("./granary.svg",import.meta.url).href;
icons.farm = new URL("./farm.svg", import.meta.url).href;
import {
  activeIncident,
  assigned,
  invalidateRoutes,
  responseOption,
  schedule,
  serviceStep,
  tripStatus,
  baseStatus,
  recyclerFor,
  vehicleName,
  units,
} from "./dispatch.js";
import { familyWealth, experience } from "./family.js";
import { ledger } from "./banking.js";
import { serviceVehicle } from "./models.js";
import {
  utilities,
  resourceFor,
  totals,
  publicBuildings,
  landfillLimit,
} from "./utilities.js";
import {
  offers,
  slots,
  accept,
  rescue,
  protections,
  hire,
  staffing,
  respond,
  milestones as milestonesList,
} from "./civic.js";
import { elevation } from "./roads.js";
import { highwayTraffic } from "./highway.js";
import {
  guidedPoint,
  planStreets,
  snap,
  accessRoute,
  network,
} from "./roads.js";
import {
  rememberBuild,
  undo,
  refundable,
  wishes,
  nextRequest,
  requester,
  nearby,
} from "./progress.js";
import { shuttle, vanPose } from "./community.js";
import { assignCars, drive } from "./traffic.js";
import {
  footprintsOverlap as hit,
  frontage, infill,
  plantingGaps,
  suggestedParcel,
  marquee,
  nearestCell,
  selection,
  lots,
} from "./frontage.js";
import {
  zoneDemand,
  cancelZone,
  refundFor,
  showCells,
  growZones,
  inspectPlots,
  previewLots,
  zoneMarks,
  drawZones,
} from "./zone.js";
import { batch, gesture } from "./models.js";
import {
  people,
  activePeople,
  homes,
  facility,
  settle,
  routines,
  resolveVisits,
  walk,
  event,
  blocked,
  contains,
} from "./life.js";
import { person } from "./models.js";
import * as THREE from "three";
import { ITEMS, surfaces, unlocks, price, label, height, box2, WOODS } from "./config.js";
import { model, glowMats, car, treeSeason, iceVendor } from "./models.js";
import {
  occupancy,
  applications,
  setRent,
  announceRent,
  raisedRent,
  leaveChance,
  nextMonthDay,
  linked,
  make,
  createCity,
  load,
  save,
  demand,
  tick,
} from "./sim.js";
const $ = (id) => document.getElementById(id);
import { regionalWorkers, shareServices, townName, regionalHour, switchTown, foundingCost, regionalUnlock } from "./region.js";
function newTown() {
  const s = createCity();

  if (
    navigator.deviceMemory <= 4 ||
    navigator.hardwareConcurrency <= 4 ||
    matchMedia("(pointer:coarse)").matches
  )
    s.graphics = "low";
  return s;
}
const sound = gameAudio();
const visiting=!!window.blockhouseVisit;
let state = window.blockhouseVisit || load() || newTown(),
  speed = 1,
  sel = null,
  build = null;
if(visiting) state.graphics="low";
else state.graphics=preferredGraphics() || state.graphics;
startEconomy(state);
for (const l of state.lines || []) l.capital ??= planLine(state, l.ids).cost;
settle(state);
const renderer = new THREE.WebGLRenderer({
  antialias: state.graphics !== "low",
  powerPreference: "default",
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.domElement.id="cityCanvas";
document.body.prepend(renderer.domElement);
const badges = roofLabels();
const scene = new THREE.Scene(),
  cam = new THREE.OrthographicCamera(),
  target = new THREE.Vector3();
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const feel = feedback({ scene, terrain: height, play: sound.play, reduced });
const lens = diorama();
const film = panorama(scene,reduced);
const preview = placementGhost(
  scene,
  (spec) =>
    batch(model({ ...spec, id: "ghost", cond: 100, level: spec.level || 1 })),
  height,
);
let hover = null;
function canPreview() {
  return (
    build &&
    ITEMS[build.type] &&
    !build.original &&
    !build.cells &&
    !build.signalTool &&
    !build.tollTool &&
    !build.lineTool &&
    !ITEMS[build.type].line &&
    ![
      "tree",
      "lamp",
      "busstop",
      "busstand",
      "gate",
      "circle",
      "bridge",
      "flat",
      "store",
      "factory",
      "company",
    ].includes(build.type)
  );
}
function previewMotion() {
  const atMark = build && mark.visible;
  const candidate =
    canPreview() &&
    (atMark ? build : hover?.owner === build ? hover.spec : null);
  const shape = preview.show(
    candidate,
    atMark ? mark.material.color : hover?.color,
  );
  return (
    shape ||
    (atMark
      ? {
          object: mark,
          x: mark.position.x,
          z: mark.position.z,
          a: mark.rotation.y,
        }
      : streetGhost)
  );
}
function footprint(o) {
  return { x: o.x, z: o.z, y: height(o.x, o.z), a: o.a || 0, ...box2(o) };
}
function animatePlacement(o, privateBuild = false) {
  const foot = footprint(o);
  feel.placed(
    [foot],
    privateBuild ? "build" : o.type === "road" ? "road" : "build",
  );
  if (
    [
      "road",
      "path",
      "tree",
      "lamp",
      "bench",
      "fence",
      "circle",
      "bridge",
      "park",
      "busstop",
    ].includes(o.type)
  )
    return;
  const root = world.children[state.objects.indexOf(o)];
  if (root) feel.attach(o.id, root, foot, privateBuild ? 1.65 : 1.15);
}
const snowSky = new THREE.Color(0xf7fbff),
  clearSky = new THREE.Color(0xd5e6ff),
  daySun = new THREE.Color(0xffefda);
const hemi = new THREE.HemisphereLight(0xe1f4ff, 0x726349, 1.6),
  sun = new THREE.DirectionalLight(0xffedd3, 2);
sun.position.set(-12, 24, 14);
sun.castShadow = true;
const shadowSize=matchMedia("(pointer: coarse)").matches ? 1024 : 2048;
sun.shadow.mapSize.set(shadowSize,shadowSize);
sun.shadow.bias = -0.00018;
sun.shadow.normalBias = 0.035;
Object.assign(sun.shadow.camera, {
  left: -34,
  right: 34,
  top: 34,
  bottom: -34,
});
scene.add(hemi, sun);
const inside = (list, x, z, pad) =>
  list.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + pad);
const lg = new THREE.PlaneGeometry(448, 496, 448, 496);
lg.translate(0, -126, 0);
lg.rotateX(-Math.PI / 2);
{
  const p = lg.attributes.position,
    cols = [],
    c = new THREE.Color(),
    riverGrass = new THREE.Color(0x48785a),
    sand = new THREE.Color(0xd9c692);
  for (let i = 0; i < p.count; i++) {
    // Bend complete grid rows along the channel. Both detail levels keep
    // the exact same bank vertices at rows 40 and 52.
    const x = p.getX(i),
      row = p.getZ(i);
    const weight = 1 - THREE.MathUtils.smoothstep(Math.abs(row - 46), 7, 30);
    const z = row + (riverZ(x) - 46) * weight;
    p.setZ(i, z);
    const bank = bankDistance(x, z);
    p.setY(i, bank < 0 ? Math.max(-3, bank * 1.5) : height(x, z));
    c.set(
      inside(WOODS, x, z, 1) ? 0x405939 : p.getY(i) > 4 ? 0x818363 : 0x809460,
    ).offsetHSL(
      Math.sin(x * 0.31 + z * 0.17) * 0.012,
      0,
      Math.sin(x * 1.7) * Math.sin(z * 2.3) * 0.025 +
        Math.sin(x * 0.23) * Math.sin(z * 0.29) * 0.042 +
        Math.sin(x * 0.093 - z * 0.073) * 0.028,
    );
    // Cooler, denser grass in the river valley, grading to dry uplands.
    if (bank < 15) c.lerp(riverGrass, 0.46 * (1-THREE.MathUtils.smoothstep(bank,2,15)));
    if (bank < 2) c.lerp(sand, 1 - THREE.MathUtils.smoothstep(bank, 0, 2));
    cols.push(c.r, c.g, c.b);
  }
  lg.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  lg.computeVertexNormals();
}
const showTerrain = terrainWindow(lg, 448, 496);
const grass = grain();
grass.repeat.set(14, 11);
const land = new THREE.Mesh(
  lg,
  new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 1,
    map: grass,
  }),
);
land.receiveShadow = true;
const world = new THREE.Group();
const selectCity=cityWindow(scene,box2);
import {winterCover} from "./winter.js";
let plowing=false;
const visibleStreets=[];
const visibleShows=[], visibleFarms=[];
const carBounds=new THREE.Sphere(new THREE.Vector3(),5);
const incident=streetScene(scene);
const cloudVeil=document.createElement("div");
cloudVeil.style.cssText="position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse 39% 20% at 9% 24%,#f8fcffac,transparent),radial-gradient(ellipse 28% 13% at 32% 19%,#ffffff85,transparent),radial-gradient(ellipse 43% 19% at 87% 70%,#e5f0fca3,transparent),radial-gradient(ellipse 25% 11% at 68% 76%,#fcfeff82,transparent)";
document.body.append(cloudVeil);
const overviewMode=()=>!film.active && cam.zoom<=.34;
function carInView(c){
  if(overviewMode()) return false;
  if(!lastView || film.active) return true;
  carBounds.center.set(c.x,height(c.x,c.z)+(c.lift||0),c.z);
  return view.intersectsSphere(carBounds);
}
const grade = gradeLots(scene, grass, lg);
const showPipes = sewerView(scene);
const plantAvenues=avenues(scene);
const collectors = tollView(scene);
const renderLamps = lampView(scene, model({type:"lamp",x:0,z:0,a:0}));
const transport = transportView(scene);
let lines = [],
  trackingLine = null,
  viewLine = null;
function resetLines() {
  lines = routes(state);
  transport.reset(state, lines);
  connectRiders(state, lines, active);
}
scene.add(land, world, sun.target);
const waterway = riverView(scene),
  pools = nightLights(scene),
  shadowBases = footprints(scene);
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const foliage = [];
let lastView = null,
  cleared = new Set();
const view = new THREE.Frustum(),
  viewMatrix = new THREE.Matrix4();
let blockedPlant;
function groundCover() {
  const surfaces=state.objects.concat((state.pavers||[]).map(q=>({...q,lotW:1,lotD:1})));
  // The ramp deck is procedural and has no lot in the saved city.
  for (const path of through.net().ramps)
    for (let i=0;i<path.length;i+=2)
      surfaces.push({x:path[i].x,z:path[i].z,a:0,lotW:2.5,lotD:2.5});
  cleared=clearance(surfaces);
  blockedPlant=footprintTest(surfaces,0.25);
  lastView=null;
}
function trimFoliage(now) {
  const viewpoint=film.active ? film.camera : cam;
  const pixels=innerHeight*cam.zoom/(2*cam.top);
  const margin=cam.zoom>=.7 ? 1 : 3.5;
  const detail=film.active || (!!build && !linearTool()) || demolishing || updateAtlas.mode()!=="Districts";
  const low = state.graphics === "low" || (!film.active && pixels<12);
  if (
    lastView && lastView.detail===detail && lastView.film===film.active && (!film.active || now-lastView.now<130) &&
    lastView.low === low &&
    lastView.yaw === yaw &&
    lastView.pitch === pitch &&
    lastView.zoom === cam.zoom &&
    Math.hypot(lastView.x - target.x, lastView.z - target.z) < margin*.8
  )
    return;
  lastView = { detail, low, yaw, pitch, film:film.active, now, zoom: cam.zoom, x: target.x, z: target.z };
  viewpoint.updateMatrixWorld();
  view.setFromProjectionMatrix(
    viewMatrix.multiplyMatrices(viewpoint.projectionMatrix, viewpoint.matrixWorldInverse),
  );
  const density=overviewMode()?Math.min(pixels,6):world.children.length>160?Math.min(pixels,cam.zoom*23):pixels;
  selectCity(world.children,view,detail?Infinity:density,film.active,margin);
  grade.select();
  updateVisibleLots();
  showTerrain(view, low, !film.active && pixels<5);
  for (const f of foliage) {
    f.select ??= indexPlants(f);
    f.setDistant?.(!film.active && pixels<10);
    if(!film.active && pixels<9 && f.m.userData.groundCover) f.m.visible=false;
    else f.select(view, cleared, low && cam.zoom < 0.6, blockedPlant);
  }
}
function updateVisibleLots() {
  visibleShows.length=0;
  visibleFarms.length=0;
  visibleStreets.length=0;
  const origin=film.active?film.camera.position:target;

  for (const g of world.children) {
    const d2 = (g.position.x - origin.x) ** 2 + (g.position.z - origin.z) ** 2;

    if (!g.visible) continue;
    const far = film.active ? d2>3600 : d2 > 625 || cam.zoom < 0.65 || state.graphics === "low";
    if (far !== g.userData.far) {
      g.userData.far = far;
      g.traverse((m) => {
        if (
          m.isMesh &&
          !m.userData.own &&
          !m.userData.load &&
          !m.userData.essential
        )
          m.visible =
            !far ||
            (!m.userData.small &&
              Math.max(m.scale.x, m.scale.y, m.scale.z) > 0.65);
      });
    }
    if(g.userData.clearSnow){
      if((film.active || cam.zoom>=.52) && d2<3600){
        visibleStreets.push(g);
        if(!plowing) g.userData.clearSnow(0,false);
      }
      else g.userData.clearSnow(0,false);
    }
    if(g.userData.field){
      if((film.active || cam.zoom>=.65) && d2<1225) visibleFarms.push(g);
      else g.userData.field(g.userData.owner,state.clock,false);
    }
    if(g.userData.animateShow) {
      if(d2<1225) visibleShows.push(g);
      else g.userData.animateShow(false,0);
    }
  }
}
function scatter(geo, color, spots, lift, sx, sy) {
  const m = new THREE.InstancedMesh(
      geo,
      new THREE.MeshStandardMaterial({ color, roughness: 1 }),
      spots.length,
    ),
    d = new THREE.Object3D();
  spots.forEach(([x, z, k], i) => {
    d.position.set(x, height(x, z) + lift * k, z);
    d.rotation.y = i * 2.4;
    d.scale.set(sx * k, sy * k, sx * k);
    d.updateMatrix();
    m.setMatrixAt(i, d.matrix);
    m.setColorAt(
      i,
      new THREE.Color().setHSL(
        0.19 + 0.07 * Math.sin(i),
        0.36,
        0.81 + 0.17 * Math.sin(17 * i),
      ),
    );
  });
  m.computeBoundingSphere();
  foliage.push({ m, spots, source: m.instanceMatrix.array.slice() });
  m.userData.groundCover = sy < 1;
  m.castShadow = sy > 1;
  m.receiveShadow = true;
  scene.add(m);
}
const free = (x, z) =>
  bankDistance(x, z) > 1 &&
  !state.objects.some(
    (o) => (o.highway || o.feeder) && contains(o, { x, z }, 1),
  ) &&
  Math.abs(z + 51) > 4;
const woods = [];
for (const [a, b, r] of WOODS)
  for (let i = 0; i < r * r * 0.8; i++) {
    const t = rnd() * 7,
      q = Math.sqrt(rnd()) * r,
      x = a + Math.cos(t) * q,
      z = b + Math.sin(t) * q;
    if (free(x, z)) woods.push([x, z, 0.7 + rnd() * 0.7]);
  }
for (let i = 0; i < 2000; i++) {
  const x = rnd() * 380 - 190,
    z = -61 - rnd() * 25;
  if (free(x, z)) woods.push([x, z, 0.66 + 1.25 * rnd()]);
}
// Append southern woodland after the legacy stands to preserve clearing IDs.
for (let i = 0; i < 850; i++) {
  const x = rnd()*390-195, z = 199+rnd()*145;
  if (free(x,z) && Math.cos(x/19)+Math.sin(z/12)>0.45)
    woods.push([x,z,0.8+rnd()*0.9]);
}
const clearance = forestIndex(woods);
for (const stand of woodland(woods,height,reduced)) {
  foliage.push(stand);
  scene.add(stand.m);
}
const shade = new THREE.InstancedMesh(
  new THREE.CircleGeometry(1, 9).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({
    color: 0x173e32,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  }),
  woods.length,
);
woods.forEach(([x, z, k], i) => {
  const d = new THREE.Object3D();
  d.position.set(x, height(x, z) + 0.05, z);
  d.scale.set(k * 1.12, 1, k * 0.95);
  d.rotation.z = Math.atan2(height(x + 1, z) - height(x - 1, z), 2);
  d.rotation.x = -Math.atan2(height(x, z + 1) - height(x, z - 1), 2);
  d.updateMatrix();
  shade.setMatrixAt(i, d.matrix);
});
shade.computeBoundingSphere();
foliage.push({
  m: shade,
  spots: woods,
  source: shade.instanceMatrix.array.slice(),
});
scene.add(shade);
const tufts = (n, keep) => {
  const a = [];
  while (a.length < n) {
    const x = rnd() * 396 - 198,
      z = rnd() * 396 - 54;
    if (keep(x, z)) a.push([x, z, 0.6 + rnd() * 0.8]);
  }
  return a;
};
const open = (x, z) => free(x, z) && Math.hypot(x, z) > 12;
scatter(
  new THREE.ConeGeometry(0.5, 1, 5),
  0x79a94f,
  tufts(9900, open),
  0.15,
  0.25,
  0.35,
);
scatter(
  new THREE.IcosahedronGeometry(0.5, 0),
  0xf3e3a0,
  tufts(3000, open),
  0.12,
  0.2,
  0.2,
);
scatter(
  new THREE.IcosahedronGeometry(0.5, 0),
  0x9a958c,
  tufts(440, open),
  0.1,
  0.8,
  0.5,
);
const reeds = [],
  rocks = [],
  petals = [];
for (let i = 0; i < 900; i++) {
  const x = rnd() * 360 - 180;
  if (Math.abs(x - quay.x) < 2) continue;
  const spot = [
    x,
    riverZ(x) + (i % 2 ? 1 : -1) * (halfWidth + rnd() * 0.7),
    0.55 + rnd() * 0.63,
  ];
  if (Math.sin(x * 0.78) > 0) reeds.push(spot);
  else if (i % 3 === 0) rocks.push(spot);
}
for (const [x, z, k] of tufts(300, open))
  for (let i = 0; i < 12; i++)
    petals.push([x + rnd() * 2, z + rnd() * 1.5, k * rnd() + 0.48]);
scatter(new THREE.ConeGeometry(0.5, 1, 5), 0x648933, reeds, 0.23, 0.2, 0.76);
scatter(
  new THREE.IcosahedronGeometry(0.5, 0),
  0x918c79,
  rocks,
  0.14,
  0.6,
  0.48,
);
scatter(
  new THREE.IcosahedronGeometry(0.5, 0),
  0xffcf79,
  petals,
  0.17,
  0.14,
  0.15,
);
const brake = new THREE.MeshBasicMaterial({ color: 0xff3524 });
const fleet = new Map();
let active = [],
  residents = [],
  byId,
  properties;
const streetAlert=document.createElement("button");
streetAlert.id="streetAlert";
streetAlert.hidden=true;
document.body.append(streetAlert);
function locateStreet(road){
  close();
  target.set(road.x,0,road.z);
  zoom(1.5/cam.zoom);
  showMark(road,0xffac42);
  clearTimeout(locateStreet.timer);
  locateStreet.timer=setTimeout(()=>{
    if(!sel && !build && !demolishing && mark.material.color.getHex()===0xffac42)
      mark.visible=false;
  },3500);
}
function updateRoads() {
  const net = through.net();
  const event=streetEvent(state);
  incident(event);
  const flood=!event && state.objects.find(o=>o.type==="road" && o.flooded);
  streetAlert.hidden=(!event && !flood) || visiting;
  if(flood){
    streetAlert.textContent="Flood · "+(tileAt(flood.x,flood.z)?.name || "Town")+" · Show";
    streetAlert.onclick=()=>locateStreet(flood);
  }
  if(event){
    const {road,end,kind}=event;
    const remaining=Math.ceil(end-state.day*24-state.clock);
    const district=tileAt(road.x,road.z)?.name || "Town";
    streetAlert.textContent=eventNames[kind]+" · "+district+" · "+remaining+"h · Show";
    streetAlert.onclick=()=>locateStreet(road);
  }
  net.slowSite=["drain","pothole"].includes(event?.kind)?event.road:null;
  net.closure=event?.kind==="works" ? event.road : null;
  net.busy = roadLoads(
    state.objects,
    state.census.population,
    Math.floor(state.clock),
    state.day,
  );
  net.express = state.objects.filter(o=>o.type==="road" && o.surface==="express" && o.cond);
}
let pressure,
  pierLinked = false;
let hasStreet = false;
function sync() {
  badges.sync(world.children);
  hasStreet =
    !!state.awards?.lease ||
    [...linked(state)].some(
      (o) =>
        o.type === "road" &&
        !o.fixed &&
        !o.feeder &&
        !o.highway &&
        !o.ring &&
        !o.bridge,
    );
  residents = people(state);
  censusTotals(state);
  updateRoads();
  active = activePeople(state);
  const peak = state.peak || 0;
  const reward = advance(state, state.census.population);
  updateFestival();
  staffing(state, residents);
  censusTotals(state);
  assess(state);
  updateHarvest(state);
  pressure = zoneDemand(state);
  respond(state);
  const earned = cityUnlocks.filter(
    (item) => peak < item.unlock && state.peak >= item.unlock,
  );
  if (
    earned.length &&
    [educationDesk, transportDesk, utilityDesk, entertainmentDesk].includes(
      screen,
    )
  )
    screen();
  if (earned.length && $("panel").dataset.catalog) {
    const category = $("panel").dataset.catalog;
    [...$("bar").children].find((b) => b.textContent === category)?.click();
  }
  if (reward.bonus) {
    const banner = $("celebrate");
    banner.textContent =
      "★ " +
      reward.earned.map((m) => m.name).join(" · ") +
      "  +" +
      cash(reward.bonus);
    banner.hidden = false;
    clearTimeout(banner.timer);
    banner.timer = setTimeout(() => (banner.hidden = true), 5200);
    save(state);
  } else if (earned.length)
    note("Unlocked · " + earned.map((m) => m.special).join(" · "));
  byId = new Map(residents.map((p) => [p.id, p]));
  properties = new Map(
    state.objects.map((o, i) => [
      o.id,
      {
        o,
        root: world.children[i],
        base: world.children[i].children[0]?.position.y || 0,
        updateLoad: world.children[i].userData.updateLoad,
      },
    ]),
  );
  assignCars(state);
  invalidateRoutes(state);
  schedule(state);
  for (const [id, m] of fleet)
    if (!state.vehicles[id]) {
      scene.remove(m);
      fleet.delete(id);
    }
  for (const c of Object.values(state.vehicles)) {
    if (!fleet.has(c.id)) {
      const m = new THREE.Group();
      m.userData.tail = car(
        m,
        0,
        0,
        [0x33b49d, 0xd04a35, 0x3f6f9c, 0xf2b84b, 0xf3e7cd, 0x73924f, 0x974658][
          c.id % 7
        ],
        0,
        c.id,
      );
      for (const lamp of m.userData.tail) lamp.userData.normal = lamp.material;
      fleet.set(c.id, m);
      scene.add(m);
    }
  }
}
const serviceModels = new Map();
let tracking = null;
const streamGeometry = new THREE.BufferGeometry();
const jet = new THREE.Line(
  streamGeometry,
  new THREE.LineBasicMaterial({ color: 0xa6eaff }),
);
scene.add(jet);
let cartModel;
function renderDispatch(dt) {
  if (state.cart && !cartModel) {
    cartModel = iceVendor(false);
    scene.add(cartModel);
  }
  if (cartModel) {
    const cart = state.cart;
    cartModel.visible = !!cart && carInView(cart);
    if (cart) {
      cartModel.position.set(cart.x, height(cart.x, cart.z) + 0.21, cart.z);
      cartModel.rotation.y = cart.a;
    }
  }
  const resolved = serviceStep(state, dt, through.net());
  const trips = state.trips || [];
  jet.visible = false;
  for (const [t, m] of serviceModels)
    if (!trips.includes(t)) {
      scene.remove(m);
      for (const light of m.userData.lamps) light.material.dispose();
      serviceModels.delete(t);
      if (tracking === t) close();
      if(t.grainExport && t.done){
        const bill=properties.get(t.mill)?.o?.lastExport;
        if(bill?.id===t.id) note("Grain delivered · +"+cash(bill.net)+" after fees"+
          (bill.penalty?" · Late charge "+cash(bill.penalty):""));
      }
    }
  for (const t of trips) {
    let m = serviceModels.get(t);
    if (!m) {
      m = serviceVehicle(
        t.kind,
        properties.get(t.base)?.o.type === "recycling",
      );
      scene.add(m);
      serviceModels.set(t, m);
    }
    m.visible = !t.queued && (tracking===t || carInView(t));
    if(!m.visible && tracking!==t) continue;
    m.position.set(
      t.x,
      height(t.x, t.z) + (t.onRamp ? 0.25 : 0.16) + (t.lift || 0),
      t.z,
    );
    const dx = Math.sin(t.angle) * 0.45,
      dz = Math.cos(t.angle) * 0.45;
    m.rotation.order = "YXZ";
    const slope = (x, z) =>
      height(x, z) + elevation(state.objects, { x, z }, t.angle);
    m.rotation.x = Math.atan2(
      slope(t.x - dx, t.z - dz) -
        slope(t.x + dx, t.z + dz) -
        (t.grade || 0) * 0.9,
      0.9,
    );
    m.rotation.y = t.angle;
    const { lamps, lift, crew } = m.userData;
    lamps.forEach(
      (lamp, i) => (lamp.visible = Math.floor(motionTime * 3.2 + i) % 2 === 0),
    );
    const working = t.wait > 0 && !t.returning;
    const site = properties.get(t.to)?.o;
    loadSack(
      m,
      working && t.kind === "waste" && site?.type === "bin" ? site : null,
      t,
    );
    lift.visible = working && t.kind === "waste";
    lift.rotation.x = 1.9 * Math.sin(t.wait * 1.63);
    crew.visible = working;
    if (working) {
      const b = properties.get(t.to)?.o;
      if (b) {
        const a = Math.atan2(b.x - t.x, b.z - t.z) - t.angle;
        crew.position.set(
          Math.sin(a) * 1.4,
          t.kind === "icecream" ? 1 + 0.09 * Math.sin(t.wait * 4) : 0,
          Math.cos(a) * 1.4,
        );
        if (t.kind === "firehouse") {
          const end = new THREE.Vector3(b.x, height(b.x, b.z) + 1.8, b.z);
          const start = m.position.clone();
          start.y += 1.18;
          const mid = start.clone().lerp(end, 0.5);
          mid.y += 2;
          jet.geometry.setFromPoints(
            new THREE.QuadraticBezierCurve3(start, mid, end).getPoints(16),
          );
          jet.frustumCulled = false;
          jet.visible = true;
        }
      }
    }
    if (t.kind === "freight") cargoMotion(m, t, properties.get(t.mill)?.o);
    if (tracking === t) {
      target.x = t.x;
      target.z = t.z;
      $("panel").firstChild.textContent = tripStatus(state, t);
    }
  }
  if (screen === fleetDesk && !resolved) {
    const row = $("panel").lastElementChild;
    trips.forEach((t, i) => {
      const button = row.children[i],
        text = tripStatus(state, t);
      if (button && button.textContent !== text) button.textContent = text;
    });
  }
  if (resolved) {
    assess(state);
    save(state);
    hud();
    if (screen) screen();
    else if (sel && !$("rent") && !$("panel").querySelector("[data-submenu]"))
      refresh();
  }
}
function watchTrip(t) {
  close();
  tracking = t;
  if(t.kind==="commuter"){cam.zoom=1.7;zoom(1);}
  panel(tripStatus(state, t), [
    ["Fleet", fleetDesk],
    ...(t.kind === "hearse" ? [["Deaths", () => deathReport()]] : []),
    ["Stop", close],
  ]);
}
function quakeStatus(e) {
  const plan = e.evacuation ?? evacuate(state);
  if (!plan) return "";
  return plan.inside + " inside · " + plan.traveling + " on the way · " +
    plan.outside + " without a place<br>Aftershock at midnight · " +
    (e.crew ? "Rescue crew on site" : "Crews reduce risk outside");
}
function bunkerDesk() {
  close();
  screen = bunkerDesk;
  const bunkers = state.objects.filter(o => o.type === "shelter");
  const e = activeIncident(state);
  const active = isQuake(e);
  const status = active ? quakeStatus(e) : "";
  const total = bunkers.reduce((n, o) => n + bunkerCapacity(o), 0);
  const result = state.lastQuake;
  const unlock = needed("shelter");
  panel(
    "<b>Earthquake bunkers</b><strong>" + total.toLocaleString() + " places</strong>" +
    (unlock ? "<small>Unlock at " + unlock.toLocaleString() + " residents.</small>" : "") +
    "<small>Place entrances beside local streets. Each level adds 120 places. Residents need a connected route of 26 m or less and time to reach the entrance.</small>" +
    (active ? "<blockquote>" + status + "</blockquote>" : "") +
    (result ? "<small>Last earthquake · Day " + result.day + "<br>" +
      result.exposed + " at risk · " + result.sheltered + " sheltered<br>" +
      result.survivors + " survived · " + result.deaths + " deaths</small>" : ""),
    [
      ["Build bunker", () => placeService("shelter"), !!unlock],
      ...bunkers.map((o, i) => {
        const cap = bunkerCapacity(o);
        const reserved = (active ? e.evacuation.trips : [])
          .reduce((n, t) => n + (t.site === o.id ? t.count : 0), 0);
        return ["Locate " + (i + 1) + " · " + (cap ? reserved + "/" + cap +
          (reserved === cap ? " full" : " reserved") : "Repair needed"), () => focus(o)];
      }),
      ["City desk", cityDesk],
      ["Close", close],
    ],
  );
}
function emergencyActions() {
  const e = activeIncident(state);
  if (!e || e.safe || e.crew) return [];
  const trip = assigned(state);
  const option = responseOption(state);
  const cost = units[e.service] ? option?.price : e.loss / 4;
  const actions = [];
  if (trip) actions.push(["Follow " + units[e.service], () => watchTrip(trip)]);
  else if (cost != null)
    actions.push([
      (units[e.service] ? "Send " + units[e.service] : "Send help") +
        (cost ? " " + cash(cost) : ""),
      () => {
        if (rescue(state)) {
          save(state);
          hud();
          if (screen) screen();
        }
      },
      cost > state.money,
    ]);
  else actions.push(["Roads", () => $("bar").children[1].click()]);
  if (e.service === "security" && !e.warned)
    actions.push([
      "Warn neighbours",
      () => {
        e.warned = true;
        save(state);
        hud();
        if (screen) screen();
      },
    ]);
  return actions;
}
let heardIncident;
function alertCard() {
  const card = $("incident"),
    e = activeIncident(state);
  card.hidden = true;
  if (!e || e.safe || e.dismissed) return;
  const b = properties.get(e.target)?.o;
  if (!b) return;
  if (heardIncident !== e) {
    sound.play("alert");
    heardIncident = e;
  }
  card.hidden = false;
  const trip = assigned(state);
  const theft = e.service === "security";
  const witness = e.witness || "A neighbour";
  const text = isQuake(e) ? quakeStatus(e) : trip
    ? units[e.service] + (trip.wait ? " on scene" : " dispatched")
    : units[e.service] && !responseOption(state)
      ? "No route · Connect a street to the scene"
      : theft
        ? e.warned
          ? "Neighbours alerted · Potential loss halved"
          : witness +
            " reported " +
            ["a forced lock", "a stolen bag", "someone breaking in"][e.day % 3]
        : "Help needed before midnight";
  card.innerHTML = `<b>${e.risk} · ${label(b)}</b><small>${text}</small>`;
  for (const [title, fn, off] of [
    ["Locate", () => focus(b)],
    ...(isQuake(e) ? [["Bunkers", () => {
      e.dismissed = true;
      card.hidden = true;
      bunkerDesk();
    }]] : []),
    ...emergencyActions(),
    [
      "×",
      () => {
        e.dismissed = true;
        save(state);
        alertCard();
      },
    ],
  ]) {
    const button = document.createElement("button");
    button.textContent = title;
    button.onclick = fn;
    button.disabled = !!off;
    if (title === "×") button.setAttribute("aria-label", "Dismiss alert");
    card.append(button);
  }
}
function bankPanel(bank, page = 0) {
  close();
  screen = () => bankPanel(bank, page);
  const rows = ledger(state, bank);
  const sum = rows.reduce((n, a) => n + a.savings, 0);
  page = Math.min(page, Math.max(0, Math.ceil(rows.length / 8) - 1));
  const visible = rows.slice(page * 8, page * 8 + 8);
  panel(
    `<b>${bank ? "Branch accounts" : "Household savings"}</b><strong>${cash(sum)}</strong><small>${rows.length} household${rows.length === 1 ? "" : "s"} · Daily deposits after rent and living costs</small>` +
      visible
        .map(
          (a) =>
            `<div class="ledger">${a.name} · #${a.owner}<b>${cash(a.savings)}</b><small>${!a.bank ? "Outside coverage" : a.change ? (a.change > 0 ? "+" : "") + cash(a.change) : "—"}</small></div>`,
        )
        .join(""),
    [
      ...(page ? [["Previous", () => bankPanel(bank, page - 1)]] : []),
      ...(rows.length > (page + 1) * 8
        ? [["Next", () => bankPanel(bank, page + 1)]]
        : []),
      ...(bank ? [["Branch", () => focus(bank)]] : []),
      ["Close", close],
    ],
  );
}
const errandFleet = [], cabFleet = [], schoolFleet = [];
function shoppingTraffic(dt) {
  const net=through.net();
  const riders=active.filter(p=>p.shopCar).concat(neighbourhood.riders());
  const cars=riders.map(p=>p.shopCar);
  net.shoppingCars=cars;
  let shown=0, taxis=0, shuttles=0;
  if (cars.length) {
    const traffic=[...cars,...(net.visitors || []).filter(c=>!cars.includes(c)),...(net.buses || []),...(state.trips || []),
      ...Object.values(state.vehicles).filter(c=>["Arriving","Leaving"].includes(c.status))];
    for (const p of riders) {
      const ride=p.shopCar;
      advanceErrand(p,dt,net,traffic,net.bridges);
      if (ride.cab && ride.done) state.cabTrips=(state.cabTrips||0)+1;
      const c=p.shopCar;
      if(!c || c.queued || !carInView(c)) continue;
      const pool=c.schoolBus?schoolFleet:c.cab?cabFleet:errandFleet;
      const index=c.schoolBus?shuttles++:c.cab?taxis++:shown++;
      if (!pool[index]) {
        const m=c.schoolBus?transitVehicle("Bus",0xeaa524):new THREE.Group();
        if(!c.schoolBus) car(m,0,0,c.cab?0xffbc27:[0x416f85,0xc98137,0xf4f0e3][index%3],0,c.cab?4:index%4);
        scene.add(m);
        pool.push(m);
      }
      const m=pool[index];
      m.visible=true;
      m.scale.setScalar(c.scale);
      m.rotation.set(-(c.deckPitch||0),c.angle,0,"YXZ");
      m.position.set(c.x,height(c.x,c.z)+0.13+(c.lift||0),c.z);
    }
  }
  for(let i=shuttles;i<schoolFleet.length;i++) schoolFleet[i].visible=false;
  for(let i=taxis;i<cabFleet.length;i++) cabFleet[i].visible=false;
  for(let i=shown;i<errandFleet.length;i++) errandFleet[i].visible=false;
}
function traffic(dt) {
  const net=through.net();
  drive(state, dt, net);
  for (const c of Object.values(state.vehicles)) {
    const m = fleet.get(c.id);
    m.visible = c.status!=="Away" && c.status!=="Blocked" && carInView(c);
    if (!m.visible) continue;
    const f = properties.get(c.lot);
    const blend = THREE.MathUtils.clamp(
      (3 - Math.hypot(c.x - c.bay.x, c.z - c.bay.z)) / 1.5,
      0,
      1,
    );
    const ground =
      height(c.x, c.z) +
      (c.lift ?? elevation(net.bridges, c, c.angle)) +
      (c.onRamp || (net.h && contains(net.h,c))
        ? 0.24
        : 0.12);
    m.position.set(c.x, ground + (f.base + 0.09 - ground) * blend, c.z);
    m.scale.setScalar(c.scale);
    m.rotation.y = c.angle;
    const dx = Math.sin(c.angle) * 0.6,
      dz = Math.cos(c.angle) * 0.6;
    m.children[0].rotation.x =
      (1 - blend) *
      Math.atan2(
        height(c.x - dx, c.z - dz) +
          elevation(net.bridges, { x: c.x - dx, z: c.z - dz }, c.angle) -
          height(c.x + dx, c.z + dz) -
          elevation(net.bridges, { x: c.x + dx, z: c.z + dz }, c.angle) -
          (c.grade || 0) * 1.2,
        1.2,
      );
    for (const lamp of m.userData.tail)
      lamp.material = c.braking ? brake : lamp.userData.normal;
    if (sel?.id === c.lot && m.userData.status !== c.status) refresh();
    m.userData.status = c.status;
  }
}

const mark = new THREE.Mesh(
  new THREE.BoxGeometry(1, 0.15, 1),
  new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0.55,
    depthTest: false,
  }),
);
mark.visible = false;
scene.add(mark);
scene.add(zoneMarks);
const puffs = new THREE.InstancedMesh(
  new THREE.IcosahedronGeometry(1, 1),
  new THREE.MeshLambertMaterial({
    color: 0x676969,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  }),
  240,
);
puffs.frustumCulled = false;
scene.add(puffs);
const puff = new THREE.Object3D();
let factories = [];
function smoke(time) {
  let n = 0;
  for (const o of factories) {
    if(n>=240) break;
    if(!utilization(o) || state.clock<8 || state.clock>=18 || !properties.get(o.id)?.root.visible) continue;
    const plan = o.lotW >= 5 && o.lotD >= 5 ? estatePlan(o) : null;
    const outlet = o.lotW < 2 ? workshopStack(o) : null;
    const y = properties.get(o.id).base + (outlet?.y ?? (plan ? 0.06 + 6.2*plan.scaleY : 6));
    const stackZ = outlet?.z ?? (plan?.z || 0) - 1.55 * (plan?.depth || o.lotD || 6) / 6;
    for (let i = 0; i < 12; i++) {
      const x = outlet?.x ?? (((i % 3) * 2 - 2) * (plan?.span || o.lotW || 8)) / 8,
        t = (time * 0.24 + i / 12) % 1;
      puff.position.set(
        o.x +
          x * Math.cos(o.a) +
          stackZ * Math.sin(o.a) +
          t * t * 3,
        y + t * 4,
        o.z - x * Math.sin(o.a) + stackZ * Math.cos(o.a),
      );
      puff.scale.setScalar((outlet ? 0.31 : 1) * (o.filters ? 0.26 : 0.68) * (0.45 + t));
      puff.updateMatrix();
      puffs.setMatrixAt(n++, puff.matrix);
    }
  }
  puffs.count = n;
  if (n) puffs.instanceMatrix.needsUpdate = true;
}
function draw() {
  curbBins(state);
  drawPaving();
  neighbourhood.clear();
  factories = state.objects.filter((o) => o.type === "factory");
  lastView = null;
  outline();
  waterway.rebuild(state.objects);
  pierLinked = roadToPier(linked(state));
  shadowBases(state.objects);
  drawZones(state);
  const h = state.objects.find((o) => o.highway);
  const profiles = roadProfiles(state.objects);
  const lamps = streetlights(state.objects, state.lampPattern, profiles);
  const fixtures = lamps.concat(state.objects.filter(o => o.type==="lamp" && o.cond));
  lightRoads(profiles,fixtures);
  const exits = through.rebuild(state.objects, fixtures).entries.map(j => j.x - h.x);
  groundCover();
  renderLamps(lamps);
  collectors.rebuild(state.objects);
  plantAvenues(state.streetTrees===false ? [] :
    plantingSites(state.objects,fixtures,through.net(),profiles));
  pools.invalidate(lamps);
  retainModels(world, state.objects, (o, old) => {
    const profile = profiles.get(o),
      ramps = o === h ? exits : undefined;
    const key = modelKey(o, profile, ramps);
    if (old?.userData.key === key) return old;
    const root = batch(model(o, ramps, profile), o.highway);
    root.userData.key = key;
    if(sights[o.type]) tourGroup(root,o);
    if (venues[o.type]) {
      castShow(root, o);
      root.userData.venue = o;
    }
    root.userData.property = !o.len && !o.fixed && !venues[o.type];
    return root;
  });
  grade(world.children);
  if (build?.type==="sewer" || screen===utilityDesk) showPipes(state.objects);
  if (feel.active)
    feel.rebind(
      new Map(state.objects.map((o, i) => [o.id, world.children[i]])),
    );
  sync();
  resetLines();
}
let resolutionScale = 1,
  frameSamples = 0,
  frameSeconds = 0;
function adaptResolution(seconds) {
  if (seconds <= 0 || seconds > 1 || film.active) return;
  frameSeconds += seconds;
  frameSamples++;
  if (frameSamples < 60 && (frameSamples < 10 || frameSeconds < .85)) return;
  const avg = frameSeconds / frameSamples;
  frameSamples = frameSeconds = 0;
  const targetFps =
    state.graphics === "low" ? 30 : state.graphics === "medium" ? 40 : 55;
  const next =
    avg > 1.38 / targetFps
      ? Math.max(0.64, resolutionScale - 0.12)
      : avg < 1.08 / targetFps
        ? Math.min(1, resolutionScale + 0.04)
        : resolutionScale;
  if (next !== resolutionScale) {
    resolutionScale = next;
    resize();
  }
}
function resize() {
  sun.castShadow = state.graphics !== "low";
  renderer.shadowMap.enabled = sun.castShadow;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  lastView = null;

  renderer.setPixelRatio(
    resolutionScale *
      Math.min(
        devicePixelRatio,
        Math.sqrt(
          (state.graphics === "high" ? (innerWidth<700 ? 1100000 : 2200000) : 1000000) /
            (innerWidth * innerHeight),
        ),
        state.graphics === "high"
          ? 2
          : state.graphics === "medium"
            ? 1.4
            : Math.min(1, Math.sqrt(300000 / (innerWidth * innerHeight))),
      ),
  );
  renderer.setSize(innerWidth, innerHeight);
  const h = innerWidth < 600 ? 18 : 16,
    w = (h * innerWidth) / innerHeight;
  Object.assign(cam, { left: -w, right: w, top: h, bottom: -h });
  cam.updateProjectionMatrix();
}
const updates = new WeakMap();
function updateHistory() {
  close();
  const {next,left}=warning(state);
  panel('<b>Town news</b><small>'+next.name+' begins in '+left+' days · Year '+next.year+' · Month '+next.month+' · Day 1</small><section id="townNews"></section>', [
    ["Season forecast",weatherDesk],
    ["Reports", () => cityReports()],
    ["Close", close],
  ]);
  const news = $("townNews");
  const entries = updates.get(state) || [];
  if (!entries.length) news.textContent = "No updates yet this session.";
  for (const item of entries) {
    const row = document.createElement("article");
    const when = document.createElement("small");
    when.textContent = "Day " + item.day + " · " + item.hour + ":00";
    row.append(when, item.text);
    news.append(row);
  }
}
const note = (t) => {
  const log = updates.get(state) || [];
  if (t && (log[0]?.text !== t || log[0]?.day !== state.day)) {
    log.unshift({ text: t, day: state.day, hour: String(Math.floor(state.clock)).padStart(2, "0") });
    log.length = Math.min(log.length, 16);
    updates.set(state, log);
  }
  const bubble = $("note");
  bubble.setAttribute("role", "status");
  bubble.textContent = t;
  if (t && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    bubble.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
  clearTimeout(note.t);
  note.t = setTimeout(() => ($("note").textContent = ""), 3500);
};
const cash = (n) =>
  (n < 0 ? "−" : "") + "₹" + Math.abs(n).toLocaleString("en-IN");
const wishRing = new THREE.LineLoop(
  new THREE.BufferGeometry(),
  new THREE.LineBasicMaterial({
    color: 0xffd05b,
    depthTest: false,
    transparent: true,
    opacity: 0.9,
  }),
);
wishRing.visible = false;
wishRing.renderOrder = 4;
scene.add(wishRing);
// A depth-independent halo keeps a followed traveller visible behind towers.
const tripRing=new THREE.Mesh(new THREE.RingGeometry(.45,.53,32),
  new THREE.MeshBasicMaterial({color:0xffd262,transparent:true,opacity:.9,
    depthTest:false,depthWrite:false,side:THREE.DoubleSide}));
tripRing.rotation.x=-Math.PI/2;
tripRing.renderOrder=12;
tripRing.visible=false;
scene.add(tripRing);
function highlight(home, range = 12) {
  wishRing.material.color.set(
    home.type === "solar" || home.type === "factory" || home.type === "landfill"
      ? 0xff583d
      : 0xffd05b,
  );
  if (range === 12) target.set(home.x, 0, home.z);
  const pts = Array.from({ length: 100 }, (_, i) => {
    const x = home.x + range * Math.cos((i * Math.PI) / 50),
      z = home.z + range * Math.sin((i * Math.PI) / 50);
    return new THREE.Vector3(x, height(x, z) + 0.2, z);
  });
  wishRing.geometry.dispose();
  wishRing.geometry = new THREE.BufferGeometry().setFromPoints(pts);
  wishRing.visible = true;
}
const festivalDecor = festivalScene(scene);
function updateFestival() {
  const result = advanceFestival(state, residents);
  if (result) {
    note(result);
    save(state);
  }
  festivalDecor(state);
  if ($("permitTitle") && result) festivalPanel();
}
function festivalPanel() {
  close();
  const f = state.festival;
  const last = state.lastFestival;
  if (!f) {
    if (!last) return board();
    last.read = true;
    hud();
    panel(
      "<b>" +
        last.title +
        "</b><p>" +
        last.result +
        '</p><section class="standing">' +
        last.count +
        " guests · Net " +
        cash(last.net) +
        "</section>",
      [
        ["Requests", board],
        ["Close", close],
      ],
    );
    return;
  }
  let index = 0;
  const locate = () => {
    const road = state.objects.find((o) => o.id === f.sites[index]);
    if (!road) return;
    target.set(road.x, 0, road.z);
    highlight(road, Math.min(9, road.len / 2 + 0.5));
    $("venue").textContent =
      "Street " +
      (state.objects
        .filter((o) => o.type === "road" && !o.fixed)
        .indexOf(road) +
        1) +
      " · " +
      Math.round(road.x) +
      ", " +
      Math.round(road.z);
  };
  const pending = f.status === "request";
  const choose = (id, label, options) =>
    "<label>" +
    label +
    ' <select id="' +
    id +
    '">' +
    options
      .map(
        (o, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === 1 ? "selected" : "") +
          ">" +
          o +
          " · " +
          cash(expense(f, id, i)) +
          "</option>",
      )
      .join("") +
    "</select></label>";
  const actions = [];
  const submit = (approve) => {
    if (!decide(state, f, approve, +$("safety").value, +$("publicity").value))
      return note("Check the budget or permit date");
    save(state);
    hud();
    close();
    note(approve ? "Permit issued · Net " + cash(f.net) : "Permit declined");
  };
  if (pending)
    actions.push(
      ["Approve", () => submit(true)],
      ["Decline", () => submit(false)],
    );
  if (f.sites.length > 1)
    actions.push([
      "Next street",
      () => {
        index = (index + 1) % f.sites.length;
        locate();
      },
    ]);
  actions.push(["Requests", board], ["Close", close]);
  panel(
    '<b id="permitTitle">' +
      f.title +
      "</b><strong>" +
      cash(f.fee) +
      " fee</strong><p>" +
      '<span id="festivalHost"></span>' +
      (pending ? " requests a " : " · ") +
      (f.city ? "citywide festival" : "street festival") +
      ' · <span id="venue"></span></p><small>' +
      (pending ? "Decide before " : "") +
      "Month " +
      Math.ceil(f.day / 30) +
      " · Day " +
      (((f.day - 1) % 30) + 1) +
      " · 16:00–21:00</small>" +
      (pending
        ? '<div class="permit">' +
          choose("safety", "Safety", ["Stewards", "Patrol", "Full team"]) +
          choose("publicity", "Publicity", [
            "Word of mouth",
            "Posters",
            "City ads",
          ]) +
          '</div><section class="standing" id="quote"></section>'
        : '<section class="standing">' +
          (f.status === "live"
            ? 'Live · <span id="festivalGuests">' +
              f.guests.length +
              "</span> guests"
            : "Approved") +
          " · Net " +
          cash(f.net) +
          " · Risk " +
          f.risk +
          "%</section>"),
    actions,
  );
  $("festivalHost").textContent = f.host;
  locate();
  if (pending) {
    const quote = () => {
      const b = budget(f, +$("safety").value, +$("publicity").value);
      $("quote").textContent =
        "Net " +
        cash(b.net) +
        " · Reach " +
        Math.round(b.turnout * 100) +
        "% · Crowd risk " +
        b.risk +
        "%" +
        (b.net < 0 && state.money + b.net < 0 ? " · Short of funds" : "");
      $("panel").querySelector("button").disabled =
        b.net < 0 && state.money + b.net < 0;
    };
    $("safety").onchange = $("publicity").onchange = quote;
    quote();
  }
}

function wishLocation(home) {
  return home && state.objects.find(o =>
    outdoorKind(o.type) === state.request.type && o.cond > 0 && nearby(home, o));
}
function board() {
  close();
  const source = requester(state);
  const reputation =
    '<section class="standing">♥ ' +
    (state.favours || 0) +
    " favours · +" +
    Math.min(20, (state.favours || 0) * 2) +
    "% rental interest</section>";
  if (!source) {
    const t = state.thanks;
    panel(
      "<b>Neighbourhood</b><strong>♥ " +
        (state.favours || 0) +
        "</strong><p>" +
        (t
          ? t.name +
            " enjoyed the " +
            ITEMS[t.type].name.toLowerCase() +
            ". You earned " +
            cash(t.reward) +
            "."
          : "When families move in, they’ll share ideas for the neighbourhood here.") +
        "</p>" +
        reputation,
      [["Close", close]],
    );
    return;
  }
  const { home, resident } = source,
    type = state.request.type;
  const [wish, reward] = wishes[type];
  const spot = wishLocation(home);
  const item = ITEMS[type];
  highlight(home);
  panel(
    "<b>" +
      resident.name +
      "</b><strong>+ " +
      cash(reward) +
      "</strong><blockquote>“" +
      (spot ? "Thanks for building the " + item.name.toLowerCase() + "! I’ll visit soon." : wish) +
      "”</blockquote><small>" +
      (spot
        ? "Waiting for a visit. Keep the entrance clear."
        : "Place a " +
          item.name.toLowerCase() +
          " inside the gold ring. Earn the reward on their first visit.") +
      "</small>" +
      reputation,
    [
      spot
        ? ["Show place", () => focus(spot)]
        : [
            needed(type)
              ? "🔒 " + needed(type) + " residents"
              : "Build · " + cash(quote(state, { type })),
            () => {
              close();
              highlight(home);
              build = {
                type,
                a: 0,
                group: groups.find(([, , entries]) =>
                  entries.some(([t]) => t === type),
                )[0],
              };
              bar();
              refresh();
            },
          ],
      ["Resident", () => profile(resident)],
      ["Close", close],
    ],
  );
}
function dailyIncome() {
  close();
  let selected, last;
  panel('<section id="dailyBook"></section>', [
    ["Finances", finances],
    [
      "Policies",
      () => {
        close();
        policyDesk();
      },
    ],
    ["Close", close],
  ]);
  const view = $("dailyBook");
  screen = () => {
    const d = state.economy.days?.[0];
    const stamp = [state.day, d?.income, d?.cost, selected].join("/");
    if (last === stamp) return;
    last = stamp;
    view.innerHTML = dailyReport(state, selected);
  };
  view.onclick = (event) => {
    const b = event.target.closest("[data-day]");
    if (b) {
      selected = +b.dataset.day === state.day ? undefined : +b.dataset.day;
      screen();
    }
  };
  screen();
}
function finances() {
  close();
  const f = weekly(state),
    e = state.economy;
  const row = (name, n) =>
    '<section class="ledger"><span>' +
    name +
    "</span><b>" +
    cash(Math.round(n)) +
    "</b></section>";
  panel(
    (state.money < 0
      ? "<b>⚠ Bankruptcy risk</b><small>Reduce spending or raise revenue. Construction requires available cash.</small>"
      : "") +
      (e.loanHours
        ? "<small>Emergency loan · " +
          Math.ceil(e.loanHours / 168) +
          " weeks remaining</small>"
        : "") +
      "<b>City treasury · weekly forecast</b><strong>" +
      cash(Math.round(f.net)) +
      " / week</strong>" +
      row("Property & income tax", f.tax) +
      row("Service fees", f.fees) +
      row("Infrastructure & services", -f.base) +
      row("Routes & ferry", -f.transit) +
      row("Sprawl", -f.sprawl) +
      row("Policies", -f.policy) +
      (f.repayment ? row("Loan payment", -f.repayment) : "") +
      "<small>Settled hourly · See Daily income for trade, fares and events.</small>" +
      row(
        "Transit fares this month",
        e.month.fares + (state.ferryIncome || 0),
      ) +
      retailSummary(e.days?.find(d => d.day === state.day), "Store income today") +
      row("Capital spent since adoption", e.capital) +
      (state.statements || [])
        .map((m) => row("Month " + m.month + " · operating result", m.net))
        .join(""),
    [
      ...(state.money < 0 && !e.loanHours
        ? [
            [
              "Borrow ₹5,000 · repay ₹550/wk for 10 weeks",
              () => {
                if (emergencyLoan(state)) {
                  hud();
                  save(state);
                  finances();
                }
              },
            ],
          ]
        : []),
      ["Daily income", dailyIncome],
      ["Budgets", budgets],
      ["Policies", policyDesk],
      ["Close", close],
    ],
  );
}
function applyBudget() {
  settle(state);
  sync();
  resetLines();
  hud();
  save(state);
}
function budgets() {
  const e = state.economy;
  panel(
    "<b>Service budgets</b><small>Funding scales capacity. Tax above 100% lowers satisfaction.</small>" +
      Object.entries({ ...departments, taxRate: "Tax multiplier" })
        .map(
          ([k, name]) =>
            '<label class="ledger">' +
            name +
            ' <input type="range" aria-label="' +
            name +
            '" data-key="' +
            k +
            '" min="50" max="150" step="5" value="' +
            (k === "taxRate" ? e.taxRate : e.budget[k]) +
            '"><output></output></label>',
        )
        .join("") +
      '<strong id="netFlow"></strong>',
    [
      ["Back", finances],
      ["Done", close],
    ],
  );
  for (const input of $("panel").querySelectorAll("input")) {
    input.oninput = () => {
      input.nextElementSibling.textContent = input.value + "%";
    };
    input.onchange = () => {
      const k = input.dataset.key;
      (k === "taxRate" ? e : e.budget)[k] = +input.value;
      applyBudget();
      forecastNet();
    };
    input.oninput();
  }
  function forecastNet() {
    $("netFlow").textContent = cash(Math.round(weekly(state).net)) + " / week";
  }
  forecastNet();
}
function policyDesk() {
  const e = state.economy;
  panel(
    "<b>City policies</b><small>Conservation saves 20% water. Clean air halves pollution exposure. Fees bill water ₹1/kL, power ₹0.04/kWh and waste ₹0.10/kg. Satisfaction −2.</small>",
    [
      ...Object.entries({
        fares: "Transit fares",
        fees: "Service fees",
        conservation: "Conservation",
        cleanAir: "Clean air",
      }).map(([k, title]) => {
        const obj = k in policies ? e.policies : e;
        return [
          (obj[k] ? "✓ " : "○ ") +
            title +
            (policies[k] ? " · ₹" + policies[k] + "/wk" : ""),
          () => {
            obj[k] = !obj[k];
            applyBudget();
            policyDesk();
          },
        ];
      }),
      ["Back", finances],
    ],
  );
}
$("money").onclick = finances;
function undoBuild() {
  const amount = state.lastBuild?.cost;
  const item = refundable(state);
  if (!item || !undo(state)) {
    note("Undo expired or property in use");
    close();
    return;
  }

  close();
  changed();
  note("Refunded " + cash(amount));
}
function undoOptions() {
  return refundable(state)
    ? [["Undo · " + cash(state.lastBuild.cost), undoBuild]]
    : [];
}

let previousThanks, displayedShows;
function hud() {
  displayOffer();
  displayedShows = state.showIncome;
  checkGoals();
  for (const o of state.objects)
    if (o.type === "landfill" || o.type === "graveyard") {
      const full =
        o.type === "landfill"
          ? (o.stored || 0) / landfillLimit(o)
          : plotCount(o) / plotLimit(o);
      properties.get(o.id)?.updateLoad?.(full);
      const stage = full >= 1 ? 2 : full >= 0.85 ? 1 : 0;
      if (stage > (o.capacityAlert || 0))
        note(
          label(o) +
            (stage === 2 ? " full" : " almost full") +
            " · Reports → Capacity",
        );
      o.capacityAlert = stage;
    }
  if (state.sewage?.affected && !state.odorWarning)
    note(state.sewage.nearPump ? "Pump smell · Keep stations 8 m from homes and businesses" :
      "Sewage backup · Check Services");
  state.odorWarning = !!state.sewage?.affected;
  if (waiting(state) && needed("graveyard") === 0 && !state.funeralWarning)
    note("Burials waiting · Reports → Capacity");
  state.funeralWarning = !!waiting(state);
  alertCard();
  nextRequest(state);
  const req = $("requests");
  const fest =
    state.festival || (state.lastFestival && !state.lastFestival.read);
  req.onclick = fest ? festivalPanel : board;
  req.textContent = fest
    ? state.festival
      ? "⚑ Festival"
      : "⚑ Report"
    : state.request
      ? wishLocation(requester(state)?.home) ? "♥ Visit" : "♥ Request"
      : "♥ " + (state.favours || 0);
  req.classList.toggle("active", !!state.request || !!fest);
  if (
    previousThanks !== undefined &&
    previousThanks < (state.favours || 0) &&
    state.thanks
  ) {
    note(state.thanks.name + " · Thank you! +" + cash(state.thanks.reward));
    save(state);
  }
  previousThanks = state.favours || 0;

  $("status").textContent =
    String(Math.floor(state.clock)).padStart(2, "0") +
    ":00 · " +
    (state.weather === "Clear" && sky(state.day, state.clock).phase === "Night"
      ? "☾"
      : symbols[state.weather]) +
    " " +
    sky(state.day, state.clock).season + (warning(state).ready && !warning(state).announced ? " 📣" : "") +
    " " +
    event(state);
  $("manage").classList.toggle(
    "danger",
    !!activeIncident(state) && !activeIncident(state).safe,
  );
  $("manage").textContent =
    activeIncident(state) && !activeIncident(state).safe
      ? "⚠ Town"
      : offers(state).length
        ? "Town •"
        : "Town";
  const trend = changes(state);
  const current = tierAt(state.peak),
    next =
      cityUnlocks.find((t) => t.unlock > state.peak),
    pop = $("population");
  const percent = next
    ? Math.min(100, (100 * state.census.population) / next.unlock)
    : 100;
  pop.innerHTML =
    "Pop. " +
    state.census.population.toLocaleString() +
    (next ? " / " + next.unlock.toLocaleString() : "") +
    '<progress aria-label="Next milestone" max="100" value="' +
    percent +
    '"></progress>';
  pop.title =
    current.name +
    (next ? " → " + (next.name || next.special) + " · " + next.unlock : "");
  $("trend").textContent =
    (trend.net > 0 ? "+" : "") + trend.net.toLocaleString() + "/wk";
  $("trend").style.color = trend.net < 0 ? "#ffaf95" : "#85edc7";
  $("money").classList.toggle("insolvent", state.money < 0);
  $("money").title =
    state.money < 0 ? "Bankruptcy risk · Open finances" : "Finances";
  $("money").textContent = "₹" + state.money.toLocaleString("en-IN");
  $("date").innerHTML =
    `M${Math.ceil(state.day / 30)} · D ${((state.day - 1) % 30) + 1}<small id="townTier">${current.name}</small>`;
}
const corners = (o) => {
  const { w, d } = box2(o),
    c = Math.cos(o.a),
    n = Math.sin(o.a);
  return [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ].map(([i, j]) => [
    o.x + ((i * w) / 2) * c + ((j * d) / 2) * n,
    o.z - ((i * w) / 2) * n + ((j * d) / 2) * c,
  ]);
};
function allowsJunction(o, b) {
  const special = o.type === "road" ? b : o,
    road = o.type === "road" ? o : b;
  if (road.type !== "road" || road.highway) return false;
  if (special.type === "bridge") return true;
  if (special.type !== "circle") return false;
  const { x, z } = special;
  const along = Math.max(
    -road.len / 2,
    Math.min(
      road.len / 2,
      (x - road.x) * Math.cos(road.a) - (z - road.z) * Math.sin(road.a),
    ),
  );
  return (
    Math.hypot(
      x - road.x - along * Math.cos(road.a),
      z - road.z + along * Math.sin(road.a),
    ) > 3.15
  );
}
const woodedLot = (b) => privateLot(b) && !!(b.lotW || b.deal);
const fits = (b) =>
  !b.rampIssue && !spanIssue(b,state.objects) &&
  (!(b.type==="road" || b.type==="path") || !reserved(state.objects,b)) &&
  !(b.type === "path" && state.objects.some((o) => o.highway && hit(o, b))) &&
  [
    ...corners(b),
    [b.x, b.z],
    ...Array.from({ length: Math.ceil(b.len || 0) }, (_, i) => [
      b.x + (i - b.len / 2) * Math.cos(b.a),
      b.z - (i - b.len / 2) * Math.sin(b.a),
    ]),
  ].every(
    ([x, z]) =>
      owns(state, x, z) &&
      (bankDistance(x, z) > 0.6 ||
        (["road", "path"].includes(b.type) &&
          !(Math.abs(x - quay.x) < 1.5 && Math.abs(z - quay.z) < 3))) &&
      (["road", "path"].includes(b.type) ||
        woodedLot(b) ||
        !inside(WOODS, x, z, 0)),
  ) &&
  !state.zones?.some((q) =>
    q.plots.some(([x, z, a, lotW, lotD]) =>
      hit(
        {
          type: q.investor ? q.kind : "flat",
          x,
          z,
          lotW,
          lotD,
          a: a ?? q.a ?? 0,
        },
        b,
      ),
    ),
  ) &&
  !state.objects.some(
    (o) =>
      o !== b.original && !(o.type==="bin" && o.street) &&
      !(o.type === "road" && !o.highway && !o.controlled && b.type === "gate") &&
      !(b.type === "road" && ((!b.controlled && o.type === "gate") || o.type === "tree")) &&
      !((b.type === "path" || woodedLot(b)) && o.type === "tree") &&
      !allowsJunction(o, b) &&
      !(ITEMS[o.type].line && ITEMS[b.type].line) &&
      hit(o, b),
  );
function showMark(o, color) {
  const { w, d } = box2(o);
  mark.position.set(o.x, height(o.x, o.z) + 0.3, o.z);
  mark.rotation.y = o.a;
  mark.scale.set(w, 1, d);
  mark.material.color.set(color);
  mark.visible = true;
}
let roomWatch=null, roomRenderer, roomOpen=false;
function lookInside(b,unit) {
  close();
  target.set(b.x,0,b.z);
  panel('<b>'+label(b)+'</b><small id="roomStatus"></small>',[
    ["Next room",()=>{roomWatch.page++;}],
    ["Outside",close],
  ]);
  roomWatch={building:b,unit,page:0};
}
function showInterior() {
  if(roomWatch && (!$("roomStatus") || !state.objects.includes(roomWatch.building))) {
    if ($("roomStatus")) close();
    roomWatch=null;
  }
  const b=roomWatch?.building || (follow && properties.get(follow.dest)?.o);
  if(!b || (!roomWatch && (!indoorAction(follow,b,state.clock) ||
    motionTime-(figures.get(follow)?.userData.entry?.at??motionTime)<1.25))) return false;
  roomRenderer??=interiorView();
  const unit=roomWatch?.unit || (b.units && b.units.find(u=>u.family?.includes(follow)));
  const list=(unit ? unit.family||[] : residents).filter(p=>!p.away && p.dest===b.id);
  if (!unit && state.neighbour && state.clock>=8 && state.clock<16 && b.visitingStaff)
    for (const p of regionalWorkers(state.neighbour)) if (p.regionalJob.id===b.id &&
      !state.trips?.some(t=>t.kind==="commuter" && t.to===b.id && t.morning &&
        t.riders.some(r=>r.id===p.id))) {
      list.push({...p,id:100000+Number(p.id),local:true,job:b.id,dest:b.id,
        path:[],activity:"Working",away:false});
    }
  const asleep=state.clock>=22 || state.clock<6;
  const localCount=unit ? (asleep?unit.locals:0) :
    state.clock>=8 && state.clock<(b.type==="store"?13:16)?b.localStaff:0;
  for(let i=0;i<localCount;i++) list.push({id:100+i,name:unit?"Resident "+(i+1):"Staff "+(i+1),
    age:30,dest:b.id,job:unit?null:b.id,activity:unit?"Home":"Working",local:true});
  if(b.type==="store") list.push(...neighbourhood.customers(b));
  const view=roomRenderer.frame(b,list,state.clock,motionTime,innerWidth/innerHeight,roomWatch?.page,follow);
  const status=$("roomStatus");
  if(status) {
    const caption=view.visible.map(({p,action})=>(p.name||"Customer")+" · "+action).join("   /   ") ||
      "Nobody inside right now";
    const message=(view.pages>1?"Room "+(view.page+1)+" of "+view.pages+" · ":"")+caption;
    if(status.textContent!==message) status.textContent=message;
    $("panel").querySelector("button").hidden=view.pages<2;
  }
  renderer.render(view.scene,view.cam);
  return true;
}
function panel(html, actions = []) {
  roomWatch=null;
  renderPanel(html,actions);
}
let demolishing = false, stroke=null;
const selectedSites=new Map(), brushMarks=new THREE.Group();
const brushPaint=new THREE.MeshBasicMaterial({color:0xff493b,depthTest:false,depthWrite:false,transparent:true,opacity:.62});
scene.add(brushMarks);
function clearStroke() {
  stroke=null;
  selectedSites.clear();
  brushMarks.clear();
}
function sweep(x,y) {
  const dx=x-stroke.x,dy=y-stroke.y;
  if ((!dx && !dy) || (!stroke.started && Math.hypot(dx,dy)<8)) return;
  if(stroke.tiles){
    const sample=(u,v)=>{
      ray.setFromCamera(new THREE.Vector2(u/innerWidth*2-1,1-v/innerHeight*2),cam);
      return pickTerrain(.125);
    };
    const start=sample(stroke.x,stroke.y),end=sample(x,y);
    const steps=Math.max(1,Math.ceil(start.distanceTo(end)*5));
    for(let i=stroke.started?1:0;i<=steps;i++){
      const q=renderPavers.tileAt(start.clone().lerp(end,i/steps));
      if(!q || stroke.tiles.has(q)) continue;
      stroke.tiles.add(q);
      const highlight=new THREE.Mesh(mark.geometry,brushPaint);
      highlight.position.set(q.x,height(q.x,q.z)+.14,q.z);
      highlight.rotation.y=q.a;
      brushMarks.add(highlight);
    }
    Object.assign(stroke,{started:true,x,y});
    return;
  }
  const visible=world.children.filter(g=>g.visible || g.userData.overview);
  const steps=Math.ceil(Math.hypot(dx,dy)/9);
  for(let i=stroke.started?1:0;i<=steps;i++){
    const u=stroke.x+dx*i/steps,v=stroke.y+dy*i/steps;
    ray.setFromCamera(new THREE.Vector2(u/innerWidth*2-1,1-v/innerHeight*2),cam);
    let root=ray.intersectObjects(visible,true)[0]?.object;
    while(root && root.parent!==world) root=root.parent;
    const o=root?.userData.owner;
    if(!o || selectedSites.has(o)) continue;
    const plan=demolitionPlan(state,o);
    if(plan.reason) continue;
    selectedSites.set(o,{o,plan});
    showMark(o,0xff493b);
    const highlight=mark.clone();
    highlight.material=brushPaint;
    brushMarks.add(highlight);
    mark.visible=false;
  }
  stroke={started:true,x,y};
}
function reviewStroke() {
  const list=[...selectedSites.values()];
  if(!list.length) return demolitionPanel();
  const residents=list.reduce((n,e)=>n+e.plan.residents,0);
  const plots=list.reduce((n,e)=>n+e.plan.plots.length,0);
  const roads=list.filter(e=>e.o.type==="road").length;
  const count=list.length;
  panel("<b>Clear "+count+" selected sites?</b><small>No refund. Protected sites skipped. "+
    (residents?residents+" residents will move out. ":"")+
    (roads?roads+" roads removed. Nearby services may disconnect. ":"")+
    (plots?plots+" planned lots released.":"")+"</small>",[
    ["Demolish "+count,()=>{
      if(!demolishing || selectedSites.size!==count) return;
      if(!demolishGroup(state,list)){
        demolitionPanel();
        return note("Sites changed. Select again.");
      }
      clearStroke();
      changed();
      demolitionPanel();
      note(count+" sites demolished");
    }],["Cancel",()=>demolitionPanel()],["Done",close]]);
  $("panel").querySelector("button").classList.add("confirmDemolition");
}
function close() {
  if (build?.paving) renderPavers(state);
  showPipes(null);
  clearStroke();
  demolishing = false;
  hover = null;
  preview.show(null);
  document.body.classList.remove("zoning");
  trackingLine = viewLine = null;
  transport.show();
  if(tracking?.kind==="commuter"){cam.zoom=1;zoom(1);}
  tracking = null;
  if(localFollow){localFollow=null;cam.zoom=1;zoom(1);}
  wishRing.visible = false;
  clearPlan();
  drawZones(state);
  if (follow) {
    cam.zoom = 1;
    zoom(1);
  }
  follow = screen = null;
  sel = build = null;
  mark.visible = false;
  panel();
  bar();
}
function spend(n) {
  if (!Number.isFinite(n) || n < 0 || state.money < n) {
    note(`You need ₹${n - state.money} more`);
    return false;
  }
  state.money -= n;
  state.economy.capital += n;
  return true;
}
let localFollow=null;
let floor = 0,
  follow = null,
  debug = false,
  screen = null;
function focus(o) {
  close();
  floor = 0;
  sel = o;
  target.set(o.x, 0, o.z);
  refresh();
}
function capacityDesk() {
  close();
  screen = capacityDesk;
  const sites = state.objects.filter((o) =>
    ["landfill", "graveyard", "recycling"].includes(o.type),
  );
  panel(
    "<b>Capacity</b><small>" +
      waiting(state) +
      " awaiting burial · Select a site to manage it</small>",
    [
      ...sites.map((o) => [label(o), () => focus(o)]),
      ["Garbage collection", garbageDesk],
      ["Graveyard", () => placeService("graveyard")],
      ["Close", close],
    ],
  );
  const buttons = $("panel").querySelectorAll("button");
  sites.forEach((o, i) => {
    const waste = o.type === "landfill",
      grave = o.type === "graveyard";
    buttons[i].className = "siteLoad";
    buttons[i].innerHTML =
      capacityBar(
        grave ? plotCount(o) : waste ? o.stored || 0 : o.used || 0,
        grave
          ? plotLimit(o)
          : waste
            ? landfillLimit(o)
            : Math.max(1, o.capacity),
        label(o) + (grave ? "" : " · kg" + (waste ? "" : "/day")),
      ) +
      (o.wall ? capacityBar(wallCount(o), wallLimit(o), "Wall") : "") +
      (o.cond
        ? grave || (waste && o.stored >= landfillLimit(o) && !o.emptying)
          ? ""
          : baseStatus(state, o)
        : "Repair");
  });
  lockCard(buttons[sites.length + 1], "graveyard");
}
function deathReport(page = 0) {
  close();
  screen = () => deathReport(page);
  const pending = state.pickups || [],
    log = state.deathLog || [],
    count = pending.length + log.length;
  page = Math.min(page, Math.max(0, Math.ceil(count / 6) - 1));
  const entries = [...pending, ...log].slice(page * 6, page * 6 + 6);
  const trips = new Map(
    (state.trips || [])
      .filter((t) => t.kind === "hearse")
      .map((t) => [t.caseId, t]),
  );
  const sites = state.objects.filter((o) => o.type === "graveyard" && o.cond);
  const space = sites.some((o) => plotCount(o) < plotLimit(o));
  const total = changes(state).deaths;
  const actions = [];
  if (page) actions.push(["Previous", () => deathReport(page - 1)]);
  if ((page + 1) * 6 < count)
    actions.push(["Next", () => deathReport(page + 1)]);
  actions.push(["Capacity", capacityDesk], ["Close", close]);
  panel(
    '<section id="deathReport"><b>Deaths</b><small>' +
      total +
      " in 7 days · " +
      pending.length +
      " awaiting burial</small></section>",
    actions,
  );
  const box = $("deathReport");
  if (!count)
    box.insertAdjacentHTML(
      "beforeend",
      "<small>No deaths recorded since the register opened.</small>",
    );
  for (const m of entries) {
    const t = trips.get(m.id),
      site = properties.get(m.site)?.o;
    const status = m.completed
      ? m.site
        ? "Buried · Day " + m.completed
        : "Regional burial"
      : t
        ? tripStatus(state, t)
        : !sites.length
          ? "Build or repair a graveyard"
          : !space
            ? "No free plots"
            : sites.every((o) => state.trips?.some((v) => v.base === o.id))
              ? "Waiting for hearse"
              : "Check road access";
    const card = document.createElement("article");
    const title = document.createElement("b");
    title.textContent = m.name + (m.age ? " · " + m.age : "") + " — " + m.cause;
    card.append(title);
    const details = document.createElement("small");
    details.textContent =
      "Day " +
      m.day +
      " · " +
      m.season +
      " · " +
      m.weather +
      " · Home (" +
      Math.round(m.x) +
      ", " +
      Math.round(m.z) +
      "), unit " +
      m.room;
    card.append(details);
    const controls = document.createElement("div");
    const tag = document.createElement("span");
    tag.textContent = status;
    controls.append(tag);
    function action(name, fn) {
      const b = document.createElement("button");
      b.textContent = name;
      b.onclick = fn;
      controls.append(b);
    }
    action("Locate", () => {
      const home = properties.get(m.home)?.o;
      close();
      target.set(m.x, 0, m.z);
      cam.zoom = 1.2;
      zoom(1);
      showMark(
        {
          type: "flat",
          x: m.x,
          z: m.z,
          a: home?.a || 0,
          lotW: home?.lotW,
          lotD: home?.lotD,
        },
        0xf3ae41,
      );
      panel("<b>Place of death</b><small id=deathLocation></small>", [
        ["Deaths", () => deathReport(page)],
        ...(t ? [["Follow hearse", () => watchTrip(t)]] : []),
        ["Close", close],
      ]);
      $("deathLocation").textContent = title.textContent + " · Day " + m.day;
    });
    if (t) action("Follow", () => watchTrip(t));
    else if (site) action("Graveyard", () => focus(site));
    card.append(controls);
    box.append(card);
  }
}
function followPerson(p) {
  close();
  follow=p;
  cam.zoom=3;
  zoom(1);
  panel("Following "+p.name,[["All trips",districtTrips],["Stop",close]]);
}
function districtTrips() {
  close();
  screen=districtTrips;
  const routes=Object.entries(state.districtVisits||{}).sort((a,b)=>b[1]-a[1]);
  const travelling=active.filter(p=>!p.away && (p.shopCar || p.ride || p.path?.length));
  const locals=neighbourhood.journeys();
  const runs=(state.trips||[]).filter(t=>t.kind==="commuter");
  const total=travelling.length+locals.length+runs.length;
  panel("<b class=tripList>Live trips · "+total+"</b><small>"+(total?"Choose a journey to follow it.":
    "No trips right now. Check 07:00–10:00 for work and shopping, or 16:00–19:00 for journeys home.")+
    " Zoom in for neighbourhood walks. Regional shuttles leave at 05:00 and 16:00 when residents have jobs in another town.</small>"+
    (routes.length?"<details><summary>Visits between districts</summary>"+routes.slice(0,10).map(([pair,n])=>pair+" · "+n).join("<br>")+"</details>":""),[
      ...runs.map(t=>[tripStatus(state,t),()=>watchTrip(t)]),
      ...travelling.map(p=>[p.name+" · "+doing(p),()=>followPerson(p)]),
      ...locals.map(p=>[(p.shopCar?"Car":"Walk")+" · "+label(p.goal),()=>{
        close();
        localFollow=p;
        cam.zoom=3;
        zoom(1);
        panel("To "+label(p.goal),[["All trips",districtTrips],["Stop",close]]);
      }]),
      ["Region",regionDesk],["Close",close],
    ]);
}
function demandDesk(){
  close();
  panel('<section id="reports" class="demandOnly"></section>',[["Close",close]]);
  let previous;
  screen=()=>{
    const html=demandView(pressure,state.peak||0,icons,state.satisfaction);
    if(html!==previous) $("reports").innerHTML=previous=html;
  };
  screen();
}
function cityReports(page = 3) {
  close();
  panel('<section id="reports"></section>', [
    ["All reports",reportDirectory],["Close",close]
  ]);
  function reportDirectory(){
    panel("<b>All reports</b>",[
      ["Utilities",utilityDesk],["Garbage",garbageDesk],
    ["Town news", updateHistory],
    ["Planning map", () => {
      close();
      updateAtlas.open(page === 1 ? "Utilities" : page === 2 ? "Land value" : "Jobs");
    }],
    ["Daily income", dailyIncome],
    ["Deaths", () => deathReport()],
    ["Capacity", capacityDesk],
    ["Population", populationReport],
    ["Finances", finances],
    ["Pending zones", zoningQueue, !state.zones?.some((z) => z.grid)],
    ["Back",()=>cityReports()],
  ]);
  }
  const box = $("reports"),
    cursor = new Map();
  let data, previous, issues=[];
  const render = () => {
    data = report(state, pressure, hasStreet);
    issues=cityIssues(state);
    const alerts=issues.map(({title,sites},index)=>{
      const i=(cursor.get(title)||0)%sites.length;
      const {fix,source}=sites[i];
      return `<article class="issueCard"><b>${title} · ${sites.length}</b><small>${fix}</small>
        <button data-site="${index}">Locate ${i+1}/${sites.length}</button>
        ${source?'<button data-source="'+index+'">Show pump</button>':""}
        ${sites.length>1?'<button data-next="'+index+'">Next</button>':""}</article>`;
    }).join("");
    const html = reportView(data,page,icons,page===3?alerts:"");
    if (html === previous) return;
    const expanded = box.querySelector(".starter")?.open;
    box.innerHTML = previous = html;
    const checklist = box.querySelector(".starter");
    if (expanded && checklist) checklist.open = true;
  };
  box.onclick = (e) => {
    const { guide, page: section, find, site, source, next } = e.target.dataset;
    const issue=issues[site??source??next];
    if(issue){
      const i=(cursor.get(issue.title)||0)%issue.sites.length;
      if(next!=null){cursor.set(issue.title,i+1);return render();}
      const item=issue.sites[i];
      return focus(source!=null?item.source:item.o);
    }
    if (guide === "lots" || guide === "services") {
      page = guide === "lots" ? 2 : 1;
      render();
      $("panel").scrollTop = 0;
      return;
    }
    if (guide === "store") return $("bar").querySelector('[data-group="Stores"]').click();
    if (guide === "goals") return goalPanel();
    if (guide === "locate" && data.next.target) return focus(data.next.target);
    if (guide === "waste") return garbageDesk();
    if (guide === "finances") return finances();
    if (guide === "school") return placeService("school");
    if (["solar", "water", "clinic"].includes(guide)) return placeService(guide);
    if (guide) {
      const group = guide === "road" ? "Roads" : "Zones";
      const type = guide === "house" ? "flat" : guide;
      const item = groups.find(([name]) => name === group)[2].find(([key]) => key === type);
      if (item) startCatalogBuild(group, { type, ...item[1] });
      return;
    }
    if (section != null) {
      page = Number(section);
      render();
      $("panel").scrollTop = 0;
      return;
    }
    if (find == null) return;
    const group = data.groups[find];
    const key = group.kind + group.reason;
    const i = (cursor.get(key) || 0) % group.plots.length;
    cursor.set(key, i + 1);
    const [x, z, a = 0, lotW = 5, lotD = 5] = group.plots[i];
    target.set(x, 0, z);
    showMark({ type: "flat", x, z, a, lotW, lotD }, 0xffad36);
    e.target.textContent = i + 1 + " / " + group.plots.length;
  };
  render();
  $("panel").scrollTop = 0;
  screen = render;
}
function overview(tab = "Homes") {
  close();
  const assets = state.objects.filter(
    (o) => !o.fixed && (tab === "Homes" ? o.units : !o.units),
  );
  const actions =
    tab === "People"
      ? people(state).map((p) => [
          p.name + " · " + (seeking(p)?"Seeking work · ":"") + doing(p),
          () => profile(p),
        ])
      : assets.map((o, i) => [
          label(o) +
            " " +
            (i + 1) +
            " · " +
            (o.units
              ? o.deed ? "Resident-owned" : occupancy(o).filled +
                "/" +
                o.units.length +
                " leased" +
                (o.rentNotice ? " · Rent notice" : "")
              : Math.round(o.cond) + "%"),
          () => focus(o),
        ]);
  const f = weekly(state);
  panel("<b>Town</b><strong>" + cash(Math.round(f.net)) + " / week</strong>", [
    ["Reports", () => cityReports()],
    ...["Homes", "Places", "People"].map((t) => [
      t,
      () => overview(t),
      tab === t,
    ]),
    [
      activeIncident(state)
        ? "⚠ City desk"
        : offers(state).length
          ? "City desk · Offers"
          : "City desk",
      cityDesk,
    ],
    ["Utilities", utilityDesk],
    ["Buy land", landShop],
    ["Finances", finances],
    ["Savings", () => bankPanel()],
    ["Close", close],
    ...actions,
  ]);
}
function commuterRide(p) {
  return state.trips?.find(t=>t.kind==="commuter" && t.riders.some(r=>r.id===p.id) &&
    t.homeEast===!!state.east);
}
function doing(p) {
  if (p.away && p.regionalJob) return commuterRide(p) || state.clock<8 || state.clock>=16
    ? "Regional shuttle · "+(state.clock<16?"To "+p.regionalJob.town:"Heading home")
    : "Working in "+p.regionalJob.town;
  if (p.ride) return p.activity;
  const b = state.objects.find((o) => o.id === p.dest);
  if (p.movingIn) return "Moving in";
  const action=indoorAction(p,b,state.clock);
  if(action) return action+" · "+label(b);
  if (p.shopCar?.schoolBus && b) return (p.shopCar.queued?"Waiting for school bus to ":"School bus to ")+label(b);
  if (p.shopCar?.cab && b) return (p.shopCar.queued ? "Cab booked to " : "In a cab to ") + label(b);
  if (p.shopCar && b) return (p.shopCar.queued ? "Waiting for a car to " : "Riding to ") + label(b);
  if (p.plan === "Shopping" && p.path?.length && b) return "Walking to " + label(b);
  if (p.path?.length && b)
    return "Heading to " + ITEMS[b.type].name.toLowerCase() + " · " + p.plan;
  return p.activity;
}
function familyDesk(home,u) {
  close();
  screen=()=>{
    if (!state.objects.includes(home) || !home.units.includes(u) || !u.account || !u.family?.length)
      return close();
    const a=u.account, wealth=familyWealth(home,u);
    const history=a.history||[], last=history.at(-1);
    const delta=wealth.total-(last?.total??wealth.total);
    const max=Math.max(1,wealth.total,...history.map(m=>m.total));
    const children=u.family.filter(p=>p.age<18).length;
    const adults=u.family.length-children;
    const shifts=n=>n+" workday"+(n===1?"":"s");
    const expanded=$("panel").querySelector(".familyHistory")?.open;
    const people=u.family.map(p=>{
      const xp=experience(p);
      const career=shifts(xp.days)+" · +"+cash(xp.raise)+"/day"+
        (xp.next?" · Next raise in "+shifts(xp.next-xp.days):" · Top rate");
      return "<small>"+p.name+" · "+p.age+" yr · "+(p.age<18?study(p):career)+"</small>";
    }).join("");
    panel(`<b>Family progress</b><strong>${wealth.status}</strong>
      <small>${adults} adult${adults===1?"":"s"} · ${children} ${children===1?"child":"children"} · ${home.deed?"Homeowners":"Renting"}</small>
      <section class="voteResult">
        <small>Family net worth</small><b>${cash(wealth.total)}</b>
        ${last?" · "+(delta>0?"+":"")+cash(delta)+" since day "+last.day:""}
        <small>Cash ${cash(a.cash)} · Bank ${cash(a.savings)} · Home equity ${cash(wealth.equity)}</small>
      </section>
      <small>Last payday · Income ${cash(a.income||0)} · Costs ${cash(a.costs||0)}${a.payment?" including "+cash(a.payment)+" mortgage":""}</small>
      <small>${a.bank?"Monthly interest · 0.5% on the first ₹3,000 and 1.5% above it"+(a.interestDay?" · Last payout "+cash(a.interest):""):"Open a bank so this family can earn interest."}</small>
      ${history.length?`<details class="familyHistory" ${expanded?"open":""}><summary>Wealth history · First payday each month</summary>
        ${history.slice().reverse().map(m=>`<div class="wealthRow">M${Number(m.month)} <meter min="0" max="${max}" value="${Number(m.total)}"></meter> ${cash(m.total)}</div>`).join("")}
      </details>`:""}
      ${people}`,[
      ...u.family.map(p=>[p.name,()=>profile(p)]),
      ["Home",()=>{focus(home);floor=home.units.indexOf(u);refresh();}],["Done",close]
    ]);
  };
  screen();
}
function profile(p) {
  close();
  screen = () => (people(state).includes(p) ? profile(p) : close());
  const family = homes(state).find(({ u }) => u.family?.includes(p));
  const plan = p.meetup;
  const meeting = plan && !plan.met && plan.day >= state.day &&
    (plan.day > state.day || state.clock < 18) && properties.get(plan.place)?.o;
  const friend = meeting && people(state).find(q => q.id === plan.friend);
  const friends = people(state)
    .filter((q) => q.id in p.relations)
    .map((q) => q.name + " " + p.relations[q.id]);
  panel(
    `<b>${p.name}</b> · ${p.age} yr · Health ${p.health}% · ${p.trait} · ${p.interest || ""}<p>${doing(p)}<br>${p.why || ""}</p><details><summary>Life story · ${study(p)}</summary>${p.spouseName ? "Married to " + p.spouseName + "<br>" : ""}${(p.story || []).map((e) => "Day " + e.day + " · " + e.text).join("<br>") || "Just moved in"}</details><p>Recent activities · ${
      p.history
        ?.slice(0, 3)
        .map((h) => h.action)
        .join(" → ") || "Settling in"
    }</p><p>Savings ${cash(family.u.account?.savings || 0)} · Cash ${cash(family.u.account?.cash || 0)}<br>${p.job ? "Job · " + label(properties.get(p.job).o) + "<br>" : p.regionalJob ? p.regionalJob.role+" · "+p.regionalJob.town+" · "+cash(110+(p.degree?45:p.diploma?15:0)+experience(p).raise)+"/shift after fare<br>" : seeking(p) ? "Unemployed · Seeking work<br>" : ""}Household · ${family.u.family.map((q) => q.name).join(", ")}<br>Satisfaction ${demand(state, family.o, family.u).score}% · Social mood ${p.mood}${p.lonely?" · Lonely · Seeking company":""}<br>Relationships · ${friends.join(", ") || "No contacts yet"}</p>${rentReaction(family.o, family.u)}`,
    [
      [
        p.away ? (commuterRide(p)?"Follow shuttle":"Region") : "Follow",
        () => {
          if (p.away) return commuterRide(p)?watchTrip(commuterRide(p)):regionDesk();
          close();
          follow = p;
          cam.zoom = 3.5;
          zoom(1);
          panel("Following " + p.name, [["Stop", close]]);
        },
      ],
      ...(friend ? [[
        "Meet " + friend.name + (plan.day === state.day ? " today" : " tomorrow") + " · 16:00 · " + label(meeting),
        () => focus(meeting),
      ]] : []),
      ["Family progress",()=>familyDesk(family.o,family.u)],
      ["Home", () => focus(family.o)],
      ["Close", close],
    ],
  );
}
function changed() {
  settle(state);
  serveBurials(state);
  for (const p of people(state)) {
    if (p.ride || p.shopCar) continue;
    const b = state.objects.find((o) => o.id === p.dest);
    if (
      !b ||
      (p.path?.length && !p.movingIn && !p.meeting) ||
      p.activity === "Blocked" ||
      (contains(b, p) && b.type === "flat")
    )
      delete p.dest;
  }
  routines(state);
  draw();
  save(state);
  hud();
  refresh();
}
function rentForm(o, u, apply, roomOnly = false) {
  const d = demand(state, o, u);
  panel(
    '<b>Monthly rent</b><strong id="amount">₹' +
      u.rent +
      '</strong><input aria-label="Monthly rent" id="rent" type="range" min="100" max="5000" step="50" value="' +
      u.rent +
      '"><div>Local rent ₹' +
      d.fair +
      '<span id="interest"></span></div>',
    [
      [
        "Set rent",
        () => {
          if (roomOnly && leased(u) && Number($("rent").value) > u.rent)
            return announcement(o, u);
          apply(Number($("rent").value));
        },
      ],
      ["Cancel", refresh],
    ],
  );
  const control = $("rent");
  if (roomOnly && leased(u)) {
    control.max = u.rent;
    control.insertAdjacentHTML(
      "afterend",
      "<small>Use Announce for building-wide increases next month.</small>",
    );
  }
  control.oninput = () => {
    const rent = Number(control.value);
    $("amount").textContent = "₹" + rent;
    $("interest").innerHTML = gauge(demand(state, o, { ...u, rent }).chance);
  };
  control.oninput();
}
function gauge(chance) {
  const rate =
    chance < 0.01
      ? "Rare"
      : chance < 0.09
        ? "Low"
        : chance < 0.25
          ? "Steady"
          : chance < 0.55
            ? "High"
            : "Very high";
  return (
    '<meter min="0" max="1" value="' +
    Math.sqrt(chance) +
    '"></meter> ' +
    rate +
    " demand"
  );
}
function roomTitle(o, i) {
  const n = o.roomsPerFloor || 1;
  return n === 1
    ? "Floor " + (i + 1)
    : "Floor " +
        (Math.floor(i / n) + 1) +
        (o.level > 1 || o.floors >= 10 ? " · Wing " : " · Room ") +
        ((i % n) + 1);
}
function rentReaction(o, u) {
  if (!o.rentNotice) return "";
  const { amount } = o.rentNotice;
  const next = raisedRent(u, amount);
  if (next === u.rent) return "<small>Rent stays at ₹5,000 next month.</small>";
  const risk = leaveChance(state, o, u, amount);
  const line =
    risk > 0.55
      ? "We may need to find another place."
      : risk > 0.23
        ? "Let’s check the budget before we renew."
        : "I think we can stay here.";
  return `<blockquote>₹${next} next month? ${line}</blockquote>`;
}
function announcement(o, u) {
  const max =
    5000 -
    Math.min(
      ...o.units.filter((unit) => !unit.unlisted).map((unit) => unit.rent),
    );
  const pending = o.rentNotice;
  const live = linked(state);
  const day = nextMonthDay(state);
  function finish(msg) {
    save(state);
    refresh();
    note(msg);
  }
  panel(
    `<b data-submenu>Rent announcement</b><strong id="increase"></strong>
    <blockquote>From month ${Math.ceil(day / 30)}, monthly rent in this building will rise by <span id="delta"></span> per room.</blockquote>
    <input id="rent" aria-label="Increase per room" type="range" min="50" max="${max}" step="50" value="${Math.min(max, pending?.amount || 100)}">
    <div id="preview"></div>
    <small>Includes listed vacancies. Maximum ₹5,000. Each family decides on day 30 whether to renew or move out.</small>`,
    [
      [
        pending ? "Update notice" : "Announce",
        () => {
          if (!announceRent(state, o, Number($("rent").value)))
            return refresh();
          finish("Notice posted · Month " + Math.ceil(day / 30));
        },
      ],
      ...(pending
        ? [
            [
              "Withdraw",
              () => {
                delete o.rentNotice;
                finish("Rent notice withdrawn");
              },
            ],
          ]
        : []),
      ["Back", refresh],
    ],
  );
  const control = $("rent");
  control.oninput = () => {
    const amount = Number(control.value);
    $("increase").textContent = "+₹" + amount;
    $("delta").textContent = "₹" + amount;
    const affected = o.units.filter((unit) => leased(unit) && unit.rent < 5000);
    const risk =
      affected.reduce(
        (sum, unit) => sum + leaveChance(state, o, unit, amount, live),
        0,
      ) / Math.max(1, affected.length);
    $("preview").textContent =
      roomTitle(o, floor) + " · ₹" + u.rent + " → ₹" + raisedRent(u, amount);
    if (affected.length)
      $("preview").textContent +=
        " · " +
        (risk > 0.55 ? "High" : risk > 0.23 ? "Moderate" : "Low") +
        " move-out risk";
  };
  control.oninput();
}
function renewalSummary(o) {
  const report = o.renewals;
  if (!report?.decisions.length) return "";
  const left = report.decisions.filter((d) => d.left).length;
  return `<details><summary>Month ${Math.ceil(report.day / 30)} · ${report.decisions.length - left} stayed · ${left} moved out</summary>${report.decisions.map((d) => `<small>${roomTitle(o, d.index)} · ${d.name} · ${d.left ? "Moved out" : "Stayed"}</small>`).join("")}</details>`;
}
function serviceRows(home) {
  return Object.entries(utilities)
    .filter(([type]) => type !== "recycling" || collectionEnabled(state))
    .map(([type, u]) => {
      const stats = home ? home.supplies[type] : totals(state, type);
      const need = stats.need;
      const supplied =
        home && !need ? Math.min(stats.available, u.use) : stats.received;
      const expected = home && !need ? u.use : need;
      return `<div class="utility"><span>${u.name}</span><meter min="0" max="${expected || 1}" low="${expected * 0.99}" optimum="${expected || 1}" value="${supplied}"></meter>${supplied}/${expected} ${u.unit}</div>`;
    })
    .join("");
}
function utilityDesk() {
  close();
  screen = utilityDesk;
  showPipes(state.objects);
  const water = state.sewage;
  const liters = n => Math.round(n).toLocaleString("en-IN");
  const plants = [
    { type: "water" },
    { type: "solar" },
    { type: "sewer" },

    ...unlocks.filter((o) => o.group === "Utilities"),
  ];
  panel(
    "<b>Utilities</b><strong class=utilityHeading>Served / demand</strong><small>Place plants within 7 m of a linked street.</small>" +
      serviceRows() +
      (water ? `<section class="tradeToday"><b>Sewage · ${liters(water.exported)} L/day pumped out of town</b>
        <small>${liters(water.load)} L/day incoming, including ${liters(water.runoff)} L of rain.
        Capacity ${liters(water.capacity)} L/day · ${liters(water.backlog)} L backed up.</small>
        <small>${state.objects.filter(r=>r.flooded).length} flooded roads · ${liters(water.stored)} L awaiting tankers.</small>
        <small>Teal pipes have a pump. Orange pipes need a working station and a highway link.
        ${water.affected ? water.affected+" residents affected by smell. Check pump distance and backups." : ""}</small></section>` : "") +
      (collectionEnabled(state)
        ? "<small>Connect homes to a landfill by road · Collection from 06:00</small>"
        : "<small>Garbage collection unlocks at " +
          wasteStart +
          " residents.</small>"),
    [
      ...plants.map((spec) => [
        label(spec) + " " + cash(quote(state, spec)),
        () => placeService(spec.type, spec),
      ]),
      ["Garbage collection", garbageDesk],
      ["Close", close],
    ],
  );
  $("panel").lastElementChild.classList.add("catalog");
  plants.forEach((spec, i) => {
    const key = spec.type;
    const b = $("panel").querySelectorAll("button")[i];
    b.title = b.textContent;
    b.setAttribute("aria-label", b.title);
    b.className = "tile";
    b.innerHTML =
      '<img alt="" src="' +
      (key === "sewer" ? new URL("./sewer.svg", import.meta.url).href : spec.generator
        ? new URL("./generator.svg", import.meta.url).href
        : icons[key]) +
      '"><span>' +
      cash(quote(state, spec)) +
      "</span>";
    if (key === "sewer") {
      b.classList.add("plant");
      b.insertAdjacentHTML("afterbegin","<b>Sewage pump</b>");
    }
    if (spec.regional || spec.generator) {
      b.classList.add("plant");
      b.insertAdjacentHTML(
        "afterbegin",
        "<b>" + label(spec) + "</b><i>" + (spec.generator ? 2 : 5) + "×</i>",
      );
    }
    lockCard(b, spec);
  });
  const closeButton = $("panel").lastElementChild.lastElementChild;
  closeButton.setAttribute("aria-label", "Close");
  closeButton.textContent = "×";
}
function impact(o) {
  const affected = state.objects.filter(
    (b) =>
      b.units &&
      Math.hypot(b.x - o.x, b.z - o.z) <
        (o.type === "solar" ? radius(o) : o.type === "factory" ? 24 : 18),
  );
  return (
    affected.length +
    (affected.length === 1
      ? " residential building · "
      : " residential buildings · ") +
    affected.reduce((n, b) => n + (b.population || 0), 0) +
    " residents exposed" + (setback(o) ? " · Keep homes "+setback(o)+" m away ("+
      affected.filter(b=>Math.hypot(b.x-o.x,b.z-o.z)<setback(o)).length+" too close)" : "")
  );
}
function propertyAlerts(o) {
  const issues=[];

  if (o.noiseConflict) issues.push(o.noiseConflict+" · No new tenants");
  if(o.odor) for(const cause of smellCauses(state,o)) issues.push(cause.title+" · "+cause.fix);
  if (o.missing?.includes("Water")) issues.push("No water");
  if (o.missing?.includes("Power")) issues.push("No electricity");
  return issues.length ? "<small>"+issues.join(" · ")+"</small>" : "";
}
function homeServices(o) {
  const { air, noise } = o.environment;
  return `<details><summary>Utilities${o.odor ? " · Sewage smell −"+o.odor : ""}${air ? " · Pollution −" + air : ""}${noise ? " · Noise −" + noise : ""}</summary>${serviceRows(o)}${!o.population ? "<small>Estimate for one resident</small>" : ""}</details>`;
}
function respondToOffer(q,accept) {
  const ok=answerOffer(state,q,accept);
  close();
  hud();
  if(!ok) return note("This offer is no longer available");
  if(!save(state)) return note("Could not save this decision");
  note(accept ? "Home sold · +"+cash(q.price) : "Offer declined · Rental continues");
}
function displayOffer() {
  const banner=$("homeOffer"),q=state.homeOffer;
  const offer=!visiting && q && currentOffer(state);
  banner.hidden=!offer || !!q?.later;
  if(banner.hidden) return;
  banner.querySelector("b").textContent=offer.buyer.name+" wants to buy their home";
  banner.querySelector("small").textContent=cash(q.price)+" now · Rent ends · "+(q.until-state.day*24-Math.floor(state.clock))+"h left";
  $("showOffer").onclick=()=>showOffer(q);
  $("acceptOffer").onclick=()=>respondToOffer(q,true);
  $("denyOffer").onclick=()=>respondToOffer(q,false);
}
function showOffer(q) {
  const offer=currentOffer(state);
  if(!offer || q!==state.homeOffer) {displayOffer();return note("Offer expired");}
  close();
  const {home,buyer,price}=offer;
  frameTower(home,true);
  const {w,d}=box2(home);
  highlight(home,Math.hypot(w,d)/2);
  const unit=home.units[0],a=unit.account;
  screen=()=>{
    const debt=Math.max(0,price-a.cash-a.savings);
    if (q!==state.homeOffer || !currentOffer(state)) {
      close();
      return note("This offer has closed");
    }
    panel(`<b>Home purchase</b><strong>${cash(price)}</strong>
      <small id="buyerName"></small>
      <small>Receive the full price now. Rent of ${cash(unit.rent)}/mo ends. The family will pay for upgrades. Buying back starts at ${cash(price*2)}.</small>
      ${debt ? "<small>Private mortgage · "+cash(debt)+" paid from household income</small>" : ""}`,[
      ["Accept",()=>respondToOffer(q,true)],["Deny",()=>respondToOffer(q,false)],["Later",()=>{q.later=true;displayOffer();save(state);close();note("Find this offer in Menu → Home offer");}]
    ]);
    $("buyerName").textContent=buyer.name+" wants to buy this home.";
  };
  screen();
}
function buybackPanel(o) {
  const deed=o.deed, cost=buybackCost(o);
  panel(`<b data-submenu>Buy back this home?</b><strong>${cash(cost)}</strong>
    <small>The family stays and resumes paying ${cash(deed.rent)}/mo. You can demolish separately after buying back.</small>`,[
    ["Pay "+cash(cost),()=>{
      if(!buyBack(state,o,deed,cost)) return note("Check the current price and city funds");
      close();
      hud();
      focus(o);
      note(save(state)?"Home bought back · Rental resumed":"Could not save this purchase");
    },state.money<cost],["Cancel",()=>focus(o)]
  ]);
}
function ownedPanel(o) {
  const u=o.units[0], d=o.deed, next=renovationCosts[d.stage];
  const owner=u.family.find(p=>p.id===d.buyer)||u.family[0];
  panel(`<b>Resident-owned home</b><strong>${o.satisfaction}% happy</strong>
    <small id="ownerName"></small>
    <small>Private lot · Buy back to edit paving or demolish.</small>
    <small>No rent · ${d.debt?"Mortgage left "+cash(d.debt):"Paid off"} · Household funds ${cash(u.account.cash+u.account.savings)}</small>
    <small>Renovations ${d.stage}/3 · ${next?"Next upgrade "+cash(next)+" when connected, with mortgage balance and ₹500 in reserve. At least 7 days between upgrades.":"Fully renovated"}</small>
    ${propertyAlerts(o)}${homeServices(o)}`,[
    ["Family progress",()=>familyDesk(o,u)],
    ["Look inside",()=>lookInside(o,u)],[owner.name,()=>profile(owner)],
    ["Buy back "+cash(buybackCost(o)),()=>buybackPanel(o)],["Close",close]
  ]);
  $("ownerName").textContent=owner.name+" · Purchased for "+cash(d.price)+" on day "+d.day;
}
function homePanel(o) {
  if(o.deed) return ownedPanel(o);
  floor = Math.min(floor, o.units.length - 1);
  const u = o.units[floor],
    d = demand(state, o, u),
    { filled, total, income } = occupancy(o);
  const connected = o.roadConnected ?? (!o.zoned || !!accessRoute(network(state.objects), o));
  if (o.units.every((unit) => unit.unlisted))
    return panel(
      `<b>${label(o)}</b> · ${o.units.length} ready${propertyAlerts(o)}${connected ? "" : "<small>Connect a street to the highway</small>"}`,
      [
        [
          "Set rent",
          () =>
            rentForm(o, u, (rent) => {
              for (const unit of o.units) setRent(unit, rent);
              save(state);
              refresh();
            }),
        ],
        ["More", () => propertyMenu(o)],
        ["Close", close],
      ],
    );
  const options = o.units
    .map(
      (unit, i) =>
        '<option value="' +
        i +
        '" ' +
        (floor === i ? "selected" : "") +
        ">" +
        roomTitle(o, i) +
        " · " +
        (leased(unit)
          ? "Leased"
          : unit.expected
            ? "Arriving"
            : unit.unlisted
              ? "Set rent"
              : "Vacant") +
        "</option>",
    )
    .join("");
  const status = u.unlisted
    ? "Set rent"
    : u.locals
      ? u.locals + " residents · " + o.satisfaction + "% happy"
      : u.occupied
        ? '<meter max="100" value="' +
          o.satisfaction +
          '"></meter> ' +
          o.satisfaction +
          "% happy"
        : gauge(d.chance);
  const html = `<b>${label(o)}</b><strong>${propertyStatus(o)}</strong><small>${o.population} / ${beds(o)} residents · Private rent ₹${income}/mo</small>
 <div class="summary">${filled}/${total} leased <progress value="${filled}" max="${total}"></progress> ${o.floors} ${o.floors === 1 ? "floor" : "floors"}</div>
 ${total > 1 ? `<select id="room" aria-label="Choose rental">${options}</select>` : ""}
 <div>₹${u.rent}/mo · ${connected ? status : "Connect to highway"}</div>
 <details><summary>Home details</summary><small>${o.rich ? "Guarded · Quiet · " : ""}${Math.round((24 + u.quality * 6) * Math.sqrt(((o.lotW || 5) * (o.lotD || 5)) / 25))} m² · ${["", "Bath", "Bath + kitchen", "Bath + kitchen + AC"][u.quality]} · ${Math.round(u.cond)}% condition</small>
 ${o.rentNotice && !u.unlisted ? `<div>Notice · ₹${raisedRent(u, o.rentNotice.amount)} next month</div>` : ""}
 ${state.day < u.listAfter ? "<small>Reopens tomorrow</small>" : ""}
 <small>Bins · ${o.waste || 0} kg ${u.account ? " · Savings " + cash(u.account.savings) : ""}</small>
 ${renewalSummary(o)}</details>
 ${propertyAlerts(o)}
 ${homeServices(o)}`;
  panel(html, [
    [
      u.unlisted ? "Set rent" : "Rent",
      () =>
        rentForm(
          o,
          u,
          (rent) => {
            setRent(u, rent);
            save(state);
            hud();
            refresh();
          },
          true,
        ),
    ],
    ...(state.homeOffer?.home===o.id && currentOffer(state) ? [["Home offer",()=>showOffer(state.homeOffer)]] : []),
    ["Look inside",()=>lookInside(o,u)],


    ["More", () => propertyMenu(o)],
    ["Close", close],
  ]);
  if ($("room"))
    $("room").onchange = (e) => {
      floor = Number(e.target.value);
      refresh();
    };
}
function propertyStatus(o) {
  return (
    (o.abandoned
      ? "Abandoned"
      : o.missing?.length
        ? "Needs " + o.missing.join(", ") + " · " + (o.stress || 0) + "/7 days"
        : "Serviced") +
    " · Tax " +
    cash(Math.round((taxes(o) * state.economy.taxRate) / 100)) +
    "/wk"
  );
}
// Aim along the ground plane so panning and placement still use the same camera.
function frameTower(o,menu=false) {
  const root=world.children.find(r=>r.userData.owner===o);
  if(!root) return;
  const h=new THREE.Box3().setFromObject(root).max.y-height(o.x,o.z);
  if(h<9 && !menu) return;
  const {w,d}=box2(o);
  const margin=Math.hypot(w,d);
  const room=menu ? .47 : .65;
  cam.zoom=Math.min(menu?1.28:.75,cam.top*2*room/(h*Math.cos(pitch)+margin*Math.sin(pitch)),cam.right*1.35/margin);
  zoom(1);
  const back=(h*.5*Math.cos(pitch)-(menu ? .19 : 0)*cam.top/cam.zoom)/Math.sin(pitch);
  target.set(o.x-back*Math.sin(yaw),0,o.z-back*Math.cos(yaw));
}
function towerMenu(o) {
  frameTower(o,true);
  const choices=o.type==="company"?officeStyles:apartmentStyles;
  panel("<b data-submenu>Building style</b><small>Free exterior change. Jobs, rent and residents stay the same.</small>",[
    ...choices.map(name=>[name,()=>{
      if(!state.objects.includes(o)) return close();
      o.architecture=name==="Mixed"?undefined:name;
      draw();
      if(!save(state)) note("Could not save this city");
      towerMenu(o);
    },name===(o.architecture||"Mixed")]),
    ["Back",()=>propertyMenu(o)],["Done",close]
  ]);
}
function propertyMenu(o) {
  if(o.flyover || rampDepends(state.objects,o))
    return panel("<b>"+label(o)+"</b><small>Remove the flyover ramps before moving this road.</small>",[["Back",refresh]]);
  if (o.deed) return ownedPanel(o);
  if (
    o.type === "road" &&
    state.zones?.some((q) => q.grid && q.plots.some((p) => p[5] === o.id))
  )
    return panel(
      "<b>Pending construction</b><small>Moving this road is locked during construction. Demolishing it cancels its unbuilt lots.</small>",
      [["Back", refresh]],
    );
  const u=o.units?.[floor];
  panel("<b data-submenu>" + label(o) + "</b>", [
    ...(u?.family ? [["Family progress",()=>familyDesk(o,u)],[u.family[0].name,()=>profile(u.family[0])]]:[]),
    ...(u && !u.unlisted ? [[o.rentNotice ? "Edit notice" : "Announce",
      () => announcement(o,u),!o.rentNotice && o.units.every(unit=>unit.unlisted || unit.rent>=5000)]]:[]),
    ...(refundable(state) === o ? undoOptions() : []),
    ...((o.roomsPerFloor || o.type==="company") && box2(o).w>=2 ?
      [["Building style",()=>towerMenu(o)]] : []),
    ...(o.units?.length > 1
      ? [
          [
            "Set all vacant rents",
            () =>
              rentForm(o, o.units[floor], (rent) => {
                o.units
                  .filter((u) => !leased(u))
                  .forEach((u) => setRent(u, rent));
                save(state);
                refresh();
              }),
          ],
        ]
      : []),
    [
      "Move",
      () => {
        sel = null;
        build = {
          original: o,
          lotW: o.lotW,
          lotD: o.lotD,
          wide: o.wide,
          controlled:o.controlled,
          type: o.type,
          a: o.a,
          len: o.len,
          surface: o.surface,
          roomsPerFloor: o.roomsPerFloor,
        };
        mark.visible = false;
        bar();
        refresh();
      },
    ],
    ["Back", refresh],
  ]);
}
const frame = new THREE.Group();
scene.add(frame);
const timber = new THREE.MeshLambertMaterial({ color: 0xb9783e });
const beam = new THREE.BoxGeometry();
for (const side of [-2, 2]) {
  for (const z of [-2, 2]) {
    const post = new THREE.Mesh(beam, timber);
    post.position.set(side, 0.5, z);
    post.scale.set(0.16, 1, 0.16);
    frame.add(post);
  }
  for (const y of [0.5, 1]) {
    const bar = new THREE.Mesh(beam, timber);
    bar.position.set(side, y, 0);
    bar.scale.set(0.16, 0.055, 4.2);
    const other = bar.clone();
    other.rotation.y = Math.PI / 2;
    other.position.set(0, y, side);
    frame.add(bar, other);
  }
}
const crane = new THREE.Group(),
  boom = new THREE.Group();
scene.add(crane);
crane.add(boom);
function piece(parent, color, x, y, z, w, h, d) {
  const m = new THREE.Mesh(beam, new THREE.MeshStandardMaterial({ color }));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  parent.add(m);
  return m;
}
const mast = piece(crane, 0xffb835, 0, 0, 0, 0.28, 1, 0.28);
piece(boom, 0xffb835, 1.3, 0, 0, 6.5, 0.26, 0.25);
piece(boom, 0x33546a, -1.5, 0.1, 0, 0.9, 0.77, 0.72);
piece(boom, 0xffdb88, 0.2, 0.43, 0, 0.82, 0.71, 0.61);
const cable = piece(boom, 0x374858, 3.3, 0, 0, 0.05, 1, 0.05);
const loadBlock = piece(boom, 0xd98c58, 3.3, 0, 0, 1.6, 0.5, 0.84);
const dustFront = quakeDust(scene);
const beacon = new THREE.Group();
scene.add(beacon);
const alertRing = new THREE.Mesh(
  new THREE.TorusGeometry(3.65, 0.1, 6, 44),
  new THREE.MeshBasicMaterial({
    color: 0xff5533,
    depthTest: false,
    transparent: true,
  }),
);
alertRing.rotation.x = Math.PI / 2;
alertRing.renderOrder = 6;
beacon.add(alertRing);
const warningStem = piece(beacon, 0xff5c38, 0, 2, 0, 0.42, 1.52, 0.42);
const warningDot = piece(beacon, 0xff5c38, 0, 0.8, 0, 0.42, 0.4, 0.42);
const flames = Array.from({ length: 6 }, (_, i) =>
  piece(
    beacon,
    i % 2 ? 0xff5e28 : 0xffb62b,
    Math.sin(i) * 2.15,
    0,
    Math.cos(i) * 2.15,
    0.7,
    1,
    0.7,
  ),
);
const flood = piece(beacon, 0x38b7e4, 0, 0.36, 0, 8, 0.24, 8);
flood.material.transparent = true;
flood.material.opacity = 0.72;
function emergencyMarker(time) {
  const e = activeIncident(state),
    o = properties.get(e?.target)?.o;
  dustFront(e, state.clock, reduced);
  beacon.visible = !!o && !e.safe && !isQuake(e);
  if (!beacon.visible) return;
  beacon.position.set(o.x, height(o.x, o.z) + 0.45, o.z);
  const y = (o.floors || 1) * 1.8 + 3 + Math.sin(time * 4) * 0.25;
  warningStem.position.y = y;
  warningDot.position.y = y - 1.35;
  alertRing.scale.setScalar(1 + 0.08 * Math.sin(time * 4));
  flood.visible = e.risk === "Flood";
  flood.position.y = 0.4 + 0.15 * Math.sin(time * 3);
  flames.forEach((m, i) => {
    m.visible = e.risk === "Fire";
    m.scale.y = 3 + 1.7 * Math.sin(i + time * 7);
    m.position.y = m.scale.y / 2;
  });
}
const planLayer = new THREE.Group();
scene.add(planLayer);
const ghostGeo = new THREE.BoxGeometry();
const ghostMat = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0.62,
  depthTest: false,
});
let streetGhost;
function clearPlan() {
  streetGhost = null;
  for (const m of planLayer.children) if (m.userData.own) m.geometry.dispose();
  planLayer.clear();
}
function clearSelection() {
  build.startCell = build.endCell = null;
  build.gapTap = null;
  build.paint = [];
}
function zoningQueue() {
  close();
  const waiting = (state.zones || []).filter((z) => z.grid && z.plots.length);
  const inspect = inspectPlots(state, pressure);
  const names = {
    house: "Residential",
    apartment: "Apartments",
    factory: "Industrial",
    farm: "Agriculture",
    company: "Office",
    store: "Commercial",
  };
  panel(
    "<b>Pending zones</b><small>Requires demand and a street linked to the highway, water and power.</small>",
    [
      ["Zone report", () => cityReports(2)],
      ...waiting.map((z) => [
        names[z.kind] +
          " · " +
          z.plots.length +
          " lots · " +
          pressure[z.kind] +
          "% demand · " +
          (inspect(z, z.plots[0]) || "Eligible"),
        () => {
          if (!z.plots.length) return zoningQueue();
          const [x, y, a, lotW, lotD] = z.plots[0];
          target.set(x, 0, y);
          showMark({ type: "flat", x, z: y, a, lotW, lotD }, 0xffcb4f);
          const count = z.plots.length;
          panel(
            "<b>" +
              names[z.kind] +
              "</b><small>Release " +
              count +
              " unbuilt lots for " +
              cash(refundFor(z)) +
              "? Completed buildings stay.</small>",
            [
              [
                "Release lots",
                () => {
                  if (count !== z.plots.length) return zoningQueue();
                  if (cancelZone(state, z)) {
                    save(state);
                    hud();
                  }
                  zoningQueue();
                },
              ],
              ["Keep", zoningQueue],
            ],
          );
        },
      ]),
      ["Done", close],
    ],
  );
}
function zonePanel() {
  document.body.classList.add("zoning");
  build.mode ??= "Marquee";
  build.cells ??= frontage(state.objects, fits);
  const { cells, mode, startCell, endCell } = build;
  const house = build.type === "flat" && !build.roomsPerFloor && !build.office && !build.industrial;
  const chosen =
    mode === "Paint"
      ? build.paint || []
      : mode === "Marquee"
        ? endCell
          ? marquee(cells, startCell, endCell)
          : suggestedParcel(cells, startCell, house ? (build.rows ? 2 : 3) : 4, house ? 2 : build.roomsPerFloor ? 3 : 1)
        : selection(cells, startCell, endCell, mode);
  const kind =
    build.type === "farm"
      ? "farm"
      : build.office
        ? "company"
        : build.industrial
          ? "factory"
          : build.roomsPerFloor
            ? "apartment"
            : "house";
  const styles = house ? ["Mixed","Garden","Modern"] :
    kind==="company" ? officeStyles :
    kind==="apartment" ? apartmentStyles : null;
  const architecture=styles?.[build.styleIndex || 0];
  const gapMode = house && mode==="Fit gap";
  const plots = gapMode ? infill(state.objects,build.gapTap,fits,through.net().ramps,build.compactLot,build.pair) : lots(
    chosen,
    !!build.roomsPerFloor,
    ([x, z, a, lotW, lotD], accepted) => {
      const lot = { type: build.type, x, z, a, lotW, lotD };
      return (
        fits(lot) &&
        !accepted.some(([x, z, a, lotW, lotD]) =>
          hit(lot, { type: build.type, x, z, a, lotW, lotD }),
        )
      );
    },
    kind, build.rows,
  );
  drawZones(state, plots);
  const gaps = kind === "house" ? plantingGaps(chosen, plots, fits) : [];
  const plantingCost = quote(state, {type:"tree"}, gaps.length);
  showCells(gapMode?[]:cells, chosen, kind, gaps);
  function confirmZone(plant) {
    if (plant && (!gaps.every(fits) || !spend(plantingCost))) return;
    if (plots.length) (state.zones ??= []).push({
      kind, grid:true, architecture:architecture==="Mixed"?undefined:architecture, rows:house && build.rows && !gapMode, infill:gapMode, rich:build.rich, unlock:build.unlock,
      special:build.special, plots,
    });
    if (plant) {
      for (const {x,z,a} of gaps) {
        const tree = make("tree", x,z,a);
        tree.capital = quote(state, tree);
        tree.newUntil = state.day*24 + Math.floor(state.clock) + 6;
        state.objects.push(tree);
      }
    }
    close();
    if (plant) changed();
    else {
      hud();
      save(state);
    }
  }
  const cost = 0;
  const hint = gapMode ? (plots.length
    ? plots[0][3]+" × "+plots[0][4]+" m · "+(build.pair?"Two homes":"Street-facing home")
    : build.pair ? "Tap the middle of a clear 6.2 × 3 m frontage for two homes."
    : build.gapTap ? "Needs at least 3 × 3 m. Tap closer to the curb or try another gap."
    : "Tap open ground beside a street to fit a house between buildings.")
    : !cells.length
    ? "Build a street first"
    : plots.length
      ? plots
          .map((p) => Math.ceil(p[3]/2) + "×" + Math.ceil(p[4]/2))
          .slice(0, 6)
          .join(" · ") +
        " · " +
        cash(cost) +
        treeNotice(
          plots.map(([x, z, a, lotW, lotD]) => ({
            type: build.type,
            x,
            z,
            a,
            lotW,
            lotD,
          })),
        )
      : kind === "house"
        ? "Homes need at least 2 × 2 cells along the curb"
      : mode === "Fill"
        ? "Tap a street frontage"
        : mode === "Paint"
          ? "Paint from the sidewalk"
          : !startCell
            ? "Tap for one lot or drag across cells"
            : !endCell
              ? "Tap opposite cell"
              : "Start at sidewalk · " +
                (build.roomsPerFloor ? "3 × 3" : "1 × 1") +
                " minimum";
  panel(
    "<b>" +
      (house && build.rows && !gapMode ? "Row homes" : label(build)) +
      "</b> · " +
      hint +
      "<small>" +
      demandLevel(pressure[kind]) + " demand · " +
      pressure[kind] +
      "% · " +
      (kind === "factory"
        ? pressure.factory
          ? "Private industry · Keep away from homes"
          : "Grow housing or shops to increase demand"
        : !pressure[kind]
          ? "Lots will wait until demand rises"
          : "Requires a linked road with water and power") +
      "</small>" + (gaps.length ? "<small>Gold tiles can take trees. Planting is optional.</small>" : "") +
      previewLots(state, pressure, kind, plots),
    [
      [
        "Zone" + (plots.length ? " " + plots.length : ""),
        () => confirmZone(false),
        !plots.length,
      ],
      ...(gaps.length ? [[
        (plots.length ? "Zone + plant " : "Plant ") + gaps.length +
          (gaps.length === 1 ? " tree" : " trees") + " · " + cash(plantingCost),
        () => confirmZone(true),
        state.money < plantingCost,
      ]] : []),
      ...(styles ? [["Style · "+architecture,()=>{
        build.styleIndex=((build.styleIndex || 0)+1)%styles.length;
        refresh();
      }]] : []),
      ...(house && !gapMode ? [[build.rows ? "Detached homes" : "Row homes", () => {
        build.rows = !build.rows;
        refresh();
      }]] : []),
      ...(gapMode?[[build.pair?"Single home":"Fit two homes",()=>{
        build.pair=!build.pair;
        build.compactLot=false;
        refresh();
      }],...(build.pair?[]:[[build.compactLot?"Use full gap":"Limit to 3.8 m",()=>{
        build.compactLot=!build.compactLot;
        refresh();
      }]])]:[]),
      ...["Marquee", "Fill", "Paint", ...(house?["Fit gap"]:[])].map((m) => [
        m,
        () => {
          clearSelection();
          build.mode = m;
          refresh();
        },
        mode === m,
      ]),
      [
        "Reset",
        () => {
          clearSelection();
          refresh();
        },
      ],
      ["Done", close],
    ],
  );
}
function zonePick(p, drag = false) {
  if (build.mode==="Fit gap") {
    build.gapTap=p;
    refresh();
    return;
  }
  const q = nearestCell(build.cells, p);
  if (!drag && build.mode === "Marquee" && build.type === "flat" &&
      !build.roomsPerFloor && !build.office && !build.industrial &&
      (!build.startCell || build.endCell) &&
      (!q || !suggestedParcel(build.cells,q,3,2).length)) {
    clearSelection();
    build.mode="Fit gap";
    build.gapTap=p;
    refresh();
    return;
  }
  if (!q) return;
  if (build.mode === "Paint") {
    const list = (build.paint ??= []);
    if (list.includes(q)) {
      if (!drag) list.splice(list.indexOf(q), 1);
    } else if (!list.length || list[0].strip === q.strip) list.push(q);
  } else if (
    build.mode === "Fill" ||
    !build.startCell ||
    (!drag && build.endCell) ||
    Math.abs(Math.sin(build.startCell.a - q.a)) > 0.001
  ) {
    build.startCell = q;
    build.endCell = null;
  } else build.endCell = q;
  refresh();
}
function roadTiles() {
  const buttons = $("panel").querySelectorAll("button");
  for (const [i, surface] of Object.keys(surfaces).entries()) {
    const b = buttons[i],
      paved = i === 0;
    b.title = b.textContent;
    b.setAttribute("aria-label", b.title);
    b.className = "surface";
    const stone = Array.from(
      { length: 100 },
      (_, j) =>
        `<circle cx="${(j * 71) % 120}" cy="${(j * j * 11 + j) % 57}" r="${0.4 + (j % 3) * 0.39}" fill="${j % 2 ? "#fff" : "#352f23"}" opacity=".38"/>`,
    ).join("");
    const spec = surfaces[surface];
    const fill = "#" + spec.color.toString(16).padStart(6,"0");
    const joints = spec.pattern ? Array.from({length:surface==="concrete"?2:5}, (_,row) => {
      const step=surface==="concrete"?38:surface==="brick"?15:22;
      const y=8+row*(surface==="concrete"?20:8);
      let path="M-10 "+y+"H130";
      for(let x=-10+(row%2 && surface!=="concrete"?step/2:0);x<130;x+=step)
        path+="M"+x+" "+y+"v"+(surface==="concrete"?20:8);
      return '<path d="'+path+'" stroke="#352e26" opacity=".55"/>';
    }).join("") : "";
    b.innerHTML = `<svg viewBox="0 0 120 56" aria-hidden="true"><rect width="120" height="56" fill="#788751"/><g transform="rotate(-22 60 28)">
  <rect x="-10" y="3" width="140" height="50" fill="${surface==="sand"?"#caba98":"#dbd8c8"}"/>
  <rect x="-10" y="8" width="140" height="40" fill="${fill}"/>
  ${surface==="express" ? '<path d="M-10 10H130 M-10 46H130" stroke="white"/><path d="M-10 19H130 M-10 37H130" stroke="white" stroke-dasharray="9 5"/><path d="M-10 27H130 M-10 29H130" stroke="#ffbc43"/>' : paved ? '<path d="M-10 12H130 M-10 44H130" stroke="white" stroke-width="1.4"/><path d="M-10 28H130" stroke="#ffdb78" stroke-width="2.8" stroke-dasharray="13 6"/>' : joints || stone + '<path d="M-10 18H130 M-10 37H130" stroke="#614425" stroke-width="4" opacity=".3"/>'}
  </g></svg>${spec.name}<br><span>₹${spec.cost}/2 m</span>`;
    if(surface==="express") lockCard(b,{type:"road",wide:true});
  }
}
const ringGeo = new THREE.RingGeometry(0.54, 0.76, 24).rotateX(-Math.PI / 2);
const pinMaterial = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  depthTest: false,
  transparent: true,
});
const guideMaterial = new THREE.MeshBasicMaterial({
  color: 0xe7ffff,
  transparent: true,
  depthTest: false,
  opacity: 0.86,
});
const guideLine = (x, z, len, a, width = 0.065) => {
  const line = new THREE.Mesh(ghostGeo, guideMaterial);
  line.scale.set(len, 0.026, width);
  line.position.set(x, height(x, z) + 0.31, z);
  line.rotation.y = a;
  line.renderOrder = 6;
  planLayer.add(line);
};
const selectedMaterial = pinMaterial.clone();
selectedMaterial.color.set(0xffce48);
function pin(p, selected = false) {
  const m = new THREE.Mesh(ringGeo, selected ? selectedMaterial : pinMaterial);
  m.position.set(p.x, height(p.x, p.z) + 0.4, p.z);
  m.renderOrder = 8;
  if (selected) m.scale.setScalar(1.3);
  planLayer.add(m);
}
function highwayStart() {
  const h = state.objects.find((o) => o.highway);
  if (!h) return;
  const initial = { x: owns(state, target.x, h.z) ? target.x : 10, z: h.z };
  if (!owns(state, initial.x, initial.z)) {
    const feeder = state.objects.find((o) => o.feeder);
    if (feeder) {
      initial.x = feeder.x;
      initial.z = feeder.z;
    }
  }
  build.points = [initial];
  target.set(initial.x, 0, initial.z + 9);
  yaw = 0;
  cam.zoom = 0.74;
  cam.updateProjectionMatrix();
}
function linearTool() {
  return build?.type === "path" || build?.type === "road";
}
function plannedSegments(points) {
  if(build.controlled && points.length>2) points=[points[0],points.at(-1)];
  const segments=planStreets(points, build.mode).map((r) => ({
    ...r,
    type: build.type,
    surface: build.surface,
    wide: build.wide,
    controlled:build.controlled,
    tunnel: build.tunnel,
  }));
  if(build.flyover) for(const r of segments){
    const {reason,...support}=planRamp(r,state.objects);
    Object.assign(r,{flyover:true,rampIssue:reason,...support});
  }
  return segments;
}
function previewStreet(points, segments, ok) {
  clearPlan();
  const profiles = roadProfiles([...state.objects, ...segments]);
  ghostMat.color.set(ok ? 0x43ddff : 0xff6052);
  for (const r of segments) {
    const m = pavement(r, profiles.get(r), ghostMat);
    m.position.set(r.x, 0, r.z);
    m.rotation.y = r.a;
    m.renderOrder = 4;
    planLayer.add(m);
    if(r.flyover && !r.rampIssue){
      const base=foundation(r);
      for(const sign of [-1,1]){
        const x=base.x+Math.cos(base.a)*sign,z=base.z-Math.sin(base.a)*sign;
        const tile=new THREE.Mesh(ghostGeo,selectedMaterial);
        tile.position.set(x,height(x,z)+.34,z);
        tile.rotation.y=base.a;
        tile.scale.set(1.88,.065,1.88);
        tile.renderOrder=9;
        planLayer.add(tile);
      }
    }
    streetGhost = { object: m, x: r.x, z: r.z, a: r.a, width: r.len };
  }
  if (!build.free && segments.length) {
    const end = points.at(-1),
      a = segments.at(-1).a;
    for (const direction of [a, a + Math.PI / 2, a - Math.PI / 2]) {
      for (let k = 2; k <= 9; k++)
        guideLine(
          end.x + k * Math.cos(direction),
          end.z - k * Math.sin(direction),
          0.48,
          direction,
          0.09,
        );
    }
  }
  if (build.type === "path") {
    for (const r of state.objects)
      if (r.type === "path" && r.cond !== 0)
        for (const side of [-0.5, 0.5])
          pin({
            x: r.x + Math.cos(r.a) * side * r.len,
            z: r.z - Math.sin(r.a) * side * r.len,
          });
    for (const point of points) pin(point, true);
    return;
  }
  if(!build.flyover) for (const j of through.net().lights) pin(j);

  for (const r of state.objects) {
    if (!["road", "circle", "bridge"].includes(r.type)) continue;
    if(build.flyover && !r.wide && !r.highway) continue;
    const len = r.highway ? r.len : r.type === "bridge" ? 24 : r.len || 7.4;
    const n = r.highway
      ? Math.ceil(len / 6)
      : r.controlled || r.type === "bridge" || r.type === "circle"
        ? 1
        : Math.ceil(len / 7);
    for (let j = 0; j <= n; j++) {
      const k = len * (j / n - 0.5),
        x = r.x + Math.cos(r.a) * k,
        z = r.z - Math.sin(r.a) * k;
      if (
        owns(state, x, z) &&
        Math.hypot(x - target.x, z - target.z) < 44 / cam.zoom
      )
        pin({ x, z });
    }
    if (r.type === "circle")
      for (const k of [-3.7, 3.7])
        pin({ x: r.x + k * Math.sin(r.a), z: r.z + k * Math.cos(r.a) });
  }
  for (const point of points) pin(point, true);
}
function roadPoint(p) {
  const point = { x: p.x, z: p.z },
    prev = build.points.at(-1);
  if(build.flyover) return rampSnap(state.objects,point);
  if (build.free) return point;
  if (build.type === "path")
    return curbSnap(state.objects, point, Math.min(1.6, 1.1 / cam.zoom));
  return guidedPoint(
    state.objects,
    point,
    build.points,
    Math.min(3.5, 2.1 / cam.zoom),
    through.net().lights,
  );
}
function pickTerrain(lift = 0) {
  const { origin, direction } = ray.ray;
  const p = new THREE.Vector3();
  let y = 0;
  for (let i = 0; i < 4; i++) {
    ray.ray.at((y - origin.y) / direction.y, p);
    y = height(p.x, p.z) + lift;
  }
  return p;
}
let roadHover;
function roadNotice(segments) {
  for(const r of segments){
    if(r.rampIssue) return r.rampIssue;
    if(reserved(state.objects,r)) return "Two cells reserved for the flyover pillar";
    const reason=spanIssue(r,state.objects);
    if(reason) return reason;
  }
  if (
    build.type === "path" &&
    segments.some((b) => state.objects.some((o) => o.highway && hit(o, b)))
  )
    return "Keep clear of highway";
  const unowned = segments.some((r) =>
    [...corners(r), [r.x, r.z]].some(([x, z]) => !owns(state, x, z)),
  );
  return unowned
    ? "Outside your land · Open map"
    : "Blocked · Adjust the route";
}
function treeNotice(segments) {
  const count =
    clearance(segments, cleared).size +
    plantedInWay(state.objects, segments, hit).length;
  return count ? " · Clears " + count + (count === 1 ? " tree" : " trees") : "";
}
function removeTrees(segments) {
  const trees = new Set(plantedInWay(state.objects, segments, hit));
  if (trees.size) state.objects = state.objects.filter((o) => !trees.has(o));
}
function placeRoad(points, finish = false) {
  const segments = plannedSegments(points);
  if (!segments.length) return note("Choose an end point");
  if (!segments.every(fits)) return note(roadNotice(segments));
  const cost = segments.reduce((sum, r) => sum + capitalCost(r), 0);
  if (!spend(cost)) return;
  feel.placed(segments.map(footprint), "road");
  if (treeNotice(segments)) sound.play("trees");
  removeTrees(segments);
  const placed = segments.map(r => ({
    ...make(r.type, r.x, r.z, r.a, r.len),
    surface: r.surface,
    wide: r.wide,
    controlled:r.controlled,
    ...(r.flyover?{flyover:true,pierAt:r.pierAt,pierAngle:r.pierAngle,median:r.median}:{}),
    capital: capitalCost(r),
    tunnel: r.tunnel,
  }));
  state.objects.push(...placed);
  build.points = [points.at(-1)];
  roadHover = null;
  changed();
  if (finish) close();
  else if (build.type === "road")
    showCells(
      frontage(state.objects, fits).filter(q => placed.some(r => r.id === q.road)),
      [],
      "house",
    );
}
function hoverRoad(e) {
  const points = build.points;
  ray.setFromCamera(
    new THREE.Vector2(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    ),
    cam,
  );
  const p = pickTerrain();
  if (!p) return;
  const q = roadPoint(p);
  const last = points.at(-1);
  const next =
    last && Math.hypot(last.x - q.x, last.z - q.z) < 1
      ? points
      : [...points, q];
  roadHover = next;
  const segments = plannedSegments(next);
  const valid = segments.every(fits);
  previewStreet(next, segments, valid);
  const info = $("routeInfo");
  if (info && segments.length)
    info.textContent = valid
      ? cash(segments.reduce((n, r) => n + capitalCost(r), 0)) +
        (treeNotice(segments) || " · Tap or Enter")
      : roadNotice(segments);
}
function roadPanel() {
  roadHover = null;
  const points = build.points,
    segments = plannedSegments(points);
  const ok = segments.length && segments.every(fits);
  const cost = segments.reduce((n, r) => n + capitalCost(r), 0);
  const length = segments.reduce((n, r) => n + r.len, 0);
  previewStreet(points, segments, ok);
  const path = build.type === "path";
  const connected =
    !path &&
    ok &&
    linked({ objects: [...state.objects, ...segments] }).has(segments[0]);
  const status = !points.length
    ? build.flyover?"Flyover ramps · Tap a four-lane road to start · 32 m minimum":path
      ? "Pavement · Drag from a curb or tap to start"
      : build.surface==="express" ? "Flyover · Connect streets at the two ends · Minimum "+minSpan+" m" : "Tap a white point or open land"
    : !length
      ? build.flyover?"Tap another four-lane road · Leave two ground cells for the pillar":build.controlled?"Choose an exit at least "+minSpan+" m away · Streets cross underneath":"Tap an end · Build or Enter"
      : length.toFixed(1) +
        " m · " +
        cash(cost) +
        (ok
          ? path
            ? " · Walk only"
            : connected
              ? " · ✓ Linked"
              : " · Isolated"
          : " · " + roadNotice(segments)) +
        (ok && build.flyover?" · 2 cells · "+(segments[0].median?"Median pillar":"Ground pillar"):"")+
        (ok ? treeNotice(segments) : "");
  panel('<b id="routeInfo">' + status + "</b>", [
    ["Build", () => placeRoad(points), !ok || cost > state.money],
    ...(path || build.controlled
      ? []
      : [
          [
            needed("tunnel")
              ? "Tunnel 🔒 " + needed("tunnel")
              : build.tunnel
                ? "Tunnel ×3"
                : "Surface",
            () => {
              build.tunnel = !build.tunnel;
              refresh();
            },
            !!needed("tunnel"),
          ],
        ]),
    ...(build.controlled ? [] : [[
      build.mode || "Curved",
      () => {
        build.mode = { Curved: "Straight", Straight: "Elbow", Elbow: "Curved" }[
          build.mode || "Curved"
        ];
        refresh();
      },
    ]]),
    [
      "Undo point",
      () => {
        points.pop();
        refresh();
      },
      !points.length,
    ],
    ...(build.flyover?[]:[[
      build.free ? "Free" : "Snap",
      () => {
        build.free = !build.free;
        refresh();
      },
    ]]),
    ...(!path && points.length < 2 && state.objects.some((o) => o.highway)
      ? [
          [
            "Highway",
            () => {
              highwayStart();
              refresh();
            },
          ],
        ]
      : []),
    [
      "New",
      () => {
        build.points = [];
        refresh();
      },
      !points.length,
    ],
    [
      points.length > 1 ? "Build & finish" : "Done",
      () => (points.length > 1 ? placeRoad(points, true) : close()),
    ],
  ]);
}
const cityUnlocks = [
  ...stages,
  ...permits,
  { special: "River ferry", unlock: ferryUnlock },
  ...permitUnlocks,
  ...unlocks,
  ...milestonesList,
].sort((a, b) => a.unlock - b.unlock);
function needed(spec) {
  const required = requirement(
    typeof spec === "string" ? { type: spec } : spec,
  );
  return required > (state.peak || 0) ? required : 0;
}
function lockCard(button, spec) {
  const need = needed(spec);
  if (!need) return;
  button.disabled = true;
  button.classList.add("locked");
  const name = button.getAttribute("aria-label") || button.textContent;

  const tier = stages.find((t) => t.unlock === need);
  button.title =
    name + " · " + (tier ? tier.name + " · " : "") + need + " residents";
  button.setAttribute("aria-label", button.title);
  const caption = button.querySelector("span,small");
  if (caption) caption.textContent = "🔒 " + need + " pop.";
  else button.textContent += " 🔒 " + need;
}
function progressHint() {
  const peak = state.peak || 0,
    next = nextStage(cityUnlocks, peak);
  return next
    ? '<small class="nextStage">Next · ' +
        next.unlock +
        " residents · " +
        next.special +
        "</small>"
    : "";
}
function capacityBar(n, max, title) {
  const percent = Math.round((n * 100) / max);
  return (
    '<div class="capacity"><b>' +
    title +
    "</b> " +
    n.toLocaleString() +
    " / " +
    max.toLocaleString() +
    " · " +
    (n >= max ? "Full" : percent + "%") +
    '<meter min="0" max="' +
    max +
    '" low="' +
    max * 0.8 +
    '" high="' +
    max * 0.95 +
    '" optimum="0" value="' +
    n +
    '"></meter></div>'
  );
}
function garbageDesk() {
  close();
  screen = garbageDesk;
  const types = ["landfill", "recycling"];
  const bases = state.objects.filter(
    (o) => o.type !== "bin" && types.includes(o.type),
  );
  const trips = (state.trips || []).filter((t) => t.kind === "waste");
  const waiting = state.objects.reduce((n, b) => n + (b.waste || 0), 0);
  panel(
    "<b>Garbage collection</b><small>" +
      waiting +
      " kg waiting · " +
      trips.length +
      " trucks on duty</small><small>Trucks leave automatically from either facility, 06:00–21:00. Each street shares a curb bin. Trucks also collect household waste.</small>",
    [
      ...types.map((type) => [ITEMS[type].name, () => placeService(type)]),
      ...trips.map((t) => [tripStatus(state, t), () => watchTrip(t)]),
      ...(state.cart
        ? [
            [
              "Find ice cream cart",
              () => {
                if (!state.cart) return fleetDesk();
                close();
                target.set(state.cart.x, 0, state.cart.z);
                cam.zoom = 3.4;
                zoom(1);
              },
            ],
          ]
        : []),
      ...bases.map((o) => [
        label(o) +
          " · " +
          baseStatus(state, o) +
          (o.type === "landfill"
            ? " · " + (o.stored || 0) + "/" + landfillLimit(o) + " kg"
            : ""),
        () => focus(o),
      ]),
      ["Fleet", fleetDesk],
      ["Close", close],
    ],
  );
  const row = $("panel").lastElementChild;
  row.className = "catalog";
  types.forEach((type, i) => {
    const b = row.children[i];
    b.className = "tile plant";
    b.title = ITEMS[type].name;
    b.setAttribute("aria-label", b.title);
    b.innerHTML =
      "<b>" +
      b.title +
      '</b><img alt="" src="' +
      icons[type] +
      '"><span>' +
      cash(quote(state, { type })) +
      "</span>";
    lockCard(b, type);
  });
  row.lastChild.setAttribute("aria-label", "Close");
  row.lastChild.textContent = "×";
}
function fleetDesk() {
  close();
  screen = fleetDesk;
  const bookings=active.filter(p=>p.shopCar?.cab);
  const trips = state.trips || [];
  const bases = state.objects.filter((o) =>
    ["landfill", "recycling", "security", "clinic", "firehouse", "sewer"].includes(
      o.type,
    ),
  );
  const waiting = state.objects.filter(
    (o) => (o.units || o.type === "bin") && o.waste > 0,
  );
  const count = waiting.reduce((n, o) => n + o.waste, 0);
  panel(
    "<b>Service fleet</b><small>Cabs · "+bookings.length+" active bookings · "+(state.cabTrips||0)+" completed</small>" +
      (state.cart
        ? "<small>Ice cream cart · " +
          state.cart.flavour +
          " · until 22:00</small>"
        : "") +
      "<strong>" +
      trips.length +
      " on duty</strong><small>" +
      count +
      " kg waiting · " +
      waiting.length +
      (waiting.length === 1 ? " home</small>" : " homes</small>") +
      (!bases.some((o) => o.type === "landfill" || o.type === "recycling")
        ? "<small>Connect a landfill to homes by road. Collection starts at 06:00.</small>"
        : "<small>Collection 06:00–21:00 · Emergency calls all day</small>"),
    [
      ...bookings.map(p=>[p.name+" · "+doing(p),()=>profile(p)]),
      ...trips.map((t) => [tripStatus(state, t), () => watchTrip(t)]),
      ...(state.cart
        ? [
            [
              "Find ice cream cart",
              () => {
                if (!state.cart) return fleetDesk();
                close();
                target.set(state.cart.x, 0, state.cart.z);
                cam.zoom = 3.4;
                zoom(1);
              },
            ],
          ]
        : []),
      ...bases.map((o) => [
        label(o) +
          " · " +
          baseStatus(state, o) +
          (o.type === "landfill"
            ? " · " + (o.stored || 0) + "/" + landfillLimit(o) + " kg"
            : ""),
        () => focus(o),
      ]),
      ["Garbage collection", garbageDesk],
      ["Utilities", utilityDesk],
      ["Milestones", milestones],
      ["Close", close],
    ],
  );
}
function regionDesk() {
  close();
  screen=regionDesk;
  const other=state.neighbour;
  const card=s=>`<section class="tradeToday"><b>${townName(s)} · ${cash(s.money)}</b>
    <small>${s.census?.population||0} residents · ${s.commuters||0} commute out · ${s.shipped||0} goods sent at last close</small>
    ${s.sharing?`<small>Received ${Math.round(s.importsUsed?.water?.used||0)} L water · ${Math.round(s.importsUsed?.solar?.used||0)} kWh/day</small>`:""}</section>`;
  const outbound=regionalWorkers(state);
  const incoming=other?regionalWorkers(other):[];
  const locked=!other && !(state.peak>=regionalUnlock && state.money>=foundingCost);
  panel("<b>Region · "+townName(state)+"</b>"+card(state)+(other?card(other):
    "<small>Reach "+regionalUnlock+" residents and spend "+cash(foundingCost)+" to found Eastbank with its own treasury.</small>")+
    (other?"<small>Regional shifts · 05:00 pickup · 08:00–16:00 work · ₹8 round trip. Up to six named workers per town. Offices and factories need a highway route.</small>":"")+
    (other?"<small>Share surplus water and power at ₹1/kL and ₹0.04/kWh. Local demand comes first.</small>":"")+
    "<small>Both towns share one save. Their economies and households keep running. Only the open town moves vehicles. Connected businesses hire idle workers from across the highway. Surplus goods fill neighbouring orders at 18:00 for ₹1 extra per item.</small>",
    [[other?"Visit "+townName(other):"Found Eastbank · "+cash(foundingCost),()=>{
      const next=switchTown(state);
      if (!next) return regionDesk();
      if (!save(next)) return note("Save failed · Town unchanged. Check browser storage.");
      // Do not run the old scene against a town with no vehicle cache.
      // pagehide must save the new root, even if navigation takes a frame.
      renderer.setAnimationLoop(null);
      state=next;
      location.reload();
    },locked],
    ...(state.trips||[]).filter(t=>t.kind==="commuter").map(t=>["Follow · "+t.riders[0].name,()=>watchTrip(t)]),
    ...outbound.map(p=>[p.name+" · "+p.regionalJob.role,()=>profile(p)]),
    ...incoming.map(p=>[p.name+" · Workplace",()=>{
      const b=state.objects.find(o=>o.id===p.regionalJob.id);
      if (b) lookInside(b);
    }]),
    ...(other?[[state.sharing?"Stop utility trade":"Share water and power",()=>{
      shareServices(state,!state.sharing);
      changed();
      regionDesk();
    }]]:[]),["Back",cityDesk]]);
}
function cityDesk() {
  close();
  screen = cityDesk;
  const e = activeIncident(state),
    last = state.lastIncident;
  const o = state.objects.find((b) => b.id === e?.target);
  const firms = state.objects.filter(slots);
  const filled = o => (o.staff||0)+(o.localStaff||0)+(o.visitingStaff||0);
  const jobs = firms.reduce((n,o)=>n+filled(o),0);
  const summary = isQuake(e) ? "<blockquote>Earthquake · " + quakeStatus(e) + "</blockquote>" :
    e && o
      ? `<blockquote>${e.risk} · ${label(o)}<br>${e.safe ? e.response : assigned(state) ? units[e.service] + " dispatched" : units[e.service] && !responseOption(state) ? "No road route to this address" : "Respond before midnight or lose " + cash(e.warned || e.guarded ? Math.round(e.loss / 2) : e.loss)}</blockquote>`
      : last && !last.cancelled
        ? `<small>Day ${last.day} · ${last.risk} · ${last.safe ? last.response : cash(-last.loss)}</small>`
        : "";
  panel(
    `<b>City desk</b><strong>${jobs}/${firms.reduce((n, b) => n + slots(b), 0)} jobs</strong>` +
      summary,
    [
      ...(o ? [["Locate", () => focus(o)], ...emergencyActions()] : []),
      ["Region · "+townName(state),regionDesk],
      ["Earthquake bunkers", bunkerDesk],
      ...(state.trips || [])
        .filter((t) => t.kind === "waste")
        .map((t) => ["Track waste truck #" + t.id, () => watchTrip(t)]),
      ...offers(state).map((deal) => [
        deal.name + " · " + ITEMS[deal.type].name + " +" + cash(deal.payment),
        () => {
          close();
          build = { type: deal.type, deal, a: 0 };
          refresh();
        },
      ]),
      ["City goals", goalPanel],
      ["Fleet", fleetDesk],
      ["Milestones", milestones],
      ...(state.festival || state.lastFestival
        ? [["Festivals", festivalPanel]]
        : []),
      ["Close", close],
      ...firms.map((b, i) => [
        label(b) + " " + (i + 1) + " · " + filled(b) + "/" + slots(b),
        () => {
          focus(b);
          jobPanel(b);
        },
      ]),
    ],
  );
}
function jobPanel(o) {
  const workers = residents.filter((p) => p.job === o.id);
  const pool = residents.filter((p) => eligible(o,p) && !p.job && !p.regionalJob && !p.movingIn && p.age >= 18);
  const update = () => {
    staffing(state, residents);
    censusTotals(state);
    updateHarvest(state);
    routines(state);
    save(state);
    jobPanel(o);
  };
  panel(
    `<b data-submenu>${label(o)}</b><strong>${workers.length + (o.localStaff || 0) + (o.visitingStaff||0)}/${slots(o)} jobs · ${o.localStaff || 0} local hires${o.visitingStaff?" · "+o.visitingStaff+" commuters":""}</strong>
 ${o.type==="company" ? "<small>Two entry-level jobs per office. Other roles require a diploma or degree. School places short · "+(state.schoolShort||0)+"</small>" : ""}
 <small>08–${o.type === "store" ? "13" : "16"} · ${cash((o.type === "store" ? 5 : 12) * workers.length)}/day · ${o.manual ? "Manual hiring" : "One hire per hour"}</small>
 ${workers.length < slots(o) && pool.length ? '<select id="candidate" aria-label="Hire resident">' + pool.map((p) => '<option value="' + p.id + '">' + p.name + " #" + p.id + "</option>").join("") + "</select>" : ""}`,
    [
      ...(workers.length < slots(o) && pool.length
        ? [
            [
              "Hire",
              () => {
                hire(o, byId.get(Number($("candidate").value)), residents);
                update();
              },
            ],
          ]
        : []),
      [
        o.manual ? "Enable auto" : "Pause auto",
        () => {
          o.manual = !o.manual;
          update();
        },
      ],
      ["Back", refresh],
      ...workers.map((p) => [
        "Release " + p.name + " #" + p.id,
        () => {
          delete p.job;
          delete p.chosen;
          delete p.dest;
          o.manual = true;
          update();
        },
      ]),
    ],
  );
}
function dealPanel() {
  const { deal, x, z, a } = build;
  const ok = x !== undefined && fits(build) && readyAt(state, build, deal.type);
  if (x !== undefined) showMark(build, ok ? 0x41dfb7 : 0xef5341);
  const factory = deal.type === "factory";
  if (factory && x !== undefined) highlight(build, 24);
  panel(
    `<b>${deal.name}</b><strong>+${cash(deal.payment)}</strong><small>${label(build)} · ${slots(build)} jobs · ${x === undefined ? "Tap a plot" : ok ? "Investor funds construction" : "Needs clear land by a supplied road"}</small>${factory ? `<small>Noise 15 m · Pollution 24 m${x !== undefined ? "<br>" + impact(build) : ""}</small>` : ""}`,
    [
      [
        "Allocate",
        () => {
          if (ok && accept(state, deal.type, x, z, a)) {
            close();
            hud();
            save(state);
            note("Land allocated · +" + cash(deal.payment));
          }
        },
        !ok,
      ],
      [
        "Turn",
        () => {
          build.a += Math.PI / 2;
          refresh();
        },
      ],
      ["Cancel", cityDesk],
    ],
  );
}
let cityGoals = [],
  selectedGoal;
function checkGoals() {
  cityGoals = progress(state, residents, hasStreet);
  const ready = cityGoals.filter((g) => g.earned && !g.paid).length;
  const pop = $("population");
  pop.classList.toggle("grant", ready > 0);
  pop.title = ready ? ready + " grants ready" : "City goals and milestones";
  if ($("goalList")) renderGoals();
}
function goToGoal(g) {
  close();
  switch (g.action) {
    case "Roads":
      build = {
        type: "road",
        surface: "asphalt",
        group: "Roads",
        a: 0,
        points: [],
      };
      highwayStart();
      break;
    case "Housing": {
      const home = state.objects.find((o) => o.units);
      if (home) return focus(home);
      if (!state.awards?.lease) return cityReports();
      if (
        !hasStreet ||
        !state.objects.some((o) => o.type === "road" && !o.fixed)
      )
        return goToGoal(cityGoals[0]);
      build = { type: "flat", group: "Zones", a: 0, points: [] };
      break;
    }
    case "Parks": {
      const park = state.objects.find((o) => o.type === "park");
      if (park) return focus(park);
      build = { type: "park", group: "Outdoors", a: 0, points: [] };
      break;
    }
    case "Jobs":
      return state.objects.some(slots) ? cityDesk() : placeService("store");
    case "Utilities":
      return utilityDesk();
    case "Requests":
      return board();
    case "Traffic":
      return updateAtlas.open("Traffic");
    case "Transport":
      return transportDesk();
    case "Finances":
      return finances();
    case "Education":
      return educationDesk();
    case "Industry":
      return overview("Places");
    case "Festivals":
      return state.festival || state.lastFestival
        ? festivalPanel()
        : cityDesk();
  }
  bar();
  refresh();
}
function jobSeekers() {
  close();
  const applicants=people(state).filter(seeking);
  panel("<b>Seeking work</b><p>"+(applicants.length?
    "Follow a resident to watch their day. A recent application improves their chances when that office hires.":
    "No named residents are looking for work right now.")+"</p>",[
    ...applicants.map(p=>[p.name+" · "+(p.application && state.day-p.application.day<=2 ?
      "Applied · ":"")+doing(p),()=>profile(p)]),
    ["Back",populationReport],
  ]);
}
function populationReport() {
  close();
  const c = censusTotals(state),
    v = changes(state);
  const row = (name, n) =>
    '<div class="ledger">' + name + "<b>" + n.toLocaleString() + "</b></div>";
  const next = stages.find((t) => t.unlock > state.peak);
  panel(
    "<b>" +
      tierAt(state.peak).name +
      "</b><strong>" +
      c.population.toLocaleString() +
      " residents · " +
      state.satisfaction +
      "% satisfied</strong>" +
      (next
        ? "<small>Next · " +
          next.name +
          " at " +
          next.unlock.toLocaleString() +
          " · +" +
          cash(next.bonus) +
          "</small>"
        : "") +
      row(
        "Net change · 7 days",
        (v.net > 0 ? "+" : "") + v.net.toLocaleString(),
      ) +
      row("Moved in", v.arrivals) +
      row("Moved out", v.departures) +
      row("Births", v.births) +
      row("Deaths", v.deaths) +
      row("Housing spaces available", Math.max(0, c.capacity - c.population)) +
      row("Employed", c.employed) +
      row("Unemployment", c.unemployment + "%") +
      "<small>"+c.seeking+" of "+(c.seeking+c.employed)+" workers have no job. This includes households without individual profiles. Check Jobs for vacancies. If businesses are full, zone shops, offices or industry.</small>" +
      row("School places short", state.schoolShort || 0) +
      row("Clinic coverage short", state.healthShort || 0) +
      "<small>Housing pressure · +" +
      (state.housingPremium || 0) +
      "% market rent</small>",
    [
      ["Seeking work",jobSeekers],
      ["Jobs map",()=>{close();updateAtlas.open("Jobs");}],
      ["Deaths", () => deathReport()],
      ["Milestones", milestones],
      ["City goals", goalPanel],
      ["Close", close],
    ],
  );
}
function goalPanel() {
  close();
  selectedGoal = null;
  panel('<section id="goalList"></section>', [
    ["Milestones", milestones],
    ["Close", close],
  ]);
  checkGoals();
}
function renderGoals() {
  const list = $("goalList");
  const open = cityGoals.filter((g) => g.unlocked && !g.paid);
  const done = cityGoals.filter((g) => g.paid);
  const next = cityGoals.find((g) => !g.unlocked);
  const current =
    open.find((g) => g.id === selectedGoal) ||
    open.find((g) => g.earned) ||
    open[0];
  const html =
    "<b>City goals</b><strong>" +
    done.length +
    " / " +
    cityGoals.length +
    "</strong>" +
    (current
      ? `<article class="goal"><img alt="" src="${icons[current.icon]}"><section><b>${current.title}</b><small>${current.description}</small>
 <progress max="${current.target}" value="${current.value}"></progress> ${current.value}/${current.target}
 </section></article><button id="goalAction">${current.earned ? "Claim " + cash(current.reward) : current.action + " →"}</button>
 ${current.earned ? "" : "<strong>+" + cash(current.reward) + "</strong>"}`
      : "<p>All available grants collected.</p>") +
    (open.length > 1
      ? '<section class="goalTabs">' +
        open
          .map(
            (g) =>
              `<button data-goal="${g.id}" aria-pressed="${g === current}">${g.earned ? "✓ " : ""}${g.title}</button>`,
          )
          .join("") +
        "</section>"
      : "") +
    (next
      ? "<small>Next at " +
        next.unlock.toLocaleString() +
        " residents · " +
        next.title +
        "</small>"
      : "") +
    (done.length
      ? "<details><summary>Grants received · " +
        cash(done.reduce((n, g) => n + g.reward, 0)) +
        "</summary>" +
        done
          .map(
            (g) =>
              '<section class="ledger">' +
              g.title +
              "<b>" +
              cash(g.reward) +
              "</b></section>",
          )
          .join("") +
        "</details>"
      : "");
  if (list.dataset.key === html) return;
  const scroll = list.querySelector(".goalTabs")?.scrollLeft || 0;
  const expanded = list.querySelector("details")?.open;
  list.dataset.key = html;
  list.innerHTML = html;
  const tabs = list.querySelector(".goalTabs");
  if (tabs) {
    tabs.scrollLeft = scroll;
    const active = tabs.querySelector('[aria-pressed="true"]');
    if (active) {
      const gap =
        active.getBoundingClientRect().left - tabs.getBoundingClientRect().left;
      tabs.scrollLeft +=
        gap < 0
          ? gap
          : Math.max(0, gap + active.offsetWidth - tabs.clientWidth);
    }
  }
  if (expanded && list.querySelector("details"))
    list.querySelector("details").open = true;
  for (const btn of list.querySelectorAll("[data-goal]"))
    btn.onclick = () => {
      selectedGoal = btn.dataset.goal;
      renderGoals();
    };
  if (current)
    $("goalAction").onclick = () => {
      if (!current.earned) return goToGoal(current);
      const amount = claim(state, current.id);
      selectedGoal = null;
      save(state);
      hud();
      if (amount) note(current.id === "square"
        ? "Clocktower Square unlocked in Outdoors · +" + cash(amount)
        : current.title + " · +" + cash(amount));
    };
}

function milestones() {
  close();
  panel(
    "<b>Population · " +
      state.census.population +
      " · Peak " +
      state.peak +
      "</b><strong>" +
      tierAt(state.peak).name +
      " · " +
      state.satisfaction +
      "% satisfied</strong><small>Below 40% pauses arrivals. Provide water, power, safety and clinics. Reduce traffic, pollution and taxes.</small>" +
      progressHint() +
      cityUnlocks
        .map(
          (item) =>
            `<div class="ledger">${state.peak >= item.unlock ? "✓" : "◇"} ${item.unlock.toLocaleString()} <b>${item.special}${item.bonus ? " · +" + cash(item.bonus) : ""}</b></div>`,
        )
        .join(""),
    [
      ["City goals", goalPanel],
      ["Close", close],
    ],
  );
}
function startRoute(first) {
  close();
  build = {
    lineTool: true,
    type: "transit",
    group: "Services",
    ids: first ? [first.id] : [],
  };
  refresh();
}
function linePanel() {
  const ids = build.ids;
  const stops = ids
    .map((id) => state.objects.find((o) => o.id === id))
    .filter(Boolean);
  const plan = ids.length >= 2 ? planLine(state, ids) : null;
  transport.show(stops, plan);
  panel(
    "<b>" +
      (stops.length ? modes[stops[0].type] : "New route") +
      "</b> · " +
      (plan?.error ||
        (!plan
          ? "Tap stops in order"
          : stops.length +
            " stops · " +
            Math.round(plan.length) +
            " m · " +
            plan.capacity +
            " seats")),
    [
      [
        plan?.cost ? "Start " + cash(plan.cost) : "Start",
        () => {
          if (!newLine(state, ids)) return;
          close();
          sound.play("build");
          changed();
          transportDesk();
        },
        !plan?.cost || state.money < plan.cost,
      ],
      [
        "Undo",
        () => {
          ids.pop();
          refresh();
        },
        !ids.length,
      ],
      ["Cancel", transportDesk],
    ],
  );
}
function lineInfo(id) {
  close();
  const r = lines.find((r) => r.line.id === id);
  if (!r) return transportDesk();
  const l = r.line;
  viewLine = id;
  if (!r.error) {
    transport.show(r.stops, r);
    target.set(r.x, 0, r.z);
  }
  const waiting = () =>
    residents.filter((p) => p.ride?.id === id && !p.ride.on && !p.path?.length)
      .length;
  const status = () =>
    r.error ||
    (r.aboard || 0) +
      "/" +
      r.capacity +
      " aboard · " +
      waiting() +
      " waiting · " +
      l.trips +
      " rides · " +
      cash(l.income);
  panel(
    "<b>" +
      l.mode +
      " " +
      l.id +
      "</b> · " +
      l.ids.length +
      " stops<p id='riders'>" +
      status() +
      "</p>",
    [
      ...(!r.error
        ? [
            [
              "Follow",
              () => {
                trackingLine = id;
              },
            ],
          ]
        : []),
      [
        "Retire",
        () =>
          panel("Retire " + l.mode + " " + id + "?", [
            [
              "Retire route",
              () => {
                state.lines = state.lines.filter((q) => q !== l);
                close();
                changed();
                transportDesk();
              },
            ],
            ["Keep", () => lineInfo(id)],
          ]),
      ],
      ["Back", transportDesk],
      ["Close", close],
    ],
  );
}
function placeService(type, spec = { type }) {
  if (needed(spec)) return milestones();
  close();
  if (type === "sewer") showPipes(state.objects);
  build = { ...spec, type, group: "Services", a: 0, points: [] };
  bar();
  refresh();
}
function transportDesk() {
  close();
  screen = transportDesk;
  const types = ["busstop", "busstand", "metro", "rail"];
  panel(
    "<b>Public transport</b> · " +
      (state.lines || []).reduce((n, l) => n + l.trips, 0) +
      " rides",
    [
      ...types.map((type) => [ITEMS[type].name, () => placeService(type)]),
      [
        "New route",
        () => startRoute(),
        !!needed("busstop") && !state.objects.some((o) => modes[o.type]),
      ],
      ["River ferry", riverDesk],
      ...lines.map((r) => [
        r.line.mode +
          " " +
          r.line.id +
          (r.error ? " · Offline" : " · " + r.line.trips + " rides"),
        () => lineInfo(r.line.id),
      ]),
      ["Done", close],
    ],
  );
  const buttons = $("panel").querySelectorAll("button");
  types.forEach((type, i) => {
    const b = buttons[i],
      mode = modes[type];
    b.className = "transitcard";
    b.setAttribute("aria-label", ITEMS[type].name);
    b.innerHTML =
      '<svg viewBox="0 0 72 48" width="66" height="42"><path d="M4 39 38 32 69 38 37 46Z" fill="#96b4b3"/><path d="M14 15h43v21H14z" fill="#24435e"/><path d="M18 18h13v14H18zm17 0h16v14H35z" fill="#8bbfd5"/><path fill="#' +
      colours[mode].toString(16) +
      '" d="M9 16 14 9h42l8 7v4H9Z"/><path stroke="#162c42" stroke-width="3" d="M11 16v23m49-23v23"/><text x="35" y="32" font-size="14" font-weight="bold" fill="white" text-anchor="middle">' +
      ["B", "B+", "M", "R"][i] +
      "</text></svg>" +
      ITEMS[type].name +
      "<small>" +
      cash(quote(state, { type })) +
      "</small>";
    lockCard(b, type);
  });
}
function patrolDesk(post) {
  close();
  screen=()=>patrolDesk(post);
  const trip=state.trips?.find(t=>t.kind==="patrol" && t.base===post.id);
  const log=(state.patrolLog || []).filter(c=>c.base===post.id);
  const crew=activePeople(state).filter(p=>p.plan==="Street maintenance");
  panel("<b>Night patrol</b><small>21:00–midnight · One cruiser checks connected homes. Only aimless walkers get a reminder.</small>"+
    "<small>"+crew.length+" on street duty citywide · "+(trip?tripStatus(state,trip):"At post")+"</small>"+
    '<section id="nightLog"></section>',[
      ...(trip?[["Follow patrol",()=>watchTrip(trip)]]:[]),
      ...crew.slice(0,3).map(p=>[p.name+" · Street duty",()=>profile(p)]),
      ["Back",()=>focus(post)],["Close",close],
    ]);
  const logView=$("nightLog");
  if (!log.length) logView.textContent="No conversations recorded yet.";
  for(const c of log) {
    const row=document.createElement("small");
    const hour=Math.floor(c.start%24);
    row.textContent="Day "+Math.floor(c.start/24)+" · "+hour+":"+String(Math.floor((c.start%1)*60)).padStart(2,"0")+
      " · Patrol — "+c.question+"  "+c.name+" — "+c.reply;
    logView.append(row);
  }
}
function entertainmentDesk() {
  close();
  screen = entertainmentDesk;
  const types = Object.keys(venues);
  const built = state.objects.filter((o) => venues[o.type]);
  panel(
    "<b>Entertainment</b><strong>" +
      cash(state.showIncome || 0) +
      "</strong><small>Paid this month · Venue fees plus ₹3 per guest.</small>",
    [
      ...types.map((type) => [ITEMS[type].name, () => placeService(type)]),
      ...built.map((o) => [
        label(o) + " · " + cash(o.boxOffice || 0),
        () => focus(o),
      ]),
      ["Close", close],
    ],
  );
  const buttons = $("panel").querySelectorAll("button");
  types.forEach((type, i) => {
    const v = venues[type],
      btn = buttons[i];
    btn.className = "transitcard";
    btn.setAttribute("aria-label", ITEMS[type].name);
    btn.innerHTML =
      '<img width="70" height="70" alt="" src="' +
      icons[type] +
      '">' +
      ITEMS[type].name +
      "<small>" +
      cash(quote(state, { type })) +
      "</small><small>" +
      v.hours.join(" · ") +
      " h</small><small>" +
      cash(v.fee) +
      (["teahouse","nightmarket"].includes(type) ? "/hour</small>" : "/show</small>");
    lockCard(btn, type);
  });
}
function sessionDesk(b) {
  close();
  if(!state.objects.includes(b)) return;
  screen=()=>sessionDesk(b);
  const status=sessionState(state,b);
  const pending=status==="Scheduled" || status==="Open";
  const at=sessionHour(b);
  const day=pending ? b.session.day : state.day+Number(state.clock>=at);
  const candidates=pending ? b.session.ids.map(id=>byId.get(id)).filter(Boolean) : sessionCandidates(state,b);
  const result=b.session ? "<small>"+status+" · Day "+b.session.day+" · "+
    b.session.served.length+"/"+b.session.ids.length+" attended · ₹"+
    b.session.served.length*sessionFee+" spent</small>" : "";
  const detail=teaching(b.type)?
    "Students with fewer credits get priority. Each attendee earns one extra class credit.":
    "Nearby residents with lower health get priority. Each checkup restores up to 12 health.";
  panel("<b>"+sessionType(b)+" · "+label(b)+"</b><p>"+detail+"</p>"+
    "<strong>Day "+day+" · "+at+":00–"+(at+2)+":00</strong>"+
    "<small>One session for up to three named residents. ₹"+sessionFee+" per arrival, subject to available funds.</small>"+
    result+(!candidates.length?"<small>No eligible residents right now.</small>":""),[
    ...(!pending?[["Schedule · up to ₹"+candidates.length*sessionFee,()=>{
      if(scheduleSession(state,b)) save(state);
      sessionDesk(b);
    },!candidates.length || state.money<sessionFee]]:[]),
    ...(status==="Scheduled"?[["Cancel session",()=>{
      delete b.session;
      save(state);
      sessionDesk(b);
    }]]:[]),
    ["Look inside",()=>lookInside(b)],
    ...candidates.map(p=>[p.name+" · "+(pending && b.session.served.includes(p.id)?"Attended":
      teaching(b.type)?study(p):p.health+"% health"),()=>profile(p)]),
    ["Back",()=>focus(b)],
  ]);
}
function educationDesk() {
  close();
  screen = educationDesk;
  const schools = state.objects.filter((o) => seats(o));
  panel(
    "<b>Education</b> · " +
      schools.reduce((n, o) => n + o.students, 0) +
      " students · " +
      (residents.filter((p) => p.degree || p.diploma).length+(state.localGraduates||0)) +
      " graduates<small>"+(state.schoolShort||0)+" waiting for school · 8 school days · 12 university days</small><small>Offices need graduates after two entry-level hires. Farms, shops and factories can hire without a diploma.</small>",
    [
      ...["school", "university"].map((type) => [
        ITEMS[type].name + " · " + cash(quote(state, { type })),
        () => placeService(type),
        !!needed(type),
      ]),
      ...schools.map((o) => [
        label(o) + " · " + o.students + "/" + seats(o),
        () => focus(o),
      ]),
      ["Done", close],
    ],
  );
  ["school", "university"].forEach((key, i) =>
    lockCard($("panel").querySelectorAll("button")[i], key),
  );
}

function tollPanel() {
  const q = build.at,
    gate = q?.road.toll;
  const issue = q && reserved(state.objects,{x:q.x,z:q.z,a:q.road.a,lotW:3,lotD:5.5})
    ? "Leave the flyover foundation clear" : tollSite(through.net(), q);
  const controls = [];
  if (q)
    showMark(
      { ...q.road, x: q.x, z: q.z, len: 1.1 },
      issue ? 0xff795d : 0x55eea6,
    );
  else mark.visible = false;
  if (gate) return manageToll(q.road);
  controls.push([
    "Install " + cash(tollCost),
    () => {
      if (issue || !spend(tollCost)) return;
      q.road.toll = { capital: tollCost, offset: q.along, rate: 2 };
      sound.play("build");
      close();
      changed();
      manageToll(q.road);
    },
    !!issue || state.money < tollCost,
  ]);
  const gates = state.objects.filter((o) => o.toll);
  panel(
    "<b>Visitor tolls</b><strong>" +
      cash(state.tollIncome || 0) +
      " this month</strong><small>" +
      (q
        ? issue || "Visitor route · ₹2 per trip"
        : "Tap a road carrying highway visitors") +
      "</small>",
    [
      ...controls,
      ["Done", close],
      ...gates.map((o, i) => [
        "Gate " + (i + 1) + " · " + cash(o.toll.month || 0),
        () => manageToll(o),
      ]),
    ],
  );
}
function manageToll(o) {
  close();
  const g = o.toll;
  const x = o.x + Math.cos(o.a) * g.offset,
    z = o.z - Math.sin(o.a) * g.offset;
  target.set(x, 0, z);
  const live = through
    .net()
    .entries.some((e) =>
      e.routes.some((r) => r.gates.some((g) => g.road === o)),
    );
  panel(
    '<b>Visitor toll</b><strong id="gateRevenue"></strong><section class="standing" id="passes"></section><small>' +
      (live
        ? "One fee per trip. Higher rates reduce visitor traffic."
        : "No visitor route. Check connections and road condition.") +
      " Residents, buses and service vehicles pass free.</small>",
    [
      ...(g.rate && o.cond!==0 ? [["Watch collectors",()=>{
        close();
        target.set(x,0,z);
        yaw=o.a+0.67;
        pitch=0.48;
        cam.zoom=7;
        zoom(1);
      }]] : []),
      ...rates.map((rate) => [
        rate ? cash(rate) : "Free",
        () => {
          g.rate = rate;
          draw();
          save(state);
          manageToll(o);
        },
        g.rate === rate,
      ]),
      [
        "Remove toll",
        () =>
          panel("Remove this toll without a refund?", [
            [
              "Remove toll",
              () => {
                delete o.toll;
                close();
                changed();
              },
            ],
            ["Keep", () => manageToll(o)],
          ]),
      ],
      ["Done", close],
    ],
  );
  screen = () => {
    if (!$("passes")) return;
    $("gateRevenue").textContent = cash(g.month || 0) + " this month";
    $("passes").textContent =
      (g.count || 0) +
      (g.count === 1 ? " paid trip · " : " paid trips · ") +
      cash(g.earned || 0) +
      " lifetime";
  };
  screen();
}
function tollTool() {
  close();
  build = { tollTool: true, group: "Roads", type: "toll" };
  bar();
  refresh();
}

function signalPanel() {
  const q = build.at;
  const road = q?.road;
  let hint = "Tap a junction or a straight crossing";
  let valid = false;
  if (q) {
    const near = through
      .net()
      .lights.find((j) => !j.unsignalled && Math.hypot(q.x - j.x, q.z - j.z) < 5);
    valid =
      !near && !reserved(state.objects,{...q,a:road.a,lotW:2,lotD:2}) &&
      (!road.toll || Math.abs(q.along - road.toll.offset) > 3) &&
      !Number.isFinite(road.signal) &&
      (q.junction || Math.abs(q.along) <= road.len / 2 - 3);
    hint = valid
      ? q.junction ? "Junction · Control all approaches" : "Pedestrian crossing"
      : near || Number.isFinite(road.signal)
        ? "Already signalled nearby"
        : "Leave 3 m at each end";
    showMark(
      { ...road, x: q.x, z: q.z, len: 1.5 },
      valid ? 0x46dda4 : 0xf47359,
    );
  } else mark.visible = false;
  panel(hint, [
    [
      "Install ₹750",
      () => {
        if (!valid || !spend(750)) return;
        road.signal = q.along;
        sound.play("build");
        close();
        changed();
      },
      !valid || state.money < 750,
    ],
    ["Done", close],
  ]);
}
// Keep roadside guides outside the build spec so a tap still places one item.
const roadsideTiles = new WeakMap();
function outdoorPoint(tool, p) {
  const tiles = roadsideTiles.get(tool);
  const tile = tiles && nearestCell(tiles, p);
  if (tile && Math.hypot(p.x-tile.x, p.z-tile.z) <= 1.15 &&
      fits({...tool, x:tile.x, z:tile.z, a:tile.a})) return tile;
  return p;
}
function drawPaving() {
  renderPavers(state,build?.paving ? build.batch : [],build?.erase);
}
function openTiles(erase=false) {
  close();
  build={type:"paver",group:"Roads",paving:true,erase:erase===true,finish:"Stone",a:0,batch:[],snap:true};
  bar();
  tilePanel();
}
function tilePanel() {
  const b=build, n=b.batch.length;
  drawPaving();
  const reset=()=>{b.anchor=null;b.batch=[];tilePanel();};
  const cost=pavingCost(b.batch);
  const action=b.erase ? "Remove "+n : "Lay "+n+" · ₹"+cost;
  const hint=b.erase ? "Drag to select tiles. Tap to toggle. Two fingers move the map." :
    b.area ? (b.anchor ? "Tap the opposite corner to preview the area." : "Tap the first corner.") :
    "Tap gaps to fit tiles automatically. Tap a preview again to deselect.";
  panel(b.erase ? "<b>Demolish tiles</b><small>"+hint+"</small>" : "<b>Tiles</b> · ₹"+tilePrice+"/m² · Private yards excluded<small>"+hint+"</small>",[
    [action,()=>{
      if(!n) return;
      if(b.erase) {
        const selected=new Set(b.batch);
        b.undo=state.pavers;
        state.pavers=removePavers(state,selected);
      }
      else {
        if(!b.batch.every(q=>canPave(state,q,through.net().ramps))) {
          note("The site changed. Select a clear spot.");
          return reset();
        }
        if(!spend(cost)) return;
        (state.pavers??=[]).push(...b.batch);
      }
      groundCover();
      if(!save(state)) note("Could not save this city");
      hud();
      reset();
    },!n || (!b.erase && cost>state.money)],
    ...(b.erase?[]:Object.keys(finishes).map(name=>[name,()=>{
      b.finish=name;b.erase=false;
      b.batch.forEach(q=>q.finish=name);
      tilePanel();
    },b.finish===name])),
    ...(!b.erase ? [
      [b.area?"Single tile":"Fill area",()=>{b.area=!b.area;reset();}],
      [b.snap?"Snap on":"Snap off",()=>{b.snap=!b.snap;tilePanel();}],
      ["Turn",()=>{
        const angle=((b.batch[0]?.a??b.a)+Math.PI/12)%Math.PI;
        if(n) {
          const {x,z,finish}=b.batch[0];
          const turned=fitPaver(state,{x,z,a:angle,finish},through.net().ramps);
          if(!turned) return note("No room to turn here");
          b.batch[0]=turned;
          if(b.anchor) b.anchor=turned;
        }
        b.a=angle;
        b.snap=false;
        tilePanel();
      },n>1],
    ]:[]),
    ...(b.erase && b.undo ? [["Undo removal",()=>{
      state.pavers=b.undo;
      delete b.undo;
      groundCover();
      if(!save(state)) note("Could not save this city");
      reset();
    }]] : []),
    [b.erase?"Lay tiles":"Erase",()=>{delete b.undo;b.erase=!b.erase;reset();}],
    ["Clear",reset,!n],["Done",close],
  ]);
  const row=$("panel").lastElementChild;
  row.classList.add("paverTools");
  if(!b.erase) {
    const palette=document.createElement("div");
    palette.className="paverPalette";
    row.prepend(palette);
    for(const btn of [...row.children]) {
      const name=btn.textContent;
      if(!finishes[name]) continue;
      btn.dataset.finish=name;
      btn.setAttribute("aria-pressed",String(b.finish===name));
      finishes[name].forEach((color,i)=>btn.style.setProperty("--tone"+i,"#"+color.toString(16).padStart(6,"0")));
      palette.append(btn);
    }
  }
}
function pickPaver(p) {
  const b=build;
  if(!(b.area && b.anchor && !b.erase) && privateLotAt(state,p))
    return note("Resident-owned lot · Buy back the home to edit tiles");
  if(b.erase) {
    const q=renderPavers.tileAt(p);
    if(!q) return note("Tap a paving tile");
    if(b.batch.includes(q)) b.batch=b.batch.filter(t=>t!==q);
    else b.batch.push(q);
  } else if(b.area && b.anchor) {
    const area=paverArea(b.anchor,p);
    if(!area.length) return note("Select up to 256 tiles at a time");
    const valid=area.map(q=>fitPaver(state,q,through.net().ramps)).filter(Boolean);
    if(!valid.length) return note("Choose clear land");
    if(valid.length<area.length) note("Skipped occupied or unavailable tiles");
    b.batch=valid.map(q=>({...q,finish:b.finish}));
    b.anchor=null;
  } else {
    const chosen=tileAtPoint(b.batch,p);
    if(chosen && !b.area) b.batch=b.batch.filter(q=>q!==chosen);
    else {
      const current=b.area?[]:b.batch;
      const plan={objects:state.objects,
        pavers:[...(state.pavers||[]),...current]};
      const target=b.snap?snapPaver(plan,p,b.a):{x:p.x,z:p.z,a:b.a};
      const q=fitPaver(plan,target,through.net().ramps);
      if(!q || (!b.area && !tileAtPoint([q],p)))
        return note("Tap exposed ground outside the building");
      q.finish=b.finish;
      if(b.area) b.anchor=q;
      b.batch=[...current,q];
    }
  }
  tilePanel();
}
function exportDesk(farm){
  close();
  function display(){
    if(!state.objects.includes(farm)) return close();
    const order=farm.shipment||exportOffer(farm,state.day);
    const now=state.day*24+state.clock;
    const bill=invoice(order.due?order:{...order,due:now+order.hours},now);
    const last=farm.lastExport;
    const done=last?.day===state.day && !farm.shipment;
    const truck=state.trips?.find(t=>t.grainExport && t.mill===farm.id);
    const actions=[];
    if(truck) actions.push(["Follow truck",()=>watchTrip(truck)]);
    if(!visiting && !done && !farm.shipment) actions.push(["Send "+order.kg+" kg",()=>{
      if(order.day!==state.day) return display();
      const error=dispatchExport(state,farm);
      if(error) return note(error);
      save(state);
      display();
    }]);
    const due=order.due;
    const report=done?"<b>Order delivered · New offer tomorrow</b>":
      "<b>"+(due?"Export in transit":"Today's export order")+"</b>"+
      "<strong>"+order.kg+" kg × "+cash(order.rate)+" = "+cash(order.gross)+"</strong>"+
      "<small>"+(due?"Due in "+Math.max(0,due-now).toFixed(1)+" game hours":
        "Deliver within "+order.hours+" game hours of dispatch. Uses stored grain, including reserves.")+
      "<br>Truck −"+cash(order.truck)+" · Handling −"+cash(order.handling)+
      "<br>Late −₹500 per started hour, capped at 40% of gross.</small>"+
      "<b>Estimated payout · "+cash(bill.net)+"</b><small>Paid when the truck reaches the highway.</small>";
    panel(report+(last?"<section class='tradeToday'><b>Last delivery · "+last.kg+" kg</b><small>Gross "+cash(last.gross)+
      " · Truck −"+cash(last.truck)+" · Handling −"+cash(last.handling)+" · Late −"+cash(last.penalty)+
      "</small><strong>Received "+cash(last.net)+"</strong></section>":"")+
      "<small>In barn · "+(farm.grain||0)+" kg</small>",[...actions,["Farm storage",()=>storageDesk(farm)],["Close",close]]);
  }
  screen=display;
  display();
}
function storageDesk(farm){
  close();
  function display(){
    if(!state.objects.includes(farm)) return close();
    const truck=state.trips?.find(t=>(t.grainBuyer || t.grainExport) && t.mill===farm.id);
    const buyer=buyerOrder(farm,state.day);
    const pickup=farm.lastPickup;
    const options=[];
    function policy(hold,sell){
      farm.holdGrain=hold;
      farm.sellAll=sell;
      schedule(state);
      save(state);
      display();
    }
    if(!visiting){
      if(!farm.holdGrain) options.push(["Keep for shops",()=>policy(true,false)]);
      if(farm.holdGrain || farm.sellAll) options.push(["Reserve 20%",()=>policy(false,false)]);
      if(!farm.sellAll) options.push(["Allow all pickups",()=>policy(false,true)]);
      if(!farm.largeSilo) options.push(["Expand to "+grainCapacity(farm)*6+" kg · "+cash(siloCost),()=>{
        if(!farm.largeSilo && spend(siloCost)){
          farm.largeSilo=true;
          updateHarvest(state);
          save(state);
          hud();
          display();
        }
      }]);
    }
    if(truck) options.unshift([truck.grainExport?"Follow export":"Follow buyer",()=>watchTrip(truck)]);
    options.unshift(["Export order",()=>exportDesk(farm)]);
    const b=farm.trade?.day===state.day?farm.trade:{};
    panel(granaryReport(farm,state.day)+
      "<small>10:00 · Ripe crops arrive. Excess waits in the field. Shops buy first at ₹2/kg.</small>"+
      "<small>14:00–20:00 · "+buyer.name+" wants up to "+buyer.kg+" kg at ₹25/kg. Minimum 40 kg.</small>"+
      (pickup?"<small>Last pickup · "+pickup.buyer+" · "+pickup.kg+" kg · +"+cash(pickup.total)+"</small>":"")+
      "<small>"+(truck?tripStatus(state,truck):!storageReady(farm)?"Check the access road and storage condition.":
        farm.holdGrain?"Automatic pickups paused.":farm.pickupDay===state.day?
        "Buyer collected today":"Buyers take only surplus above your reserve.")+"</small>"+
      "<small>Today · Shops "+(b.deliveries||0)+" kg · Exports "+(b.exports||0)+" kg</small>",[...options,["Building",()=>focus(farm)],["Close",close]]);
  }
  screen=display;
  display();
}
function refresh() {
  if(build?.paving) return tilePanel();
  if (
    build &&
    !build.original &&
    !build.deal &&
    !build.lineTool &&
    needed(build)
  )
    return milestones();
  if (build?.lineTool) return linePanel();
  if (build?.tollTool) return tollPanel();
  if (build?.signalTool) return signalPanel();
  if (build && !build.original) {
    if (build.deal) return dealPanel();
    if (
      build.type === "flat" ||
      build.type === "farm" ||
      build.industrial ||
      build.office
    )
      return zonePanel();
    if (linearTool()) return roadPanel();
  }
  if (build) {
    const it = ITEMS[build.type],
      move = build.original;
    if (!move && ["tree", "bench", "trafficPost"].includes(build.type) && build.x === undefined) {
      const tiles = frontage(state.objects, fits).filter(q => q.row === 0 &&
        fits({...build, x:q.x, z:q.z, a:q.a}));
      roadsideTiles.set(build, tiles);
      drawZones(state);
      showCells(tiles, [], "house");
    }
    if (build.x === undefined)
      return panel(
        it.line && !move
          ? build.from
            ? "Tap where it ends."
            : "Tap where it starts."
          : build.type === "bin"
            ? "Tap a street to snap a bin to its curb"
            : `Tap or drag on land to ${move ? "move" : "place"} ${label(build)} ${move ? "" : "₹" + quote(state, build)}`,
        [...undoOptions(), ["Done", close]],
      );
    const cover = protections.find((p) => p.type === build.type);
    if (cover && !units[build.type]) highlight(build, cover.range);
    if (build.type === "store") highlight(build, walkRange);
    if (ITEMS[build.type]?.radius) highlight(build, ITEMS[build.type].radius);
    if (build.type === "sewer") highlight(build,odorRadius);
    if (resourceFor(build) && build.type !== "recycling")
      highlight(
        build,
        build.type === "solar"
          ? radius(build)
          : build.type === "landfill"
            ? 18
            : 7,
      );

    const ok =
        fits(build) &&
        (build.type !== "bin" || build.curb) &&
        (!build.type.startsWith("bus") || roadside(state.objects, build, 4.5)),
      cost = move ? 0 : quote(state, build);
    const layout = [...state.objects.filter((o) => o !== move), build];
    const home = outdoorKind(build.type) === state.request?.type && requester(state)?.home;
    const district = sights[build.type] || ["granary","sewer"].includes(build.type) ? drainAt(state, build) : null;
    const pump = build.type === "sewer" && pumpReport(state, {
      ...build, level:move?.level ?? build.level, cond:move?.cond,
      funding:funding(state,"water"),
    }, district, true);
    const guidance = sights[build.type] ? (district==null?"Place beside a highway-linked street":
      it.w+"×"+it.d+" · "+cash(sights[build.type].ticket)+" per visitor · Decorate within 10 m")
      : plants[build.type] ? "Boosts tourism within 10 m of an attraction" : build.type==="granary" ? (district==null?
      "Place within 7 m of a highway-linked street":
      grainCapacity(build)+" kg · Farms on this network · "+state.objects.filter(f=>f.type==="farm" && f.marketId===district).length) : it.policing || ITEMS[build.type]?.benefit || (pump
      ? pump.title + "<small>" + pump.detail + "</small><small>" + pumpBuffer(state.objects,build) + "</small>"
      : build.type === "store"
      ? (build.special === "Hotel" || build.special === "Restaurant"
          ? "Build within 8 m of a street used by highway visitors for " +
            (build.special === "Hotel" ? "overnight bookings." : "evening diners.")
          : "The ring shows nearby homes. Customers can travel farther by car.") +
          " Needs staff, water and power."
      : build.type === "shelter"
      ? "120 places per level · Keep entrances beside a street within 26 m walking distance of homes"
      : build.type === "landfill"
        ? "Pollution 18 m · " + impact(build)
        : build.type === "solar"
          ? "Road within 7 m · Noise " + radius(build) + " m · " + impact(build)
          : resourceFor(build)
            ? build.type === "recycling"
              ? "Place beside a road"
              : (build.regional ? "5× capacity" : resourceFor(build).name) +
                " · Within 7 m of linked road"
            : build.type === "bridge"
              ? "Connect both ramps"
              : build.type === "circle"
                ? "Connect streets to the rim"
                : home
                  ? nearby(home, build)
                    ? "♥ Within reach"
                    : "Outside request area"
                  : "Good spot");
    const warning = blocked(layout);
    const offline = (pump || sights[build.type] || build.type==="granary") && district == null;
    showMark(build, ok ? (warning || offline ? 0xf2b84b : 0x3ddc84) : 0xe5484d);
    return panel(
      `${label(build)} · ₹${cost} · ${build.type === "bin" && !build.curb ? "Tap a street beside the curb" : !ok ? "Outside owned land or obstructed" : warning ? "Warning — blocked entrance" + (pump ? " · " + guidance : "") : guidance}`,
      [
        ...(!ok && corners(build).some(([x,z])=>!owns(state,x,z)) ? [["Buy land",landShop]] : []),
        [
          offline ? (move ? "Move offline" : "Build offline") : move ? "Move here" : "Build",
          () => {
            if (!ok) return;
            if (move) {
              if (build.type === "road") removeTrees([build]);
              if (privateLot(move)) delete move.roadId;
              for (const p of people(state))
                if (p.dest === move.id) {
                  if (!p.path?.length)
                    Object.assign(p, facility(build).entrance);
                  delete p.dest;
                }
              Object.assign(move, { x: build.x, z: build.z, a: build.a });
              close();
              if (move.type === "sewer") sel = move;
              changed();
              return;
            }
            if (!spend(cost)) return;
            const o = make(build.type, build.x, build.z, build.a, build.len);
            o.capital = cost;
            if (o.type === "store") Object.assign(o, {
              special: build.special, shopStyle: build.shopStyle, zoned: true
            });
            if (build.generator) o.generator = true;
            if (build.regional) o.regional = true;
            if (build.level) o.level = build.level;
            if (build.surface) o.surface = build.surface;
            if (build.unlock)
              Object.assign(o, {
                unlock: build.unlock,
                level: build.level,
                special: build.special,
              });
            o.newUntil = state.day * 24 + Math.floor(state.clock) + 6;
            state.objects.push(o);
            rememberBuild(state, o);
            wishRing.visible = false;
            if (it.line) build.from = build.end;
            delete build.x;
            mark.visible = false;
            hover = null;
            if (o.type === "sewer") {
              close();
              sel = o;
            }
            changed();
            animatePlacement(o);
          },
          !ok || (!move && cost > state.money),
        ],
        ...(!move && departments[department(build)]
          ? [
              [
                needed("extension")
                  ? "Upgrade 🔒 " + needed("extension")
                  : "Tier " +
                    (build.level || 1) +
                    " · " +
                    cash(
                      Math.round(operating(state, { ...build, capital: cost })),
                    ) +
                    "/wk",
                () => {
                  build.level = ((build.level || 1) % 3) + 1;
                  refresh();
                },
                !!needed("extension"),
              ],
            ]
          : []),
        ...(build.type === "store" || (it.line && !move)
          ? []
          : [
              [
                "Turn",
                () => {
                  build.a += Math.PI / 12;
                  refresh();
                },
              ],
            ]),
        ["Done", close],
      ],
    );
  }
  if (!sel) return;
  showMark(sel, 0xf2b84b);
  const o = sel,
    it = ITEMS[o.type],
    f = facility(o);
  let html =
    "<b>" +
    label(o) +
    "</b> · " +
    (privateLot(o)
      ? propertyStatus(o)
      : cash(Math.round(operating(state, o))) + "/wk") +
    (o.attached === false ? " · Needs linked road" : "") +
    (o.tunnel ? " · Tunnel" : "");
  const actions = [];
  const pay = (cost, fn) => () => {
    if (spend(cost)) {
      fn();
      changed();
    }
  };
  if (o.units) return homePanel(o);
  if (modes[o.type]) {
    const serving = lines.filter((r) => r.line.ids.includes(o.id));
    html += " · " + serving.length + " routes";
    actions.push(
      ["Start route", () => startRoute(o)],
      ...serving.map((r) => [
        r.line.mode + " " + r.line.id,
        () => lineInfo(r.line.id),
      ]),
    );
  }
  if (o.type === "school" || o.type === "university") {
    html +=
      " · " +
      (o.students || 0) +
      "/" +
      seats(o) +
      " enrolled · " +
      (o.graduates || 0) +
      " graduated";
    actions.push(["Education", educationDesk]);
  }
    if (o.type === "bin") {
      html +=
        capacityBar(o.waste || 0, binLimit(o), "Street waste · kg") +
        "<small>" +
        (o.uses || 0) +
        " uses · " +
        (o.collected ? "Last pickup on day " + o.collected : "No pickups yet") +
        "</small>";
      if(collectionEnabled(state)) actions.push(["Garbage collection", garbageDesk]);
      else html+="<small>Village sweep at 06:00 · City trucks unlock at 500 residents</small>";
    }
  if (!o.fixed) {
    if (o.type === "road") {
      html +=
        " · " +
        (o.load || 0) +
        "% capacity" +
        (o.surface==="express"?" · Fast through route":"") +
        " · "+(trafficDemand(state.clock).peak || "Off peak") +
        (o.load > 100 ? " · Traffic noise" : "") +
        (o.flooded ? " · Flooded · Add drainage capacity" : "");
      if(o.flyover) html+="<small>Paired ramps · Two ground cells reserved · "+(o.median?"Median":"Ground")+" pillar</small>";
      if(o.controlled) html+="<small>Flyover · Access at the two ends only. Local roads pass underneath.</small>";
      else actions.push([
        o.toll
          ? "Toll · " + cash(o.toll.rate)
          : needed("toll")
            ? "Toll 🔒 " + needed("toll")
            : "Add toll",
        () => (o.toll ? manageToll(o) : tollTool()),
        !o.toll && !!needed("toll"),
      ]);
      if (!o.wide) {
        const wider = { ...o, wide: true, original: o };
        const fee = Math.ceil((o.capital ?? capitalCost(o)) * 1.25);
        const clear = fits(wider);
        const locked = (o.surface||"asphalt")==="asphalt"?0:needed("wide");
        actions.push([
          locked
            ? "4 lanes 🔒 " + locked
            : "4 lanes · " + cash(fee) + (clear ? treeNotice([wider]) : ""),
          pay(fee, () => {
            removeTrees([wider]);
            Object.assign(o, {
              wide: true,
              capital: (o.capital ?? capitalCost(o)) + fee,
              surface: "asphalt",
              level: Math.max(2, o.level),
              cond: 100,
            });
          }),
          !!locked || !clear || state.money < fee,
        ]);
        if(!clear){
          const obstacle=state.objects.find(b=>b!==o && !ITEMS[b.type]?.line &&
            !(b.type==="bin" && b.street) && !["tree","gate","bridge","circle"].includes(b.type) && hit(b,wider));
          const reason=spanIssue(wider,state.objects);
          html+="<small>"+(reason || (obstacle?"Move "+label(obstacle)+" out of the wider road.":
            corners(wider).some(([x,z])=>!owns(state,x,z))?"Buy the land along the road first.":
            "Clear pending zones or riverbank space on both sides."))+"</small>";
          if(obstacle) actions.push(["Show obstruction",()=>focus(obstacle)]);
        }else if(state.money<fee) html+="<small>Need "+cash(fee-state.money)+" more to widen.</small>";
      } else html += " · 4 lanes";
      if (Number.isFinite(o.signal))
        actions.push([
          "Remove lights",
          () => {
            delete o.signal;
            changed();
          },
        ]);
    }
    const repair = repairPrice(o),
      cost = expansion(o);
    html += ` · Level ${o.level} · ${Math.round(o.cond)}% condition`;
    if (o.type === "sewer") {
      showPipes(state.objects);
      const report = pumpReport(state, o, o.drainId);
      html += '<section class="lotPreview"><b>' + report.title + '</b>' +
        (o.capacity ? '<progress max="' + o.capacity + '" value="' + o.used + '"></progress>' : '') +
        '<small>' + report.detail + '</small></section>';
      highlight(o,odorRadius);
      const truck = state.trips?.find(t=>t.kind==="tanker" && t.base===o.id);
      html += "<small>"+pumpBuffer(state.objects,o)+"</small><small>"+
        (truck ? tripStatus(state,truck) : "Tanker · Daily drain cleaning and emergency pickups")+
        " · "+(o.rounds||0)+" trips · "+Math.round(o.hauled||0)+" L collected</small>";
      if (truck) actions.push(["Follow tanker",()=>watchTrip(truck)]);
      actions.push(["View sewer network",utilityDesk]);
    }
    if (f.capacity) html += " · Capacity " + f.capacity;
    if (o.type === "lamp")
      html +=
        "<small>" +
        (o.cond
          ? "Light radius " + lampRadius(o).toFixed(1) + " m"
          : "Dark · repair lamp") +
        (o.level < 3
          ? " · Extend to " +
            lampRadius({ level: o.level + 1 }).toFixed(1) +
            " m"
          : "") +
        "</small>";
    if (venues[o.type]) {
      const v = venues[o.type],
        show = o.show;
      html +=
        "<small>" +
        v.hours.map((h) => h + ":00").join(" · ") +
        " · " +
        cash(v.fee + 2 * (o.level - 1)) +
        (["teahouse","nightmarket"].includes(o.type)
          ? "/hour + ₹3/guest</small>"
          : "/show + ₹3/guest</small>");
      if (show)
        html +=
          '<section class="standing">' +
          (showing(state, o)
            ? "Live"
            : ["teahouse","nightmarket"].includes(o.type)
              ? "Last menu"
              : "Last show") +
          " · " +
          show.title +
          " · " +
          show.audience.length +
          " guests · " +
          cash(show.income) +
          "</section>";
      html +=
        "<small>" +
        (o.performances || 0) +
        (["teahouse","nightmarket"].includes(o.type)
          ? " hours open · "
          : o.performances === 1
            ? " show · "
            : " shows · ") +
        cash(o.boxOffice || 0) +
        " lifetime</small>";
    }
    if (o.cars?.length) {
      const statuses = o.cars.map((id) => state.vehicles[id]?.status);
      html +=
        " · " +
        statuses.filter((t) => t === "Parked").length +
        " parked · " +
        statuses.length +
        " reserved";
      if (statuses.includes("Blocked"))
        html += " · Driveway blocked. Connect the lot to a road.";
      const trips = statuses.filter((t) => t === "Leaving" || t === "Arriving");
      if (trips.length) html += " · " + trips.join(", ");
    }
    if (slots(o)) {
      actions.push([
        "Jobs · " + ((o.staff || 0) + (o.localStaff || 0)+(o.visitingStaff||0)) + "/" + slots(o),
        () => jobPanel(o),
      ]);
      if (o.investor) html += " · " + o.investor;
    }
    if(sights[o.type]){
      const today=o.tour?.day===state.day?o.tour:null;
      html+="<strong>Today · "+(today?.visits||0)+" visitors · "+cash(today?.income||0)+"</strong>"+
        "<small>"+(o.connected?"09:00–18:00 · "+cash(sights[o.type].ticket)+" per visitor":"Needs a street linked to the highway")+
        "<br>Scenery "+(o.appeal||0)+"/100 · Mix trees, bushes and benches within 10 m to attract more visitors.</small>";
    }
    if(o.type==="granary"){
      actions.unshift(["Manage grain",()=>storageDesk(o)]);
      html+=granaryReport(o,state.day);
      const sites=state.objects.filter(f=>f.type==="farm" && f.marketId!=null && f.marketId===o.marketId);
      const depots=state.objects.filter(d=>d.type==="granary");
      const nearest=sites.filter(f=>localStores(f,depots)[0]===o).length;
      html+="<small>Closest to "+nearest+" of "+sites.length+" connected farms · "+
        sites.reduce((sum,f)=>sum+(f.fieldGrain||0),0)+" kg waiting on this network</small>";
    }
    if (o.type === "farm"){
      const stores=localStores(o,state.objects);
      const next=stores.find(d=>(d.grain||0)<grainCapacity(d));
      if(next) html+="<small>Next delivery · Nearest available storage · "+Math.round(Math.hypot(next.x-o.x,next.z-o.z))+" m</small>";
      const room=stores.reduce((sum,d)=>sum+grainCapacity(d)-(d.grain||0),0);
      if(stores.length){
        const destination=next||stores[0];
        actions.unshift(["Farm storage",()=>focus(destination)]);
      }
      if(!visiting) actions.push(["Build storage",()=>startCatalogBuild("Zones",{type:"granary"})]);
      if(o.fieldGrain){
        html+="<strong>"+o.fieldGrain+" kg waiting · Sowing paused</strong>"+
          "<small>Grain remains in the trailer and under covers. "+
          (!o.roadConnected?"Reconnect the field to the road network.":!stores.length?"Build Farm storage on this road network.":!room?"Sell grain or expand storage to clear the field.":"Check field condition and access.")+"</small>";
      }else{
        html+="<small>"+(stores.length?room+" kg free on this network":"Build Farm storage before harvest to keep sowing.")+"</small>";
        html+="<small><b>"+farmStatus(o,state.clock)+"</b></small>"+cropReport(o);
      }
      if(!o.winter && !o.fieldGrain) html+="<small>"+
        "Harvest every 14 growing days · Winter pauses growth"+
        "<br>Shops collect at 10:00 · Peak harvest in autumn</small>";
      if(o.winter) html+="<small>Equipment parked until spring</small>";
      else if(o.fieldNeed) html+="<small>"+summerReport(o)+"</small>";
      else if(o.drip) html+="<small>Drip irrigation · "+(o.irrigated?
        "Active · +20% yield · "+dripWater+" L/day":"Waiting for spare water or service")+"</small>";
      if(!o.winter && !o.drip){
        if(!o.fieldNeed) html+="<small>Drip irrigation adds 20% yield using "+dripWater+" L/day of spare water. In summer it halves field water demand.</small>";
        actions.push(["Install drip · "+cash(dripCost),pay(dripCost,()=>{o.drip=true;})]);
      }
    }
    if (o.type === "store" && !needed("farm"))
      html +=
        "<small>Local produce · " +
        Math.round((o.localShare || 0) * 100) +
        "% of " +
        (o.produceNeed || 0) +
        " kg/day</small>";
    if (ITEMS[o.type]?.policing) {
      highlight(o,ITEMS[o.type].radius);
      const count=through.net().lights.filter(j=>j.officer===o).length;
      html += "<small>"+ITEMS[o.type].policing+" · Directing "+count+" junctions</small>";
    }
    if (ITEMS[o.type]?.benefit) {
      if (ITEMS[o.type].radius) highlight(o, ITEMS[o.type].radius);
      html += "<small>" + ITEMS[o.type].benefit + " · " + (o.coveredHomes || 0) + " buildings covered</small>";
    }
    if (o.type === "factory") {
      highlight(o, 24);
      const status=!o.connected ? "Check road and utilities" : !utilization(o) ?
        (o.manual ? "Hiring paused" : "Waiting for workers") :
        state.clock<8 || state.clock>=18 ? "Shift starts at 08:00" :
        o.raw ? "Producing goods" : "Waiting for raw materials";
      html+="<small>"+status+" · "+(o.stock||0)+" in stock</small>";
      html += "<small>Noise 15 m · Pollution 24 m · " + impact(o) + "</small>";
      if (!o.filters) html += " · Filters at level 3";
      else html += " · Filtered";
    }
    if (o.type === "bank") {
      const customers = ledger(state, o);
      html +=
        "<small>Citywide · " +
        customers.length +
        " accounts · " +
        cash(customers.reduce((n, a) => n + a.savings, 0)) +
        " saved</small>";
      actions.push(["Accounts", () => bankPanel(o)]);
    }
    if (
      ["recycling", "landfill", "security", "clinic", "firehouse"].includes(
        o.type,
      )
    ) {
      const t = state.trips?.find((t) => t.base === o.id);
      if (t)
        actions.push(["Follow " + vehicleName(state, t), () => watchTrip(t)]);
      else
        html +=
          "<small>Fleet · " + (o.cond ? "Ready" : "Needs repair") + "</small>";
    }
    const resource = resourceFor(o);
    if (resource) {
      if (o.type !== "recycling")
        highlight(
          o,
          o.type === "solar" ? radius(o) : o.type === "landfill" ? 18 : 7,
        );
      if (o.type === "solar")
        html +=
          "<small>" +
          (o.attached && o.cond
            ? "Noise " + radius(o) + " m · " + impact(o)
            : "Offline · No noise") +
          "</small>";
      html +=
        "<div>" +
        o.used +
        "/" +
        o.capacity +
        " " +
        resource.unit +
        " · " +
        (resource === utilities.recycling ? "by truck" : "Road network") +
        "</div>";
      if (o.type === "landfill") {
        html += "<small>" + impact(o) + "</small>";
        const linked = !!o.stored && recyclerFor(state, o);
        html += capacityBar(o.stored || 0, landfillLimit(o), "Stored · kg");
        if (o.stored)
          html +=
            "<small>" +
            (linked
              ? o.emptying
                ? "Incoming waste paused · Trucks collect 06:00–21:00"
                : "Recycle stored waste by truck, or expand capacity."
              : "Connect a recycling centre by road or expand capacity.") +
            "</small>";
        actions.push(
          [
            o.emptying ? "Resume collection" : "Send to recycling",
            () => {
              o.emptying = !o.emptying;
              settle(state);
              schedule(state);
              save(state);
              hud();
              refresh();
            },
            !o.emptying && (!linked || !o.cond),
          ],
          ["Garbage collection", garbageDesk],
        );
      } else if (o.type === "recycling") {
        html +=
          "<small>" +
          (o.recovered || 0).toLocaleString() +
          " kg recycled to date</small>";
        actions.push(["Landfills", garbageDesk]);
      }
    }
    if (o.type === "graveyard") {
      html +=
        capacityBar(plotCount(o), plotLimit(o), "Burial plots") +
        (o.wall
          ? capacityBar(wallCount(o), wallLimit(o), "Memorial wall")
          : "<small>A memorial wall relocates existing memorials, preserving names and family visits. Adds 120 spaces per level.</small>") +
        "<small>" +
        waiting(state) +
        " waiting citywide</small><details><summary>Memorial register</summary>" +
        [...(o.wallNames || []), ...(o.memorials || [])]
          .map((m) => "<small>" + m.name + " · Day " + m.day + "</small>")
          .join("") +
        "</details>";
      if (!o.wall)
        actions.push([
          "Build memorial wall ₹1,800",
          pay(1800, () => {
            o.wall = true;
            o.capital = (o.capital ?? capitalCost(o)) + 1800;
          }),
          !o.cond || state.money < 1800,
        ]);
      actions.push(["Deaths", () => deathReport()]);
      actions.push([
        "Another graveyard",
        () => placeService("graveyard"),
        !!needed("graveyard"),
      ]);
    }
    if (teaching(o.type) || ["security","firehouse","clinic"].includes(o.type))
      html += "<small>Citywide service · Connect by road" +
        (o.type==="school" ? " · Automatic school bus for long trips" : "") + "</small>";
    if(o.type==="security") actions.unshift(["Night patrol",()=>patrolDesk(o)]);
    const service = protections.find((r) => r.type === o.type);
    if (service && o.cond && !units[o.type]) highlight(o, service.range);
    if (o.type === "shelter") {
      html += "<small>" + bunkerCapacity(o) + " places · 26 m maximum route along streets</small>";
      actions.push(["Bunker capacity", bunkerDesk]);
    } else if (service && !units[o.type])
      html += " · " + service.risk + " cover " + service.range + " m";
    if (privateLot(o)) {
      html += propertyAlerts(o) + "<details><summary>Business today</summary>"+businessReport(state,o)+"</details>";
      if (o.type === "factory" || o.type==="granary") {
        const t = state.trips?.find((t) => t.mill === o.id);
        if (t)
          actions.push(["Follow " + tripStatus(state, t), () => watchTrip(t)]);
      }
    }
    if (o.type === "store")
      html +=
        people(state).filter((p) => p.dest === o.id && p.activity === "Queuing")
          .length +
        " waiting";
    if (!privateLot(o))
      actions.push(
        ["Repair ₹" + repair, pay(repair, () => (o.cond = 100)), !repair],
        ...(!o.investor && !plants[o.type] && o.type !== "road"
          ? [
              [
                needed("extension")
                  ? "Extend 🔒 " + needed("extension")
                  : "Extend ₹" + cost,
                pay(cost, () => extend(o)),
                !!needed("extension") || o.level >= 3 || cost > state.money,
              ],
            ]
          : []),
      );
  }
  if (teaching(o.type) || o.type==="clinic") {
    actions.unshift([sessionType(o)+" · "+sessionState(state,o),()=>sessionDesk(o)]);
    if(o.type==="clinic") html+="<small>"+(o.patients||0)+" covered · "+
      (o.visits||0)+" visits · Walk-ins 08:00–15:00</small>";
    else html+="<small>Classes 08:00–15:00 · "+(o.roll?.day===state.day?o.roll.count:0)+" in today's register</small>";
  }
  if (["flat","company","factory","store","clinic","school","university"].includes(o.type))
    actions.unshift(["Look inside",()=>lookInside(o)]);
  if (!o.fixed && !o.investor) actions.push(["More", () => propertyMenu(o)]);
  const visitors = residents.filter(
    (p) => p.dest === o.id && !["Home", "Sheltering"].includes(p.activity),
  );
  if (o.lastVisit && !venues[o.type])
    html +=
      "<p>" +
      o.visits +
      (o.visits === 1 ? " visit · Day " : " visits · Day ") +
      o.lastVisit.day +
      " · " +
      o.lastVisit.name +
      " · " +
      o.lastVisit.action +
      "</p>";
  if ((venues[o.type] || privateLot(o)) && visitors.length) {
    actions.push([
      "Visitors · " + visitors.length,
      () =>
        panel("<b data-submenu>Visitors</b>", [
          ["Back", refresh],
          ...visitors.map((p) => [p.name + " · " + doing(p), () => profile(p)]),
        ]),
    ]);
  } else
    for (const p of visitors)
      if (!o.units?.some((u) => u.family?.includes(p)))
        actions.push([p.name + " · " + doing(p), () => profile(p)]);
  actions.push(["Close", close]);
  panel(html, actions);
}
const groups = [
  [
    "Zones",
    "▦",
    [
      ["flat", { special: "Residential" }],
      ["factory", { industrial: true, special: "Industrial" }],
      ["farm", { special: "Agriculture" }],
      ["granary"],
      ["company", { office: true, special: "Office" }],
      ["flat", { roomsPerFloor: 5 }],
      ["flat", { rich: true }],
      ["flat", { rich: true, roomsPerFloor: 5 }],
    ],
  ],
  [
    "Roads",
    "⇄",
    [
      ...Object.keys(surfaces).map(surface => ["road", {surface,wide:surface==="express"}]),
      ["path"],
      ["gate"],
    ],
  ],
  ["Stores", "▣", shops.map(spec => ["store", spec])],
  ["Services", "◆", [
    ...publicBuildings.filter(b=>b.type!=="graveyard").map(b=>[b.type,b]),
    ...["landfill","water","solar","sewer","trafficPost","security","firehouse","lamp",
      "recycling","university","bank","graveyard","pump","shelter","busstop","busstand",
      "metro","rail",...Object.keys(venues)].map(t=>[t])
  ]],
  ["Outdoors", "♣", [["park"], ["tree"], ["bench"], ...Object.keys({...sights,...plants}).map(t=>[t])]],
];
function startCatalogBuild(name, spec) {
  if (needed(spec)) return milestones();
  close();
  build = { ...spec, group: name, a: 0, points: [] };
  if(spec.surface==="express") Object.assign(build,{controlled:true,mode:"Straight"});
  if (spec.type === "road" && !state.objects.some(o => o.type === "road" && !o.highway))
    highwayStart();
  bar();
  refresh();
}
function demolitionPanel(o) {
  clearStroke();
  mark.visible = false;
  const done = ["Done", close];
  if (!o) {
    panel("<b>Demolish</b><small>Tap one site or drag across several. Release to review. Use two fingers to move the map.</small>", [["Tiles",()=>openTiles(true)],done]);
    return;
  }
  const plan = demolitionPlan(state, o);
  showMark(o, plan.reason ? 0xffb449 : 0xff493b);
  if (plan.reason) {
    panel("<b>" + label(o) + "</b><small>" + plan.reason + "</small>", o.deed ? [["Buy back "+cash(buybackCost(o)),()=>buybackPanel(o)],done] : [done]);
    return;
  }
  const warnings = ["No refund for demolition."];
  if (plan.residents) warnings.push(plan.residents === 1
    ? "1 resident will move out." : plan.residents + " residents will move out.");
  if (o.type === "road") warnings.push("Nearby buildings may lose access to services.");
  if (plan.plots.length) warnings.push("Unbuilt lots released along this road · " + plan.plots.length);
  panel("<b>Demolish " + label(o) + "?</b><small>" + warnings.join(" ") + "</small>", [
    ["Demolish", () => {
      if (!demolishing) return;
      if (!demolish(state, o, plan)) {
        demolitionPanel(o);
        return note("Selection changed. Check the details again.");
      }
      mark.visible = false;
      changed();
      demolitionPanel();
      note(label(o) + " demolished");
    }],
    ["Cancel", () => demolitionPanel()],
    done,
  ]);
  $("panel").querySelector("button").classList.add("confirmDemolition");
}

function bar() {
  $("bar").replaceChildren();
  for (const [name, icon, items] of groups) {
    const b = document.createElement("button");
    b.innerHTML =
      '<img alt="" src="' +
      icons[
        { Zones: "flat", Stores: "store", Roads: "road", Services: "bank", Outdoors: "tree" }[
          name
        ]
      ] +
      '">' +
      name;
    b.dataset.group = name;
    b.className = build?.group === name ? "on" : "";
    b.onclick = () => {
      close();
      $("panel").dataset.catalog = name;
      const extra = unlocks.filter(u=>u.group===name ||
        (name==="Services" && u.group==="Utilities") || items.some(([t])=>t===u.type))
        .map(u=>[u.type,u]);
      if (name === "Outdoors" && state.awards?.square?.paid)
        extra.unshift(["park", { special: "Clocktower Square", level: 2, unlock: 500 }]);
      const catalog = [...items,...extra];
      if(name==="Services") catalog.sort(([a,x],[b,y])=>
        needed({type:a,...x})-needed({type:b,...y}));
      const options = catalog.map(([type, props]) => {
        const spec = { type, ...props };
        return [
          label(spec) +
            " · ₹" +
            quote(state, spec) +
            (ITEMS[type].line
              ? "/2 m"
              : props?.roomsPerFloor
                ? props.unlock
                  ? " · 50 rooms"
                  : " · 10 rooms"
                : ""),
          () => name==="Services"?placeService(type,spec):startCatalogBuild(name, spec),
        ];
      });
      if (name === "Zones" && state.zones?.some((z) => z.grid))
        options.push(["Pending zones", zoningQueue]);
      if (name === "Roads") options.push(["Tolls", tollTool], ["Tiles",openTiles],
        ["Flyover ramps",()=>{
          close();
          build={type:"road",wide:true,surface:"express",controlled:true,flyover:true,
            group:"Roads",a:0,points:[],mode:"Straight"};
          bar();
          refresh();
        }],
        ["Street trees · "+(state.streetTrees===false?"Off":"On"),()=>{
          state.streetTrees=state.streetTrees===false;
          close();draw();save(state);
          note(state.streetTrees?"Planted paved streets":"Street trees hidden");
        }],
        ["Streetlights · " + (state.lampPattern || patterns[1]), () => {
          panel("<b>Streetlights</b><small>Local streets · approximately 20 m apart along each side. Applies to existing and new roads.</small>", [
            ...patterns.map(pattern => [pattern, () => {
              state.lampPattern = pattern;
              close();
              draw();
              save(state);
              note(pattern);
            }, pattern === (state.lampPattern || patterns[1])]),
            ["Done", close],
          ]);
        }]);
      if (name === "Services") {
        options.push([
          "Traffic lights · ₹750",
          () => {
            build = { signalTool: true, group: name, type: "signal" };
            bar();
            refresh();
          },
        ]);
      }

      panel(
        "<b>" +
          name +
          "</b>" +
          (name === "Zones"
            ? '<small>Higher demand means faster building. Lots at 0% wait.</small>'
            : name==="Roads" ? "<small>"+(trafficDemand(state.clock).peak||"Off peak")+" · Rush hours 07–10 and 16–20 · City Highway · 4 lanes · 32 m minimum · End ramps only.</small>"
            : name === "Stores" ? "<small>Customers walk or drive here from 09–13. Your city gets 5% of every sale. Hotels and restaurants also earn from evening highway visitors.</small>" : "") +
          (name==="Services"?"":progressHint()),
        [...options, ["Close", close]],
      );
      if (name === "Roads") roadTiles();
      const buttons = $("panel").querySelectorAll("button");
      if (name === "Services") {
        const tool = buttons[catalog.length];
        buttons[Math.min(3,catalog.length)].before(tool);
        tool.title = tool.textContent;
        tool.setAttribute("aria-label", tool.title);
        tool.className = "tile";
        tool.innerHTML =
          '<svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true"><path stroke="#99afba" stroke-width="6" d="M32 39v20m-10 0h20"/><rect x="18" y="1" width="28" height="49" rx="7" fill="#112331" stroke="#acc2ca" stroke-width="2"/><circle fill="#ff645c" cx="32" cy="11" r="6"/><circle fill="#ffbe44" cx="32" cy="25" r="6"/><circle fill="#44ec98" cx="32" cy="39" r="6"/></svg><span>₹750</span>';
        tool.insertAdjacentHTML("afterbegin", "<b>Traffic lights</b>");
        lockCard(tool, "signal");
      }
      if (name === "Roads") {
        lockCard(buttons[catalog.length], "toll");
        const tiles=buttons[catalog.length+1];
        tiles.className="tile paverCard";
        tiles.innerHTML="<b>Tiles</b><i></i><span>₹"+tilePrice+" / m²</span>";
        const ramp=buttons[catalog.length+2];
        ramp.className="tile";
        ramp.innerHTML='<b>Flyover ramps</b><svg viewBox="0 0 80 48" width="65" height="44" aria-hidden="true"><path d="M36 14h8v29h-8z" fill="#84969c"/><path d="M4 35Q40 -7 76 35" fill="none" stroke="#455568" stroke-width="13"/><path d="M4 35Q40 -7 76 35" fill="none" stroke="#ffce64" stroke-width="2" stroke-dasharray="6 3"/></svg><span>₹'+surfaces.express.cost+'/2 m</span>';
        tiles.parentElement.prepend(tiles);
        buttons[1].after(ramp);
      }
      catalog.forEach(([type, props], i) => {
        if (type === "road") return;
        const card = buttons[i];
        const key = props?.generator?"generator":props?.roomsPerFloor ? "apartments" : ({university:"school",trafficPost:"security",trafficHQ:"security",hall:"bank", purifier:"recycling"}[type] || type);
        card.title = card.textContent;
        card.setAttribute("aria-label", card.title);
        card.className = "tile" + (props?.rich ? " premium" : "");
        card.innerHTML =
          '<img alt="" src="' +
          (name === "Stores" ? signIcon(props.special) : icons[key]) +
          '"><span>₹' +
          quote(state, { type, ...props }).toLocaleString("en-IN") +
          (ITEMS[type].line ? "/2m" : "") +
          "</span>";
        if (name==="Outdoors" || type==="granary" || name === "Services" || name === "Stores")
          card.insertAdjacentHTML(
            "afterbegin",
            "<b>" + label({ type, ...props }) + "</b>",
          );
        if (name === "Stores") {
          const unit = "₹" + spendAt(props) + (props.special === "Hotel" ? " breakfast" : " / sale");
          card.querySelector("span").textContent = unit;
          card.setAttribute("aria-label", card.title + " · " + unit);
        }
        if (type === "shelter" && !needed(type))
          card.querySelector("span").textContent += " · 120 places";
        if (props?.special === "Clocktower Square")
          card.querySelector("span").textContent = "Clocktower · " + cash(quote(state, { type, ...props }));
        if (type === "path")
          card.querySelector("span").textContent = "Pavement";
        if (name === "Zones" && props?.special && !props.unlock) {
          const n = pressure[type === "flat" ? "house" : type];
          card.querySelector("span").textContent = props.special;
          if (!needed({ type, ...props })) {
            const level = demandLevel(n) + " · " + n + "%";
            card.insertAdjacentHTML("beforeend", '<small class="zoneLevel">' + level + '</small>');
            card.setAttribute("aria-label", card.title + " · Demand " + level);
          }
          card.style.borderBottom =
            "4px solid " +
            {
              flat: "#38bb78",
              store: "#3095e9",
              factory: "#f4ac24",
              farm: "#a3c637",
              company: "#b391ff",
            }[type];
        }
        if (name !== "Services" && (props?.rich || props?.unlock))
          card.insertAdjacentHTML(
            "beforeend",
            "<i>" + (props.rich ? "★" : "↑") + "</i>",
          );
        lockCard(card, { type, ...props });
      });
      $("panel").lastElementChild.classList.add("catalog");
      if (name === "Zones")
        $("panel").lastElementChild.classList.add("districts");
      if (name === "Zones") {
        const help = document.createElement("button");
        help.textContent = "What should I build? →";
        help.className = "zoneHelp";
        help.onclick = () => cityReports();
        $("panel").prepend(help);
      }
      buttons[buttons.length - 1].textContent = "×";
      buttons[buttons.length - 1].setAttribute("aria-label", "Close");
      $("panel").scrollTop=0;
    };
    $("bar").append(b);
  }
  const hammer = document.createElement("button");
  hammer.id = "demolish";
  hammer.setAttribute("aria-pressed", String(demolishing));
  hammer.innerHTML = `<svg aria-hidden="true" viewBox="0 0 46 32">
    <g transform="rotate(38 23 16)" stroke="#132635" stroke-linejoin="round">
      <rect x="20" y="9" width="6" height="25" rx="2" fill="#e19b47"/>
      <path d="M20 20h6v11q0 2-2 2h-2q-2 0-2-2z" fill="#dc5d38"/>
      <path d="M9 5h5l3 2 3-3h8q7 1 9 9l-7-3-4 4h-7l-3-3-2 2H9z" fill="#bccbd3"/>
      <path d="M10 6h4m6 0h8" stroke="#fff" stroke-width="1.6"/>
    </g>
  </svg>Demolish`;
  hammer.onclick = () => {
    const enable = !demolishing;
    close();
    if (!enable) return;
    demolishing = true;
    bar();
    demolitionPanel();
  };
  $("bar").append(hammer);
}
$("speed").onclick = (e) => {
  speed = { 1: 3, 3: 0, 0: 1 }[speed];
  e.target.textContent = speed ? speed + "×" : "Paused";
};
function maintenanceDesk() {
  close();
  const settings=state.maintenance ??= {};
  const last=settings.last;
  function toggle(key,title) {
    return [title+" · "+(settings[key]===false?"Off":"On"),()=>{
      settings[key]=settings[key]===false;
      save(state);
      maintenanceDesk();
    }];
  }
  panel("<b>Auto repairs</b><p>At midnight crews repair public assets at 65% condition or lower, worst first. They charge the usual repair price and keep ₹500 in reserve.</p>"+
    (last ? "<small>Day "+last.day+" · "+last.count+" repaired for ₹"+last.paid+"</small>" : ""),[
      toggle("roads","Roads, bridges & paths"),
      toggle("services","Utilities, lamps & services"),
      ["Done",close],
    ]);
}
function electionHistory() {
  // A saved ballot is immutable. Leave expanded rows open across hourly updates.
  screen = null;
  panel(historyCard(state), [["Back",electionDesk], ["Done",close]]);
  $("panel").scrollTop = 0;
}
function electionDesk() {
  screen = electionDesk;
  const {eligible,estimated} = voterCount(state);
  const open = pollsOpen(state);
  const voted = state.election?.month === monthOf(state);
  const next = monthOf(state) + Number(voted);
  const status = open ? "Voting open today" : "Next vote · Month " + next + " · Day 30";
  const rules = eligible ? eligible+" eligible · Age 18+" +
    (estimated ? " · "+estimated+" estimated from household counts" : "") : "No eligible adults yet";
  panel(`<b>Election</b><strong>${status}</strong>
    ${voted ? "" : "<small>"+rules+"</small><small>Vote on day 30. More than half must be satisfied for approval.</small>"}
    ${resultCard(state.election,state.pastElections?.[0])}`, [
    ...(voted ? [] : [["Start election", () => {
      if (!visiting && startElection(state) && !save(state)) note("Result counted but could not be saved");
      electionDesk();
    }, !open || !eligible || visiting]]),
    ...(state.election ? [["History",electionHistory]] : []),
    ["Back", explorePage], ["Done", close]
  ]);
}
function streetNews(){
  screen=streetNews;
  const e=streetEvent(state),expected=state.streetEvent;
  const details={
    drain:"Rainwater is pooling at a blocked drain. Drivers slow down near the crew.",
    pothole:"Heavy traffic has damaged the road. Drivers slow down while the crew patches it.",
    cleanup:"Neighbours are collecting litter. Each volunteer helps remove another 3 kg.",
    produce:"The farm is sharing fresh produce. "+(e?.visitors||0)+" of "+(e?.baskets||0)+" baskets collected.",
    works:"Traffic waits or takes another route during repairs.",
    outage:"Buildings on this street have lost power.",
    fair:"Neighbours are meeting here.",
    theft:e?.officer?"Police are investigating · ₹15 loss":"No security post available · ₹60 loss"
  };
  const title=e?eventNames[e.kind]+" · until "+String(e.end%24).padStart(2,"0")+":00":"Streets are quiet";
  const history=state.streetHistory || (state.streetLog?[state.streetLog]:[]);
  const rows=history.map(h=>"Day "+Number(h.day)+" · "+(tileAt(h.x,h.z)?.name||"Town")+" · "+String(h.result).replaceAll("<","&lt;"));
  const urgent=e && urgentKinds.includes(e.kind) && !e.expedited && e.end>state.day*24+Math.floor(state.clock)+1;
  panel("<b>"+title+"</b>"+(e?"<small>"+details[e.kind]+"</small>":"")+
    (rows.length?"<small>"+rows.join("<br>")+"</small>":""),[
    ...(e?[["Find street",()=>locateStreet(e.road)]]:[]),
    ...(urgent && !visiting?[["Extra crew · ₹"+rushCost+" · Finish next hour",()=>{
      if(rush(state,expected,spend)){
        save(state);
        updateRoads();
        hud();
        streetNews();
      }
    }]]:[]),
    ...(!e && history[0]?.road?[["Show last location",()=>locateStreet({...history[0],type:"road",a:0,len:5})]]:[]),
    ["Back",explorePage]
  ]);
}
function page(html,actions){
  panel(html,actions);
  document.body.classList.add("inPage");
  $("panel").scrollTop=0;
}
function hideUI(){
  document.body.classList.add("cleanView");
  $("unhide").hidden=false;
}
$("unhide").onclick=()=>{
  document.body.classList.remove("cleanView");
  $("unhide").hidden=true;
};
function settingsPage(back=close,title="Settings"){
  settings(state,page,back,note,value=>{
    state.graphics=value;
    resolutionScale=1;
    resize();
    save(state);
  },title);
}
function gameOptions(){
  page("<b>Game options</b>",[
    [state.hideBadges?"Show roof icons":"Hide roof icons",()=>{
      state.hideBadges=!state.hideBadges;
      save(state);
      gameOptions();
    }],
    [
      "Sound · " + sound.label(),
      () => {
        sound.cycle();
        gameOptions();
      },
    ],
    [
      "Debug " + (debug ? "on" : "off"),
      () => {
        debug = !debug;
        close();
      },
    ],
    [
      "New game",
      () =>
        page(state.neighbour ? "Erase both towns and start over?" : "Erase this neighborhood?", [
          [
            "Yes, erase",
            () => {
              feel.dispose();
              state = newTown();
              centerTown();
              resize();
              close();
              changed();
            },
          ],
          ["Keep it", close],
        ]),
    ],
    ...installOptions(page,gameOptions,note),
    ...(currentOffer(state)?[["Home offer",()=>showOffer(state.homeOffer)]]:[]),
    ...undoOptions(),
    ["Save", () => note(save(state) ? "Saved" : "This browser blocked saving")],
    [
      "Load",
      () => {
        const s = load();
        if (s) {
          feel.dispose();
          state = startEconomy(s);
          settle(state);
          close();
          centerTown();
          resize();
          draw();
          hud();
        } else note("No saved game");
      },
    ],
    ["Back",explorePage]
  ]);
}
function explorePage(){
  close();
  panel("<b class=tripList>Explore</b><small>"+townName(state)+"</small>",[
    ["Live trips",districtTrips],
    ["Street news",streetNews],
    ["Reports",()=>cityReports()],
    ["Region · "+townName(state),regionDesk],
    ["Election",electionDesk],
    ["Auto repairs",maintenanceDesk],
    ["Fleet",fleetDesk],["Routes",transportDesk],["Bunkers",bunkerDesk],
    ["Game options",gameOptions],
    ["Home screen",()=>{close();$("launch").hidden=false;}],
    ["Return to city",close]
  ]);
}
export function openPage(name){
  if(visiting) return;
  if(name==="Friends") friendsMenu(state,page,()=>{close();$("launch").hidden=false;},note);
  if(name==="Settings") settingsPage(()=>{close();$("launch").hidden=false;});
}
$("menu").onclick=()=>{close();settingsPage(close,"Menu");};
$("cityFriends").onclick=()=>{close();friendsMenu(state,page,close,note);};
$("cityExplore").onclick=explorePage;
$("cameraToggle").onclick=()=>{
  const collapsed=$("view").classList.toggle("collapsed");
  $("cameraToggle").setAttribute("aria-expanded",String(!collapsed));
  $("cameraToggle").setAttribute("aria-label",collapsed?"Expand camera controls":"Collapse camera controls");
  $("view").scrollTop=0;
};
const ray = new THREE.Raycaster(),
  ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function tap(x, y) {
  if(visiting) return;
  if (roomOpen) return;
  ray.setFromCamera(
    new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
    cam,
  );
  if (build?.paving) return pickPaver(renderPavers.pick(ray) || pickTerrain(0.12));
  if (!build && !demolishing) {
    const hit = ray
      .intersectObjects(
        actors.children.filter((m) => m.visible),
        true,
      )
      .find(({ object }) => {
        for (let n = object; n; n = n.parent) if (!n.visible) return false;
        return true;
      });
    if (hit) {
      let m = hit.object;
      while (m.parent !== actors) m = m.parent;
      return profile(m.userData.p);
    }
  }
  const hits = ray.intersectObjects(
    world.children.filter((g) => g.visible || g.userData.overview),
    true,
  );
  if (demolishing) {
    let root = hits[0]?.object;
    while (root && root.parent !== world) root = root.parent;
    return demolitionPanel(root?.userData.owner);
  }
  if (build?.lineTool) {
    const here = pickTerrain();
    let stop;
    for (const hit of hits) {
      let root = hit.object;
      while (root.parent !== world) root = root.parent;
      const o = state.objects[world.children.indexOf(root)];
      if (modes[o?.type]) {
        stop = o;
        break;
      }
    }
    if (!stop && here)
      stop = state.objects
        .filter(
          (o) => modes[o.type] && Math.hypot(o.x - here.x, o.z - here.z) < 3,
        )
        .sort(
          (a, b) =>
            Math.hypot(a.x - here.x, a.z - here.z) -
            Math.hypot(b.x - here.x, b.z - here.z),
        )[0];
    if (!stop) return note("Tap a bus stop or station");
    if (build.ids.includes(stop.id)) return note("Already on this route");
    const first = state.objects.find((o) => o.id === build.ids[0]);
    if (first && modes[first.type] !== modes[stop.type])
      return note("Choose another " + modes[first.type] + " stop");
    build.ids.push(stop.id);
    return refresh();
  }
  if (!build && hits.length) {
    let m = hits[0].object;
    while (m.parent !== world) m = m.parent;
    close();
    floor = 0;
    sel = state.objects[world.children.indexOf(m)];
    return refresh();
  }
  const p = pickTerrain();
  if (!build || !p) return close();
  if (build.signalTool || build.tollTool) {
    build.at = roadside(state.objects, p);
    if(build.signalTool && build.at){
      const j=through.net().lights.find(j=>Math.hypot(j.x-build.at.x,j.z-build.at.z)<2.5);
      if(j){
        const snap=roadside(state.objects,j,1);
        if(snap) build.at={...snap,junction:!j.ped};
      }
    }
    return refresh();
  }
  if (build.type.startsWith("bus") || (build.type==="store" && !build.deal)) {
    const ready=buildingPoint(p);
    refresh();
    if(!ready) note("Place beside a local road");
    return;
  }
  if (build.type === "lamp" || build.type === "bin") {
    const near = roadside(state.objects, p, build.type === "bin" ? 4.5 : 3);
    if (build.type === "bin")
      build.curb = !!near && !near.road.bridge && !near.road.ring;
    Object.assign(build, near ? near.lamp : { x: p.x, z: p.z });
    if (near)
      build.a =
        near.road.a +
        ((near.lamp.x - near.x) * Math.sin(near.road.a) +
          (near.lamp.z - near.z) * Math.cos(near.road.a) >
        0
          ? Math.PI
          : 0);
    return refresh();
  }
  if (
    !build.original &&
    (build.type === "flat" ||
      build.type === "farm" ||
      build.industrial ||
      build.office)
  ) {
    return zonePick(pickTerrain(0.21));
  }
  if (!build.original && linearTool()) {
    const q = roadPoint(p),
      last = build.points.at(-1);
    if(build.flyover){
      const issue=endIssue(state.objects,q);
      if(issue){note(issue);return;}
    }
    const h = state.objects.find((o) => o.highway);
    if (
      build.type === "road" &&
      h &&
      build.points.length === 1 &&
      last.z === h.z &&
      q.z === h.z
    ) {
      build.points = [q];
      return refresh();
    }
    if (
      last &&
      build.points.length > 1 &&
      Math.hypot(q.x - last.x, q.z - last.z) < 0.85
    )
      return placeRoad(build.points);
    if(build.controlled && build.points.length===2) build.points.pop();
    if (!last || Math.hypot(q.x - last.x, q.z - last.z) > 1)
      build.points.push(q);
    return refresh();
  }
  if (build.type === "gate") {
    const roads = state.objects.filter((r) => r.type === "road" && !r.highway && !r.controlled);
    const q = snap(roads, p);
    Object.assign(build, { x: q.x, z: q.z });
    const road = roads.find((r) => contains(r, q, 0.1));
    if (road) build.a = road.a + Math.PI / 2;
    return refresh();
  }
  if (build.original || !ITEMS[build.type].line) {
    buildingPoint(p);
    return refresh();
  }
  let pt = [p.x, p.z];
  for (const o of state.objects)
    if (o.len)
      for (const s of [-0.5, 0.5]) {
        const e = [
          o.x + Math.cos(o.a) * o.len * s,
          o.z - Math.sin(o.a) * o.len * s,
        ];
        if (Math.hypot(e[0] - p.x, e[1] - p.z) < 1.5) pt = e;
      }
  if (!build.from) {
    build.from = pt;
    return refresh();
  }
  const [ax, az] = build.from,
    len = Math.hypot(pt[0] - ax, pt[1] - az);
  if (len < 1) return;
  Object.assign(build, {
    x: (ax + pt[0]) / 2,
    z: (az + pt[1]) / 2,
    a: Math.atan2(az - pt[1], pt[0] - ax),
    len,
    end: pt,
  });
  refresh();
}
let yaw = -0.41,
  pitch = 0.77;
// Allow a wider aerial view as the player purchases additional land.
const minimumZoom=()=>Math.max(.06,Math.min(.25,.75/Math.sqrt(state.tiles?.length||1)));
const zoom = (f) => {
  cam.zoom = THREE.MathUtils.clamp(cam.zoom * f, minimumZoom(), 7);
  cam.updateProjectionMatrix();
};
const pts = new Map();
let moved = 0,
  multi = false;
let zoneDrag, buildingDrag;
function buildingPoint(p) {
  if (build.type.startsWith("bus") || (build.type === "store" && !build.deal)) {
    const near = roadside(state.objects, p, build.type === "store" ? 7 : 3);
    if (!near) {
      delete build.x;
      mark.visible = false;
      return false;
    }
    const r = near.road,
      side =
        (near.lamp.x - near.x) * Math.sin(r.a) +
          (near.lamp.z - near.z) * Math.cos(r.a) >
        0
          ? 1
          : -1;
    const offset = side * (box2(r).d / 2 + ITEMS[build.type].d / 2 + 0.08);
    Object.assign(build, {
      x: near.x + offset * Math.sin(r.a),
      z: near.z + offset * Math.cos(r.a),
      a: r.a + (side === 1 ? Math.PI : 0),
    });
    return true;
  }
  const q=outdoorPoint(build,p);
  Object.assign(build,{x:q.x,z:q.z,a:q.a??build.a});
  return true;
}
function dragBuilding(e){
  const p=landAt(e.clientX,e.clientY);
  if(!p || !buildingPoint(p)) return;
  showMark(build,fits(build)?0x3ddc84:0xe5484d);
}
function cancelBuildingDrag(){
  if(buildingDrag?.tool===build && buildingDrag?.started){
    Object.assign(build,buildingDrag.origin);
    refresh();
  }
  buildingDrag=null;
}
function landAt(x, y) {
  ray.setFromCamera(
    new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
    cam,
  );
  return pickTerrain(build?.cells ? 0.21 : 0);
}
const el = renderer.domElement;
el.addEventListener("pointerleave", () => {
  hover = null;
});
el.onpointerdown = (e) => {
  if (roomOpen) return;
  el.setPointerCapture(e.pointerId);
  if (!pts.size) {
    if(!visiting && e.button===0 && !e.shiftKey && build && ITEMS[build.type] &&
        !ITEMS[build.type].line && !build.cells && !build.deal && !build.lineTool &&
        !build.signalTool && !build.tollTool && !build.paving &&
        !["gate","lamp","bin","bridge","circle"].includes(build.type)){
      const {x,z,a}=build;
      buildingDrag={tool:build,origin:{x,z,a}};
    }
    if(build?.paving && build.erase && e.button===0 && !e.shiftKey)
      stroke={x:e.clientX,y:e.clientY,tiles:new Set(build.batch)};
    if(demolishing && e.button===0 && !e.shiftKey) {
      demolitionPanel();
      stroke={x:e.clientX,y:e.clientY};
    }
    if (
      linearTool() &&
      !build.original &&
      !build.points.length &&
      e.button === 0 &&
      !e.shiftKey
    ) {
      const p = landAt(e.clientX, e.clientY);
      if (p) {
        const start=roadPoint(p);
        if(!build.flyover || !endIssue(state.objects,start)) build.dragStart=start;
      }
    }
    zoneDrag = null;
    if (build?.cells && !build.original && e.button === 0 && !e.shiftKey) {
      const p = landAt(e.clientX, e.clientY);
      if (build.mode === "Marquee" || (build.mode!=="Fit gap" && nearestCell(build.cells, p)))
        zoneDrag = { p, x: e.clientX, y: e.clientY };
    }
    moved = 0;
    multi = false;
  }
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (pts.size > 1) {
    multi = true;
    cancelBuildingDrag();
    if(stroke) clearStroke();
    zoneDrag = null;
    if (build) delete build.dragStart;
  }
};
el.onpointermove = (e) => {
  const old = pts.get(e.pointerId);
  if (!old) {
    if (
      e.pointerType === "mouse" &&
      !pts.size &&
      canPreview() &&
      build.x === undefined
    ) {
      const p = landAt(e.clientX, e.clientY);
      if (p) {
        const point = outdoorPoint(build, p);
        const spec = { ...build, x: point.x, z: point.z, a: point.a ?? build.a };
        hover = { owner: build, spec, color: fits(spec) ? 0x6dfaff : 0xff6958 };
      } else hover = null;
    }
    if (
      linearTool() &&
      !build.original &&
      !pts.size &&
      e.pointerType === "mouse"
    )
      hoverRoad(e);
    return;
  }
  const two = () => {
    const [a, b] = [...pts.values()];
    return [
      Math.hypot(a[0] - b[0], a[1] - b[1]),
      Math.atan2(b[1] - a[1], b[0] - a[0]),
    ];
  };
  const before = pts.size === 2 && two(),
    dx = e.clientX - old[0],
    dy = e.clientY - old[1];
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  moved += Math.abs(dx) + Math.abs(dy);
  if (before) {
    const now = two();
    const factor = 16 / cam.zoom / innerHeight;
    target.x -=
      factor * (Math.cos(yaw) * dx + (Math.sin(yaw) * dy) / Math.sin(pitch));
    target.z +=
      factor * (Math.sin(yaw) * dx - (Math.cos(yaw) * dy) / Math.sin(pitch));
    yaw += Math.atan2(
      Math.sin(now[1] - before[1]),
      Math.cos(now[1] - before[1]),
    );
    target.x = THREE.MathUtils.clamp(target.x, -198, 198);
    target.z = THREE.MathUtils.clamp(target.z, -54, 342);
    return zoom(now[0] / before[0]);
  }
  if (multi) return;
  if (buildingDrag && buildingDrag.tool===build){
    if(moved>=10){
      buildingDrag.started=true;
      dragBuilding(e);
    }
    return;
  }
  if(stroke) return sweep(e.clientX,e.clientY);
  if (build?.dragStart && moved > 10 && !build.points.length) {
    build.points = [build.dragStart];
    delete build.dragStart;
  }
  if (zoneDrag && build?.cells) {
    updateZoneDrag(e);
    return;
  }
  if (
    linearTool() &&
    !build.original &&
    !(e.buttons & 2) &&
    !e.shiftKey &&
    build.points.length &&
    moved > 10
  ) {
    hoverRoad(e);
    return;
  }
  const k = 32 / cam.zoom / innerHeight,
    c = Math.cos(yaw),
    n = Math.sin(yaw),
    f = (dy * k) / Math.sin(pitch);
  target.x = THREE.MathUtils.clamp(target.x - c * dx * k - n * f, -198, 198);
  target.z = THREE.MathUtils.clamp(target.z + n * dx * k - c * f, -54, 342);
};
function updateZoneDrag(e) {
  if (
    !zoneDrag.started &&
    Math.hypot(e.clientX - zoneDrag.x, e.clientY - zoneDrag.y) < 4
  )
    return;
  const p = landAt(e.clientX, e.clientY);
  if (build.mode === "Marquee") {
    build.startCell = zoneDrag.p;
    build.endCell = p;
    refresh();
  } else {
    if (!zoneDrag.started) zonePick(zoneDrag.p, true);
    const q = nearestCell(build.cells, p);
    if (q && q !== zoneDrag.last) zonePick(p, true);
    zoneDrag.last = q;
  }
  zoneDrag.started = true;
}
el.onpointerup = (e) => {
  const drag=buildingDrag;
  buildingDrag=null;
  if(drag?.started && drag.tool===build && !multi){
    pts.delete(e.pointerId);
    dragBuilding(e);
    refresh();
    if(build.x===undefined) note("Place beside a local road");
    return;
  }
  if(stroke && !multi) {
    sweep(e.clientX,e.clientY);
    const drawn=stroke.started;
    if(drawn && stroke.tiles){
      build.batch=[...stroke.tiles];
      clearStroke();
      pts.delete(e.pointerId);
      return tilePanel();
    }
    stroke=null;
    pts.delete(e.pointerId);
    return drawn?reviewStroke():tap(e.clientX,e.clientY);
  }
  if (build) delete build.dragStart;
  if (zoneDrag && build?.cells && !multi) updateZoneDrag(e);
  const dragged = zoneDrag?.started;
  zoneDrag = null;
  pts.delete(e.pointerId);
  if (!pts.size && multi && linearTool() && !build.original) refresh();
  if (
    !pts.size &&
    !multi &&
    !dragged &&
    (moved < 10 ||
      (e.button === 0 &&
        !e.shiftKey &&
        linearTool() &&
        !build.original &&
        build.points.length))
  )
    tap(e.clientX, e.clientY);
};
el.onpointerleave = () => {
  if (!pts.size && linearTool() && !build.original) refresh();
};
el.onpointercancel = (e) => {
  cancelBuildingDrag();
  if(stroke) clearStroke();
  zoneDrag = null;
  pts.delete(e.pointerId);
};
el.onwheel = (e) => zoom(e.deltaY < 0 ? 1.1 : 0.9);
addEventListener("resize", resize);
const day = new THREE.Color(0xbad9ed),
  night = new THREE.Color(0x1b2c48);
scene.background = new THREE.Color();
const gold = new THREE.Color(0xffac69),
  overcast = new THREE.Color(0x9bb0bb);
scene.fog = new THREE.Fog(0xbad9ed, 350, 480);
const weatherPass = precipitation(scene);
let motionTime = 0,
  cloudCover = 0,
  mist = 0,
  zoneElapsed = 0;
const through = highwayTraffic(scene);
const renderPavers = pavingLayer(scene);
const van = new THREE.Group();
car(van, 0, 0, 0xe49736, 0);
scene.add(van);
const speech = document.createElement("div");
speech.className = "speech";
document.body.append(speech);
const projected = new THREE.Vector3();
function showSpeech() {
  const chat = state.chat,
    age = chat ? state.day * 24 + state.clock - chat.start : Infinity;
  speech.hidden = true;
  const exchange=state.patrolChat;
  const since=exchange ? state.day*24+state.clock-exchange.start : Infinity;
  const patrol=since>=0 && since<0.78;
  if (!patrol && (age >= (chat?.date ? 1.52 : 2.35) || age < 0)) return;
  const first = patrol ? since<0.39 : age < (chat?.date ? 0.76 : 1.16);
  const p = patrol ? byId.get(exchange.listener) : byId.get(first ? chat.speaker : chat.listener);
  const m = figures.get(p);
  if (patrol && (first || !m?.visible)) {
    // Keep the exchange at the encounter even after the cruiser moves on.
    projected.set(exchange.x,height(exchange.x,exchange.z)+1.75,exchange.z);
  } else {
    if (!m?.visible || (!patrol && p.activity !== (chat.date ? "Eating ice cream" : "Talking"))) return;
    projected.copy(m.position);
    projected.y += chat?.date && !patrol ? 1.94 : 1.5;
  }
  projected.project(cam);
  if (Math.abs(projected.x) > 0.96 || Math.abs(projected.y) > 0.8) return;
  speech.hidden = false;
  const text = patrol
    ? (first ? "Patrol · "+exchange.question : exchange.name+" · "+exchange.reply)
    : (chat.date ? "♥ " : "") +
      p.name.split(" ")[0] +
      " · " +
      (first ? chat.question : chat.reply);
  if (speech.textContent !== text) speech.textContent = text;
  speech.style.left =
    Math.max(
      105,
      Math.min(innerWidth - 105, ((projected.x + 1) * innerWidth) / 2),
    ) + "px";
  speech.style.top = ((1 - projected.y) * innerHeight) / 2 + "px";
}
const pace=p=>p.plan==="Jogging"?4.1:p.trait==="Active"?3.3:p.trait==="Quiet"?2.4:2.9;
const actors = new THREE.Group(),
  figures = new Map(), offTime=new WeakMap();
scene.add(actors);
const neighbourhood = neighbourhoodWalkers(scene);
const baseColors = lg.attributes.color.array.slice();
let landKey;
const boundary = new THREE.LineSegments(
  new THREE.BufferGeometry(),
  new THREE.LineDashedMaterial({
    color: 0xffefad,
    dashSize: 0.7,
    gapSize: 0.45,
  }),
);
scene.add(boundary);
function outline() {
  const key = state.tiles.join() + ":" + seasonIndex(state.day);
  if (key === landKey) return;
  landKey = key;
  const season = seasonIndex(state.day);
  treeSeason(season);
  const pos = lg.attributes.position,
    colors = lg.attributes.color;
  for (let i = 0; i < pos.count; i++) {
    const t = tileAt(pos.getX(i), pos.getZ(i));
    const dim = t && !state.tiles.includes(t.id);
    let r = baseColors[i * 3],
      g = baseColors[i * 3 + 1],
      b = baseColors[i * 3 + 2];
    if (season === 3) {
      r = 0.54 + r * 0.48;
      g = 0.57 + g * 0.43;
      b = 0.74 + b * 0.58;
    }
    if (season === 2) {
      r *= 1.49;
      g *= 0.86;
      b *= 0.55;
    }
    if (season === 1) {
      r *= 1.17;
      g *= 0.93;
      b *= 0.75;
    }
    colors.setXYZ(
      i,
      r * (dim ? 0.58 : 1),
      g * (dim ? 0.73 : 1),
      b * (dim ? 0.9 : 1),
    );
  }
  colors.needsUpdate = true;
  boundary.geometry.dispose();
  boundary.geometry = new THREE.BufferGeometry().setFromPoints(
    borders(state).map(
      ([x, z]) => new THREE.Vector3(x, height(x, z) + 0.12, z),
    ),
  );
  boundary.computeLineDistances();
}
$("population").onclick = populationReport;
$("manage").onclick = () => overview();

function seasonGuide(){
  close();
  const year=calendar(state.day).year;
  let list="";
  for(let day=(year-1)*360+1;day<=year*360;){
    const period=calendar(day);
    list+="<small><b>"+period.name+" · Months "+period.month+"–"+(period.month+period.days/30-1)+
      (day<=state.day && state.day<period.end?" · Now":"")+"</b><br>"+advice[period.id]+"</small>";
    day=period.end;
  }
  panel("<b>Year "+year+" · Seasonal checklist</b>"+list+
    "<small>Open the weather forecast seven days before a change and announce it so residents can buy food early.</small>",
    [["Forecast",weatherDesk],["Close",close]]);
}
function weatherDesk() {
  close();
  screen = weatherDesk;
  const { season, phase, sunrise, sunset, temperature } = sky(
    state.day,
    state.clock,
    state.weather,
  );
  const fmt = (h) =>
    String(Math.floor(h)).padStart(2, "0") +
    ":" +
    String(Math.floor((h % 1) * 60)).padStart(2, "0");
  const {period,next:upcoming,left,ready,announced}=warning(state);
  const homes=state.objects.filter(o=>o.units && o.population);
  const stocked=homes.filter(o=>o.pantryUntil>=state.day).length;
  const flooded=state.objects.filter(o=>o.type==="road" && o.flooded);
  const report="<small>Year "+period.year+" · "+period.count+" seasons · "+advice[period.id]+"</small>"+
    "<b>Next · "+upcoming.name+" in "+left+(left===1?" day":" days")+"</b>"+
    "<small>Year "+upcoming.year+" · Month "+upcoming.month+" · Day 1 · "+advice[upcoming.id]+"</small>"+
    "<small>"+(announced?"Announced · Residents can stock up at food shops.":ready?
      "Announce now to start food shopping early.":"Announcements open 7 days before the change.")+
    " Food reserves · "+stocked+"/"+homes.length+" occupied buildings · +5 satisfaction while stocked</small>"+
    (flooded.length?"<strong>Flooded streets · "+flooded.length+"</strong>":"");
  const changes = outlook(state.day, state.clock, state.weather);
  const next = changes.slice(0,4).map(({hour,tomorrow,weather}) =>
    "<span>" + (tomorrow ? "Tomorrow<br>" : "Today<br>") + fmt(hour) +
    "<b>" + symbols[weather] + "</b>" + weather + "</span>"
  ).join("") || "<span>No change in the next 24 hours</span>";
  panel(
    "<b>" +
      season +
      " · " +
      phase +
      "</b><strong>" +
      temperature +
      "°C · " +
      state.weather +
      "</strong><small>Day " +
      (state.day-period.start+1) +
      " of " +
      period.days +
      " · Sunrise " +
      fmt(sunrise) +
      " · Sunset " +
      fmt(sunset) +
      '</small><div class="forecast">' +
      next +
      "</div><small>" +
      {
        Fog: "Ferries wait for visibility to improve.",
        Snow: "Children play in the snow from 15:00 to 17:00.",
        Rain: "Residents seek shelter. Riverfront properties face flood risk.",
        Cloudy: "Cloud cover softens the sunlight.",
        Clear: "Clear skies for walks and outdoor events.",
      }[state.weather] +
      "</small>"+report,
    [
      ...(!visiting && ready && !announced ? [["Announce "+upcoming.name,()=>{
        if(announce(state)){
          save(state);
          hud();
          weatherDesk();
          note(upcoming.name+" announced · Residents are preparing");
        }
      }]]:[]),
      ...(flooded.length?[["Show flood",()=>locateStreet(flooded[0])]]:[]),
      ["Season guide",seasonGuide],
      ["River ferry", () => riverDesk(true)],
      ["Town", () => overview()],
      ["Close", close],
    ],
  );
}
function refreshRiver() {
  riverDesk(false);
}
function riverDesk(center = true) {
  close();
  screen = refreshRiver;
  if (center) {
    target.set(quay.x, 0, quay.z + 2);
    cam.zoom = 1;
    cam.updateProjectionMatrix();
  }
  const pier = state.pier;
  const status = !pierLinked
    ? "Bring a highway-connected street to the gold ring on the north bank."
    : !pier
      ? "Road connected · Open the pier to start service."
      : state.weather === "Fog"
        ? "Fog · Sailings suspended."
        : "Road connected · ₹4 per passenger";
  panel(
    "<b>Willow River</b><strong>" +
      (pier ? cash(pier.earned) : "Passenger pier") +
      "</strong>" +
      '<div class="riverline">← ' +
      ports[0] +
      " · Pier · " +
      ports[1] +
      " →</div><small>06:00 & 14:00 west · 10:00 & 18:00 east</small><small>" +
      status +
      "</small>" +
      (pier
        ? "<small>" +
          pier.passengers +
          (pier.passengers === 1 ? " passenger" : " passengers") +
          (pier.last
            ? " · Last call " + ports[pier.city] + " · " + pier.last
            : "") +
          "</small>"
        : ""),
    [
      ...(!pier
        ? [
            [
              state.peak < ferryUnlock
                ? "🔒 " + ferryUnlock + " residents"
                : "Open pier " + cash(pierFee),
              () => {
                if (openPier(state, pierLinked)) {
                  save(state);
                  hud();
                  riverDesk(false);
                }
              },
              !pierLinked || state.peak < ferryUnlock || state.money < pierFee,
            ],
          ]
        : []),
      ...(!pierLinked
        ? [
            [
              "Connect road",
              () => {
                close();
                build = {
                  type: "road",
                  surface: "asphalt",
                  group: "Roads",
                  a: 0,
                  points: [{ x: quay.x, z: quay.z - 2 }],
                };
                bar();
                refresh();
              },
            ],
          ]
        : []),
      ["Weather", weatherDesk],
      ["Close", close],
    ],
  );
}
$("status").onclick = weatherDesk;

$("map").onclick = landShop;
function landShop() {
  close();
  atlas(
    state,
    (t) => {
      target.set(t.x, 0, t.z);
      cam.zoom = Math.min(0.86, cam.right / 19);
      cam.updateProjectionMatrix();
      note(t.name + (state.tiles.includes(t.id) ? " · Owned" : " · Unowned"));
    },
    () => {
      changed();
    },
  );
}
function daily() {
  state.clock = 0;
  const priorDeaths = state.nextDeath || 0;
  const msg = tick(state);
  if (state.redevelop) {
    delete state.redevelop;
    draw();
  }
  outline();
  grade(world.children);
  grade.select();

  if (sel?.units && (state.day - 1) % 30 === 0) refresh();
  if (msg) note(msg);
  sync();
  if (pollsOpen(state) && voterCount(state).eligible) note("Election day · Vote today in Menu → Election");
  if (state.nextDeath > priorDeaths)
    note(state.nextDeath - priorDeaths + " passed away · Reports → Deaths");
  const {left,next,period}=warning(state);
  if(left===7) note(next.name+" in 7 days · Month "+next.month+" · Tap weather to announce");
  if(state.day===period.start) note(period.name+" begins · "+advice[period.id]);
  resetLines();
  save(state);
}
function hour() {
  state.weather=forecast(state.day,Math.floor(state.clock));
  const bulletin=streetHour(state);
  if(bulletin){
    settle(state);
    note(bulletin);
  }
  const h = Math.floor(state.clock);
  evacuate(state);
  const fares = ferryTrip(state, state.census.population, pierLinked);
  if (fares) {
    note(ports[state.pier.city] + " ferry · +" + cash(fares));
    save(state);
  }

  const deposit = state.economy.lastDeposit;
  if (deposit && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $("money").animate(
      [{ backgroundColor: "#199768" }, { backgroundColor: "transparent" }],
      { duration: 480 },
    );
  }
  const receipts = curtains(state);
  if (receipts) note("Venue fees · +" + cash(receipts));
  updateFestival();
  updateRoads();
  if(screen===streetNews) streetNews();
  schedule(state);
  staffing(state, residents, true);
  censusTotals(state);
  assess(state);
  updateHarvest(state);
  if(h===10 && state.objects.some(o=>o.type==="farm" && o.fieldGrain && o.trade?.day===state.day && o.trade.output))
    note("Harvest waiting · Build or expand Farm storage in Zones");
  pressure = zoneDemand(state);
  applications(state);
  routines(state);
  active = activePeople(state);
  connectRiders(state, lines, active);
  if (!visiting && offerHour(state)) save(state);
  hud();
  if (
    sel &&
    !$("rent") &&
    !$("panel").querySelector("[data-submenu], details[open]") &&
    document.activeElement?.id !== "room"
  )
    refresh();
  else if (screen) screen();
}
addEventListener("keydown", (e) => {
  if(!$("launch").hidden) return;
  if(document.body.classList.contains("inPage")){
    if(e.key==="Escape") close();
    return;
  }
  if(e.key==="Escape" && !$("unhide").hidden) return $("unhide").click();
  if(visiting) return;
  if (demolishing && e.key === "Escape") return close();
  if (
    linearTool() &&
    !build.original &&
    !e.target.matches?.("input,textarea,select")
  ) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!e.repeat)
        placeRoad(
          build.points.length > 1 ? build.points : roadHover || build.points,
        );
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      build.points.pop();
      refresh();
      return;
    }
  }
  if (debug && e.key === "d") {
    daily();
    hour();
  }
});
if(!visiting) watchSave(()=>state);
let lastShadow = -Infinity,
  last = performance.now();
routines(state);
const renderPlan = planningView(o=>{
  close();
  target.set(o.x,0,o.z);
  cam.zoom=1;
  zoom(1);
  focus(o);
});
const updateAtlas = citymap((x, z) => {
  close();
  target.set(x, 0, z);
  cam.zoom = 0.78;
  zoom(1);
}, demandDesk,districtTrips,populationReport);
let ready;
export const firstFrame=new Promise(resolve=>{ready=resolve;});
renderer.setAnimationLoop((now) => {
  if(!ready && (!$("launch").hidden || document.body.classList.contains("inPage"))){
    sound.update(now,state,null,target,cam.zoom,yaw,false);
    last=now;
    return;
  }
  if (document.hidden || document.querySelector("dialog.atlas[open], #saveConflict[open]")) {
    sound.update(now, state, null, target, cam.zoom, yaw, false);
    last = now;
    return;
  }
  if (
    now - last <
    (state.graphics === "low" ? 32 : state.graphics === "medium" ? 21 : 15)
  )
    return;
  adaptResolution((now - last) / 1000);
  const dt = Math.min(0.2, (now - last) / 1000);
  last = now;
  const h = Math.floor(state.clock);
  if (
    state.neighbour || !state.community ||
    state.objects.some((o) => !o.fixed) ||
    Object.values(state.economy.policies).some(Boolean)
  )
    if(!visiting) state.clock += (dt * speed * 24) / daySeconds;
  if (h !== Math.floor(state.clock)) {
    if(state.clock<24) state.weather=forecast(state.day,Math.floor(state.clock));
    state.economy.lastDeposit = regionalHour(state);
  }
  if (state.clock >= 24) daily();
  if (h !== Math.floor(state.clock)) hour();
  const clock = state.clock;
  const winter=seasonIndex(state.day)===3;
  winterCover.value=winter?1:0;
  const snow = winter;
  motionTime += dt * speed;
  if (!reduced) showPipes.flow(motionTime);
  weatherPass(speed ? dt : 0, state.weather, state.graphics === "low");
  smoke(motionTime);
  if(!reduced && cam.zoom>.5) incident.animate(motionTime);
  emergencyMarker(motionTime);
  // Batch simulation work independently of display refresh. A blocked queue
  // rechecks twice a second, and a construction site advances at 10 Hz.
  let completed = false;
  if (speed && state.zones?.length) {
    zoneElapsed += dt;
    if (zoneElapsed >= (state.zones[0].paused ? 0.5 : 0.1)) {
      completed = growZones(state, zoneElapsed * speed, pressure);
      zoneElapsed = 0;
    }
  } else zoneElapsed = 0;
  const zone = state.zones?.[0]?.time > 0 && !state.zones[0].paused ? state.zones[0] : null;
  frame.visible = !!zone;
  crane.visible = !!zone && !reduced;
  if (zone) {
    const [x, z, angle, lotW, lotD] = zone.plots[0];
    frame.position.set(x, height(x, z), z);
    const fraction = (zone.time || 0) / (zone.investor ? 10 : 4);
    frame.rotation.y = angle ?? zone.a ?? 0;
    const dims = lotW ? { w: lotW, d: lotD } : ITEMS[zone.kind] || ITEMS.flat;
    frame.scale.set(
      dims.w / 5,
      0.2 +
        fraction *
          (zone.kind === "company"
            ? 10
            : zone.kind === "apartment" || zone.kind === "factory"
              ? 4
              : 2.2),
      dims.d / 5,
    );
    crane.position.copy(frame.position);
    crane.position.x -= Math.cos(frame.rotation.y) * (dims.w / 2 + 0.45);
    crane.position.z += Math.sin(frame.rotation.y) * (dims.w / 2 + 0.45);
    boom.rotation.y = 0.76 * Math.sin(fraction * 9);
    boom.position.y = frame.scale.y + 3.1;
    cable.scale.y = 1.5 + 0.85 * Math.sin(fraction * 21);
    cable.position.y = -cable.scale.y / 2;
    loadBlock.position.y = -cable.scale.y;
    mast.scale.y = boom.position.y;
    mast.position.y = mast.scale.y / 2;
  }
  if (completed) {
    removeTrees([completed]);
    settle(state);
    // Zoning appends a single property without modifying the street mesh.
    if (
      world.children.length + 1 === state.objects.length &&
      state.objects.at(-1) === completed
    ) {
      const root = batch(model(completed));
      root.userData.owner = completed;
      root.userData.key = modelKey(completed);
      root.userData.property = !completed.len;
      world.add(root);
      if (completed.type === "factory") factories.push(completed);
      lastView = null;
      groundCover();
      shadowBases(state.objects);
      drawZones(state);
      drawPaving();
      sync();
      resetLines();
    } else draw();
    animatePlacement(completed, true);
    hud();
    save(state);
    note(
      label(completed) +
        (!completed.units ? " ready · Hiring" : " ready · Listed"),
    );
    if (build?.cells) refresh();
    else if ($("reports")) screen?.();
  }
  const message = shuttle(state, dt * speed, through.net());
  if (message) {
    note(message);
    sync();
    hud();
    save(state);
    if (
      sel?.units &&
      !$("rent") &&
      !$("panel").querySelector("[data-submenu], details[open]") &&
      document.activeElement?.id !== "room"
    )
      refresh();
  }
  const buses = lines.filter((r) => !r.error && r.mode === "Bus");
  through.net().buses = buses;
  const previousTolls = state.tollIncome;
  shoppingTraffic(dt*speed);
  if (film.active) film.move(dt,state);
  through(state, dt * speed, buses, film.active ? film.camera : cam,overviewMode());
  collectors.update(speed ? dt : 0);
  through.net().visitors = through.cars().filter((c) => c.route);
  through.net().visitors.push(...through.net().shoppingCars.filter(c=>!c.done && !c.queued));
  if (through.net().van) through.net().visitors.push(through.net().van);
  if (previousTolls !== state.tollIncome) {
    $("money").textContent = cash(state.money);
    if (($("passes") || $("dailyBook")) && screen) screen();
  }
  if (lines.length) {
    const finished = runLines(state, lines, active, through.net(), dt * speed, [
      ...through.net().visitors,
      ...Object.values(state.vehicles).filter((c) =>
        ["Arriving", "Leaving"].includes(c.status),
      ),
      ...(state.trips || []),
      ...buses,
    ]);
    if (finished) {
      resolveVisits(state);
      if ($("dailyBook")) screen?.();
      if ($("festivalGuests") && state.festival)
        $("festivalGuests").textContent = state.festival.guests.length;
      hud();
    }
    transport.frame(lines, viewLine,carInView);
    if (viewLine) {
      const current = lines.find((r) => r.line.id === viewLine),
        out = $("riders");
      if (out && current && !current.error) {
        const l = current.line;
        const summary =
          (current.aboard || 0) +
          "/" +
          current.capacity +
          " aboard · " +
          active.filter(
            (p) => p.ride?.id === viewLine && !p.ride.on && !p.path?.length,
          ).length +
          " waiting · " +
          l.trips +
          " rides · " +
          cash(l.income);
        if (out.textContent !== summary) out.textContent = summary;
      }
    }
    const tracked = lines.find((r) => r.line.id === trackingLine && !r.error);
    if (tracked) target.set(tracked.x, 0, tracked.z);
  }
  van.visible = !!state.shuttle?.path && !overviewMode();
  if (van.visible) {
    const { x, z, angle, rise, slope } = vanPose(state.shuttle);
    van.position.set(
      x,
      height(x, z) +
        (rise ? 0.25 + rise : 0.16 + elevation(state.objects, { x, z }, angle)),
      z,
    );
    van.rotation.set(-slope, angle, 0, "YXZ");
    van.scale.setScalar(0.79);
  }
  neighbourhood.update(state,target,now,dt*speed,through.net().lights,true,(cam.zoom<.38 || linearTool()) && !film.active,carInView);
  if(localFollow){
    if(!localFollow.home) districtTrips();
    else {
      target.x=localFollow.x;
      target.z=localFollow.z;
      $("panel").firstChild.textContent=(localFollow.shopCar?"Car":"Walk")+" · "+label(localFollow.goal);
    }
  }
  const list =
    follow && !active.includes(follow) ? [...active, follow] : active;
  const activeSet = new Set(list);
  let arrived = false;
  for (const [p, m] of figures)
    if (byId.get(p.id) !== p || !activeSet.has(p)) {
      actors.remove(m);
      figures.delete(p);
      if (p === follow) close();
    }
  for (const p of list) {
    let m = figures.get(p);
    const hidden=p!==follow && !carInView(p);
    const elapsed=(offTime.get(p)||0)+dt*speed;
    if(hidden){
      if(m) m.visible=false;
      if(elapsed<.24){offTime.set(p,elapsed);continue;}
      offTime.delete(p);
      const walking=p.path?.length;
      if(walking){
        walk(p,elapsed*pace(p),through.net().lights);
        if(!p.path.length) arrived=true;
      }else if(toss(state,p,properties.get(p.dest)?.o,elapsed)) schedule(state);
      else if(p.checkout!=null && p.activity==="Shopping"){
        p.checkout=Math.min(1,p.checkout+elapsed/4);
        p.carryBag=p.checkout>=.5;
      }
      continue;
    }
    offTime.delete(p);
    const uniform = p.plan==="Street maintenance" ? "factory" :
      p.plan === "Working" && p.job ? properties.get(p.job)?.o.type : undefined;
    if (
      !m ||
      m.userData.ageBand !== ageBand(p.age) ||
      m.userData.uniform !== uniform
    ) {
      const priorDoor=m?.userData.door;
      if (m) actors.remove(m);
      m = person(p.id, p.age, p, uniform);
      m.userData.door=priorDoor;
      actors.add(m);
      m.userData.p = p;
      figures.set(p, m);
    }
    if(m.userData.outside) {
      m.position.copy(m.userData.outside);
      delete m.userData.outside;
    }
    const walking = p.path?.length;
    const waiting = walk(
      p,
      elapsed*pace(p),
      through.net().lights,
    );
    if (walking && !p.path.length) arrived = true;
    // Ease the final few steps from the entrance to the interaction point.
    const gap = Math.hypot(m.position.x - p.x, m.position.z - p.z);
    const stepping =
      m.userData.placed && gap > 0.04 && gap < 7 && !p.path?.length;
    const moving = (walking && !waiting) || stepping;
    const fraction = stepping ? Math.min(1, (dt * speed * 3) / gap) : 1;
    const x = m.position.x + (p.x - m.position.x) * fraction,
      z = m.position.z + (p.z - m.position.z) * fraction;
    m.userData.placed = true;
    const facing = Math.atan2(p.x - m.position.x, p.z - m.position.z);

    const property = properties.get(p.dest),
      b = property?.o;
    const seated = p.seat;
    const indoors=indoorAction(p,b,state.clock);
    const entry=entranceProgress(m.userData,p,indoors,motionTime);
    m.visible =
      (p===follow || film.active || cam.zoom>=.34) && !p.away && !(p.shopCar && !p.shopCar.queued) &&
      !p.ride?.on &&
      (indoors ? entry<1 : !["Home", "Sheltering"].includes(p.activity)) &&
      (p === follow ||
        Math.hypot(x - target.x, z - target.z) <
          (Math.hypot(cam.right, cam.top) * 1.65) / cam.zoom + 6);
    m.position.set(x, height(x, z) + 0.15, z);
    if (!p.path?.length && b && !b.len && contains(b, m.position))
      m.position.y = property.base + (seated ? 0.12 : 0.1);
    m.rotation.y = stepping ? facing : moving ? p.angle : b?.a || 0;
    if (!moving && b && !b.len && !p.partner && b.type !== "bench") {
      const point = b.type === "parking" ? state.vehicles?.[p.id]?.bay : b;
      if (point) m.rotation.y = Math.atan2(point.x - p.x, point.z - p.z);
    }
    if (!moving && p.seat && venues[b?.type]) {
      m.rotation.y = b.a + Math.PI;
      if (["teahouse","nightmarket"].includes(b.type))
        m.rotation.y =
          b.a + ((b.show?.audience.indexOf(p.id) % 2 ? -1 : 1) * Math.PI) / 2;
    }
    if (p.meeting && p.seat && b?.type !== "bench") m.position.y -= 0.13;
    p.simple =
      (state.graphics === "low" && cam.zoom < 1) ||
      Math.hypot(x - target.x, z - target.z) > 25;
    if(p.activity==="Throwing snowballs" && b) m.rotation.y=b.a+(p.id%2?-1:1)*Math.PI/2;
    p.raining = state.weather === "Rain";
    if (!moving && toss(state, p, b, dt * speed)) {
      schedule(state);
      if (sel === b) refresh();
    }
    if (p.checkout != null) {
      if (!moving && p.activity === "Shopping") {
        p.checkout = Math.min(1, p.checkout + (dt * speed) / 4);
        p.carryBag = p.checkout>=0.5;
      } else if (p.activity !== "Shopping") {
        delete p.checkout;
      }
    }
    if (!moving && p.activity !== "Shopping") delete p.carryBag;
    if (!indoors && m.userData.door) {
      const door=m.userData.door;
      door.left??=motionTime;
      const t=Math.min(1,(motionTime-door.left)/.8);
      if(t>=1 || Math.hypot(door.x-x,door.z-z)>7) delete m.userData.door;
      else if(m.visible) {
        m.userData.outside=m.position.clone();
        m.position.set(door.x+(x-door.x)*t,m.position.y,door.z+(z-door.z)*t);
        m.rotation.y=Math.atan2(x-door.x,z-door.z);
      }
    }
    if (indoors && (m.visible || !m.userData.door)) {
      // Turn into the actual doorway after the curb leg. Keep simulation
      // coordinates on navigable pavement for the resident's next journey.
      const {w,d}=box2(b);
      const yard=b.lotD>=5 && b.lotW>=5;
      const inset=teaching(b.type) || b.type==="clinic" ? .65 : b.type==="store"?d*.23:b.type==="factory"?(yard?2.35:.25):
        b.type==="company"?(yard?2:.1):b.lotD>=5?(w>=5?.82:2.05):.36;
      const u=b.type==="store"?w*.28:b.type==="flat"?-w*.16:0;
      const door=local(b,u,d/2-inset-.28);
      m.userData.door=door;
      m.userData.outside=m.position.clone();
      m.rotation.y=Math.atan2(door.x-x,door.z-z);
      m.position.set(x+(door.x-x)*entry,property.base+.15,z+(door.z-z)*entry);
    }
    if (m.visible) gesture(m, p, byId.get(p.partner), motionTime, moving || !!indoors);
    if (p === follow) {
      target.x = x;
      target.z = z;
      $("panel").firstChild.textContent = p.name + " · " + doing(p);
    }
  }
  if (arrived) {
    resolveVisits(state);
    $("money").textContent = cash(state.money);
    if ($("festivalGuests") && state.festival)
      $("festivalGuests").textContent = state.festival.guests.length;
    if (
      previousThanks !== (state.favours || 0) ||
      state.showIncome !== displayedShows
    )
      hud();
    if (
      sel &&
      !$("rent") &&
      !$("panel").querySelector("[data-submenu], details[open]") &&
      document.activeElement?.id !== "room"
    )
      refresh();
    else if (screen && !$("deathReport")) screen();
  }
  for(const g of visibleShows) g.userData.animateShow(
    cam.zoom>.6 && (g.userData.tourSite ?
      g.userData.tourSite.tour?.stamp===state.day*24+Math.floor(state.clock) && g.userData.tourSite.connected :
      showing(state,g.userData.venue)),motionTime);
  if (debug || $("debug").textContent)
    $("debug").textContent = debug
      ? `Day ${state.day} · ${state.census.population} residents · ${renderer.info.render.calls} draws · D skips day`
      : "";
  const { light, warm, angle } = sky(state.day, clock, state.weather);
  const haze = state.weather === "Fog";
  cloudCover = THREE.MathUtils.damp(
    cloudCover,
    state.weather === "Clear" ? 0 : state.weather === "Cloudy" ? 0.57 : 1,
    0.68,
    dt,
  );
  mist = THREE.MathUtils.damp(mist, haze ? 1 : 0, 0.5, dt);
  waterway.update(
    state,
    light,
    screen === refreshRiver || build?.type === "road",
    pierLinked, angle, warm*(1-cloudCover), cloudCover,
  );
  const goldenHour = warm * (1 - cloudCover * 0.82);
  scene.background
    .lerpColors(night, day, light)
    .lerp(overcast, cloudCover * light * 0.78)
    .lerp(gold, goldenHour * 0.49);
  scene.fog.color.copy(scene.background);
  scene.fog.near = (pitch<0.32 ? 247 : 258) - 36 * mist;
  scene.fog.far = (pitch<0.32 ? 326 : 379) - 77 * mist;
  const aerialHaze=film.active ? 0 : THREE.MathUtils.smoothstep(.52-cam.zoom,0,.29);
  scene.fog.near-=aerialHaze*39;
  scene.fog.far+=aerialHaze*94;
  const opacity=(aerialHaze*.54).toFixed(2);
  if(cloudVeil.style.opacity!==opacity) cloudVeil.style.opacity=opacity;
  hemi.intensity = 0.84 + light * (0.66 + 0.19 * cloudCover);
  hemi.color
    .setHex(0x879fcc)
    .lerp(snow ? snowSky : clearSky, light)
    .lerp(gold, goldenHour * 0.12);
  sun.color
    .setHex(0x9bbcff)
    .lerp(daySun, light)
    .lerp(gold, goldenHour * 0.96);
  sun.intensity = 0.28 + light * (2.02 - 1.44 * cloudCover)*(winter?.56:1);
  for (const m of glowMats()) m.emissiveIntensity = (1 - light) * 1.18;
  cam.position.set(
    target.x + 250 * Math.sin(yaw) * Math.cos(pitch),
    250 * Math.sin(pitch),
    target.z + 250 * Math.cos(yaw) * Math.cos(pitch),
  );
  cam.lookAt(target);
  const focus=film.active?film.focus:target;
  sun.position.set(
    focus.x - 23 * Math.cos(angle),
    5 + 20 * Math.max(0, Math.sin(angle)),
    focus.z + 11,
  );
  sun.target.position.copy(focus);
  if (
    sun.castShadow &&
    now - lastShadow > (resolutionScale < .85 || overviewMode() ? 360 : state.graphics === "medium" ? 180 : 85)
  ) {
    renderer.shadowMap.needsUpdate = true;
    lastShadow = now;
  }
  through.net().motorway = state.trips?.length
    ? through.cars().filter((c) => !c.route && c.lane === 3)
    : [];
  renderDispatch(dt * speed);
  traffic(dt * speed);
  roadWeather(state.weather,light,dt*speed,reduced ? 0 : motionTime,winter?clock:24);
  pools.update(state, light, cam, through);
  sound.update(
    now,
    state,
    buses.length ? through.cars().concat(buses) : through.cars(),
    target,
    cam.zoom,
    yaw,
    speed,
    through.net().busy,
  );
  const traveller=localFollow || follow || tracking;
  tripRing.visible=!!traveller && !film.active;
  if(tripRing.visible){
    const {x,z}=traveller;
    tripRing.position.set(x,height(x,z)+.18+(traveller.shopCar?.lift||traveller.lift||0),z);
    tripRing.scale.setScalar((tracking || traveller.shopCar || traveller.ride?.on ? 2.4:1)+.08*Math.sin(4*motionTime));
  }
  const viewing=showInterior();
  if (viewing!==roomOpen) $("view").style.visibility=viewing?"hidden":"";
  roomOpen=viewing;
  if(roomOpen) {
    if(film.active)film.leave();
    speech.hidden=true;
    badges.render(cam,now,true);
    return;
  }
  badges.render(cam,now,!!(overviewMode() || film.active || state.hideBadges || build || demolishing || tracking || follow || screen));
  trimFoliage(now);
  if(winter || plowing) {
    const clearing=winter && clock>=5 && clock<7;
    if(clearing || plowing) for(const g of visibleStreets) g.userData.clearSnow(clock,clearing);
    plowing=clearing;
  }
  for(const farm of visibleFarms)
    farm.userData.field(farm.userData.owner,clock,true);
  updateAtlas(now, state, pressure, target, yaw, cam, pitch);
  skyMotion(reduced ? 0 : now * 0.001, light, clock);
  if(film.active) {
    speech.hidden=true;
    film.render(renderer,light,goldenHour,cloudCover,angle,reduced ? 0 : motionTime);
    return;
  }
  const ghost = previewMotion();
  feel.render(
    dt,
    cam,
    (renderer.domElement.height * cam.zoom) / (cam.top - cam.bottom),
    ghost,
    () => {
      renderPlan(updateAtlas.mode(),now,state,world,()=>lens.render(
        renderer,
        scene,
        cam,
        250,
        state.graphics === "high" && !reduced && resolutionScale>=.85 && !overviewMode(),
      ));
    },
  );
  showSpeech();
  if(ready){ready();ready=null;}
});
resize();
function centerTown() {
  const anchor =
    state.objects.find((o) => o.units) ||
    state.objects.find((o) => !o.fixed && !o.feeder);
  if (anchor) target.set(anchor.x, 0, anchor.z);
  else {
    target.set(12, 0, (state.objects.find((o) => o.highway)?.z ?? -51) + 13);
    yaw = 0;
  }
  cam.zoom = anchor ? 0.75 : 0.45;
  if (!anchor) {
    target.set(6, 0, -24);
    pitch = 0.74;
    yaw = -0.26;
  }
  cam.updateProjectionMatrix();
}
centerTown();
draw();
// Keep the first neighbourhood in view when loading a developed city.
function frameNeighbourhood() {
  let prominent, tallest=9;
  const bounds=new THREE.Box3();
  for(const root of world.children){
    const o=root.userData.owner;
    if(!(o.type==="company" || o.roomsPerFloor) || Math.hypot(o.x-target.x,o.z-target.z)>18) continue;
    const rise=bounds.setFromObject(root).max.y-height(o.x,o.z);
    if(rise>tallest){
      tallest=rise;
      prominent=o;
    }
  }
  if(prominent) frameTower(prominent);
}
frameNeighbourhood();
hud();
bar();
if (state.community && !homes(state).length)
  note("Connect a road to the highway, then open Services");
for (const [t, fn] of [
  [
    "City",
    () => {
      close();
      const lots = state.objects.filter((o) => !o.fixed);
      if (!lots.length) return centerTown();
      const bounds = new THREE.Box3();
      for (const o of lots)
        bounds.expandByPoint(new THREE.Vector3(o.x, 0, o.z));
      bounds.getCenter(target);
      yaw = -0.36;
      pitch = 0.81;
      const size = bounds.getSize(new THREE.Vector3());
      cam.zoom = Math.max(
        minimumZoom(),
        Math.min(
          0.64,
          (cam.right * 1.6) / (size.x + size.z * 0.36 + 16),
          (cam.top * 1.6) / (size.z + size.x * 0.36 + 16),
        ),
      );
      zoom(1);
    },
  ],
  ["+", () => zoom(1.3)],
  ["−", () => zoom(1 / 1.3)],
  ["⟲", () => (yaw -= Math.PI / 4)],
  ["⟳", () => (yaw += Math.PI / 4)],
  ["Tilt", () => (pitch = pitch > 1 ? 0.35 : pitch + 0.27)],
  ["Hide",hideUI],
  ["View", () => {
    close();
    film.open(state);
    lastView=null;
  }],
]) {
  const b = document.createElement("button");
  b.textContent = t;
  b.onclick = fn;
  $("view").append(b);
}

export {note as accountNotice};
