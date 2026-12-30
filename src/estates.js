import { yardFence } from "./fences.js";
import { foundationTiles } from "./paving.js";
import { gardenTree } from "./trees.js";
import { homeDrive } from "./driveways.js";
import { miniature } from "./miniatures.js";

// Street is local +Z. Keep a continuous pedestrian route to the curb,
// and reserve a full car-length beside or in front of the building.
export function estatePlan(o) {
  const w = o.lotW, d = o.lotD;
  const factory = o.type === "factory";
  const house = o.type === "flat" && !o.roomsPerFloor;
  const variant = Math.floor(Math.abs(Math.sin(o.x*12.9898+o.z*78.233)*43758.5453)) % 4;
  const side = house && w >= 5;
  const lane = side ? 1.55 : 0;
  const front = house ? (side ? 0.82 : 2.05) : factory ? 2.35 : 2;
  const span = w - lane - (house ? 0.44 : 0.32);
  const depth = Math.min(d - front - 0.22, house ? 3.45 + variant * 0.17 : 5);
  const x = -lane / 2, z = d/2 - front - depth/2;
  const name = house ? "Detached garden" : factory ? "Loading yard" :
    o.roomsPerFloor ? "Apartment court" : "Office plaza";
  const scaleY = Math.min(1,0.57+span/12);
  const path = house ? x-span*0.16 : factory ? 0 : -0.4;
  const drive = homeDrive(o) ?? (factory ? 0 : 0.87);
  return {w,d,house,factory,variant,side,front,span,depth,x,z,name,scaleY,path,drive};
}
export function estate(o) {
  const layout = estatePlan(o);
  const {name,w,d,house,factory,variant,side,front,span,depth,x,z,drive,path} = layout;
  const yard = miniature([name,w,d,variant].join(":"), p => {
    const box = (...args) => p("block", ...args);
    const stone = 0xbcb8ab, asphalt = 0x666b6e;
    box(house ? [0x7b8848,0x708043,0x909653,0x818a4e][variant] : asphalt,
      0,house ? -0.50 : -0.46,0,w,1,d);
    const bay = (bx,bz,occupied) => {
      box(house ? stone : asphalt,bx,0.055,bz,1.07,0.04,1.88);
      for (const i of [-1,1]) {
        box(0xf5ebd4,bx+i*0.52,0.08,bz,0.027,0.014,1.82);
        if (occupied) for (const j of [-1,1])
          box(0x222830,bx+i*0.34,0.22,bz+j*0.48,0.1,0.27,0.28);
      }
      if (!occupied) return;
      const color = [0x873831,0xd9d4c6,0x40596e,0x777e81][variant];
      p("soft",color,bx,0.34,bz,0.74,0.34,1.57);
      p("soft",0x304655,bx,0.55,bz-0.06,0.68,0.32,0.92);
      box(color,bx,0.714,bz-0.06,0.6,0.04,0.63);
      for (const i of [-1,1]) box(0xffedc1,bx+i*0.235,0.36,bz+0.79,0.16,0.08,0.025);
    };
    const curb = d/2;
    if (house) {

      foundationTiles(box, x, z, span + 0.18, depth + 0.16, 0.063);
      box(stone,drive,0.052,curb-1,1.21,0.035,2);
      bay(drive,curb-1,false);
      const steps = Math.ceil((front + 0.28) / 0.44);
      const tile = (front + 0.28) / steps;
      for (let i = 0; i < steps; i++)
        box(i % 2 ? stone : 0xc6c1b3, path, 0.057, curb-(i+0.5)*tile, 0.44, 0.047, tile-0.014);
      yardFence(box, w, d, path, drive, variant);
      if (z-depth/2+curb > 1.35) {
        const rear = z-depth/2;
        if (variant === 2 && w >= 5 && rear+curb >= 1.85) {
          // Recessed plunge pool and stone coping.
          box(0xd0c7b4,0.42,0.07,rear-0.92,2.4,0.09,1.38);
          box(0x416f73,0.42,0.12,rear-0.92,2.17,0.02,1.16);
          box(0x66999c,0.42,0.133,rear-0.92,1.97,0.012,1.04);
          for (const i of [0,1,2])
            box(0x89b3ae,-0.48+i*0.11,0.145,rear-0.92,0.09,0.012,0.89);
        } else {
          if (variant === 0 && w >= 5) {
            for (const dx of [-0.68,0.68]) for (const dz of [-1.11,-0.14])
              box(0x77583e,0.35+dx,0.62,rear+dz,0.065,1.16,0.065);
            for (const dz of [-1.11,-0.14])
              box(0x77583e,0.35,1.2,rear+dz,1.56,0.075,0.075);
            for (let j=-4;j<=4;j++)
              box(0xac885f,0.35+j*0.18,1.27,rear-0.62,0.092,0.068,1.22);
          }
          box(0xb39b7e,0.35,0.09,z-depth/2-0.58,1.25,0.1,1.1);
          p("tube",0xe8d4ac,0.35,0.45,z-depth/2-0.58,0.58,0.09,0.58);
          p("tube",0x524e48,0.35,0.28,z-depth/2-0.58,0.07,0.35,0.07);
        }
      }
    } else if (factory) {
      for (const i of [-1,1]) {
        box(0xe4bd57,i*0.74,0.06,curb-1.1,0.05,0.03,2.2);
        const bx = i*(w/2-0.65);
        box(i===1 ? [0x933f29,0xb28141,0x26525e,0x8a4335][variant] : 0x375e72,bx,0.53,curb-1.15,0.93,0.96,1.92);
        for (let j=-3;j<=3;j++)
          box(0x4d4b47,bx+j*0.115,0.54,curb-0.18,0.025,0.86,0.03);
      }
      box(0x42474b,0,0.8,curb-front-0.05,1.3,1.56,0.38);
      for (let j=0;j<9;j++) box(0xa2a89f,0,0.19+j*0.15,curb-front+0.15,1.18,0.12,0.05);
    } else {
      box(stone,-0.4,0.065,curb-1,1.35,0.06,2);
      for (const i of [-1,1]) {
        const bx = i*(w/2-0.62);
        if (variant===1 || (variant===2 && i===1)) {
          box(0xb6b0a4,bx,0.09,curb-1,1.12,0.1,1.96);
          for (const end of [-1,1]) {
            box(0x696c66,bx,0.24,curb-1+end*0.67,0.87,0.26,0.44);
            box(0x597444,bx,0.46,curb-1+end*0.67,0.79,0.24,0.4);
          }
          box(0x80583e,bx,0.28,curb-1,0.44,0.26,0.84);
        } else box(0x708752,bx,0.09,curb-1,1.12,0.1,1.96);
      }
      bay(drive,curb-1,false);
      if (w>=7) bay(-1.72,curb-1,variant===1);
    }
  });
  const curb = d/2;
  if (house) {
    if (side) gardenTree(yard,drive,curb-2.97,0.63,2.15+variant*0.1,variant);
    else gardenTree(yard,-w/2+0.45,curb-0.79,0.41,1.52,variant);
    if (z-depth/2+curb > 1.35)
      gardenTree(yard,-w/2+0.75,-curb+0.83,0.68,2.33,variant);
  } else if (!factory) {
    for (const i of [-1,1])
      if (variant!==1 && !(variant===2 && i===1)) gardenTree(yard,i*(w/2-0.62),curb-1,0.52,1.94,variant,variant===3);
  }
  yard.name = name;
  return { yard, ...layout };
}
