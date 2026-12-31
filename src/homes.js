import { yardFence } from "./fences.js";
import { foundationTiles } from "./paving.js";
import { miniature } from "./miniatures.js";

const milk = 0xebe5d7,
  wood = 0x906849,
  slate = 0x434141,
  brick = 0x8c5140;
const designs = [
  // wall, accent, roof
  [0xd3c5a9, 0x586054, 0x565451], // gabled cottage
  [0xe6ded0, 0x845b45, 0x635f56], // terrace villa
  [0x965b46, 0xdccfb8, 0x393e42], // twin gables
  [0x909786, 0xf3e6cb, 0x845344], // veranda
  [0xc9c6b9, 0x56564f, 0x454a4e], // split roof
];
function crown(style) {
  const [wall, accent, roof] = designs[style - 2];
  return miniature("crown-home-" + style, (p) => {
    const box = (...args) => p("block", ...args);
    function gable(x, z, w, h, d) {
      p("gable", wall, x, 0, z, w, h, d);
      const angle = Math.atan2(h, w / 2),
        span = Math.hypot(h, w / 2) + 0.19;
      for (const s of [-1, 1]) {
        const blade = (color, y, at, t, depth) =>
          box(color, x + (s * w) / 4, y, at, span, t, depth, 0, 0, -s * angle);
        // Ridge flashing, metal gutters and overlapping courses of tile.
        if (s === 1) box(slate, x, h + 0.11, z, 0.12, 0.09, d + 0.39);
        box(slate, x + s*(w/2 + 0.13), -0.022, z, 0.085, 0.08, d + 0.34);
        for (let row = 1; row <= 5; row++) {
          const t = row / 6;
          box(slate, x + s*(w*t/2 + 0.11*Math.sin(angle)),
            h*(1-t) + 0.054 + 0.07*Math.cos(angle), z,
            0.043, 0.028, d + 0.31, 0, 0, -s*angle);
        }
        blade(roof, h / 2 + 0.04, z, 0.14, d + 0.36);
        blade(milk, h / 2 + 0.02, z + d / 2 + 0.19, 0.107, 0.05);
        for (let i = -3; i <= 3; i++)
          blade(slate, h / 2 + 0.117, z + (i * d) / 7, 0.02, 0.031);
      }
      p("tube", milk, x, 0.39 * h, z + d / 2, 0.39, 0.1, 0.39, Math.PI / 2);
      p(
        "tube",
        slate,
        x,
        0.39 * h,
        z + d / 2 + 0.055,
        0.25,
        0.055,
        0.25,
        Math.PI / 2,
      );
    }
    if (style === 2 || style === 5) {
      gable(0, -0.2, 3.8, style === 2 ? 1.26 : 0.72, 3.34);
      box(brick, 1.17, 0.73, -0.86, 0.44, 1.51, 0.45);
      box(slate, 1.17, 1.49, -0.86, 0.56, 0.12, 0.57);
      if (style === 2) gable(-0.82, 1.8, 1.28, 0.46, 0.79);
    } else if (style === 4) {
      for (const s of [-1, 1]) gable(s * 0.99, -0.2, 1.78, 1.02, 3.4);
    } else if (style === 3) {
      box(roof, 0, 0.04, -0.14, 4.06, 0.13, 3.71);
      for (const s of [-1, 1]) {
        box(milk, 0, 0.17, -0.14 + s * 1.79, 4.06, 0.25, 0.1);
        box(milk, s * 1.97, 0.17, -0.14, 0.11, 0.25, 3.65);
      }
      box(milk, 1, 0.36, -0.88, 1.56, 0.65, 1.39);
      box(accent, 1, 0.72, -0.88, 1.72, 0.13, 1.55);
      for (let i = -1; i <= 1; i++)
        box(0x295273, -0.95, 0.32, i * 0.86, 1.34, 0.08, 0.79, 0.18);
      for (let i = 0; i < 7; i++)
        box(wood, 0.26 + i * 0.26, 0.62, 0.9, 0.105, 0.1, 1.22);
      for (const x of [0.26, 1.82])
        for (const z of [0.32, 1.49]) box(wood, x, 0.32, z, 0.09, 0.62, 0.09);
    } else {
      for (const s of [-1, 1]) {
        const high = s === -1 ? 0.55 : 0.24;
        box(accent, s * 0.95, high * 0.5, -0.2, 1.9, high, 3.4);
        box(roof, s * 1.02, high + 0.03, -0.2, 2.19, 0.17, 3.88, 0, 0, 0.14);
        box(wood, s * 1.02, high - 0.05, 1.73, 2.2, 0.1, 0.1, 0, 0, 0.14);
      }
    }
  });
}

// Cache a reusable floor, then stack it without baking the floor count into the key.
function storey(style, upper, upgraded) {
  const [wall, accent, roof] = designs[style - 2];
  return miniature("home-" + [style, upper, upgraded].join("-"), (p) => {
    const box = (...args) => p("block", ...args);
    const modern = style === 3 || style === 6;
    box(wall, 0, 0.85, -0.2, 3.8, 1.7, 3.4);
    box(modern ? slate : milk, 0, 1.65, -0.2, 3.91, 0.1, 3.53);
    const win = (x, y, z, w) => {
      box(milk, x, y, z, w + 0.14, 1.03, 0.1);
      box(slate, x, y, z + 0.055, w, 0.89, 0.04);
      box(milk, x, y, z + 0.12, 0.045, 0.88, 0.04);
      box(milk, x, y - 0.5, z + 0.07, w + 0.23, 0.07, 0.19);
      if (!modern)
        for (const s of [-1, 1])
          box(accent, x + s * (w / 2 + 0.144), y, z + 0.07, 0.162, 0.96, 0.068);
      if (upgraded)
        box(accent, x, y + 0.58, z + 0.14, w + 0.3, 0.075, 0.39, 0.24);
    };
    if (upper) win(-0.82, 0.89, 1.54, 0.88);
    else {
      box(milk, -0.82, 0.71, 1.54, 0.93, 1.44, 0.13);
      box(style === 4 ? slate : accent, -0.82, 0.68, 1.63, 0.76, 1.36, 0.08);
      box(0x345365, -0.82, 0.97, 1.68, 0.52, 0.49, 0.05);
      box(0xffc452, -0.56, 0.59, 1.7, 0.08, 0.09, 0.055);
    }
    if (modern) {
      box(wood, 1, 0.83, 1.65, 1.7, 1.66, 0.45);
      for (let j = 0; j < 5; j++)
        box(accent, -1.81 + j * 0.092, 0.8, 1.63, 0.047, 1.61, 0.19);
      if (!upper) box(milk, 0.24, 1.62, 1.91, 3.61, 0.16, 0.65);
    }
    // Recessed timber trims and planted window boxes on the street elevation.
    const face=modern?2.02:1.66;
    box(wood,0.95,0.36,face+0.06,modern?1.46:1.06,0.17,0.21);
    for(let i=-2;i<=2;i++) {
      const x=0.95+i*(modern?0.28:0.19);
      p("stone",i%2?0x60723d:0x49613a,x,0.49,face+0.06,0.26,0.18,0.2);
      if(i%2) p("oval",style%2?0xf3cf91:0xb05d4a,x,0.56,face+0.12,0.09,0.08,0.085);
    }
    if(!modern && style!==5)
      for(const x of [0.27,1.63]) {
        box(accent,x,0.9,face,0.22,1.01,0.064);
        for(let i=-3;i<=3;i++) box(slate,x,0.9+0.12*i,face+0.039,0.17,0.026,0.028);
      }
    win(0.95, 0.89, modern ? 1.9 : 1.54, modern ? 1.34 : 0.93);
    for (const s of [-1, 1]) {
      for (const z of [-1, 0.55]) {
        box(milk, s * 1.91, 0.88, z, 0.1, 0.98, 0.82);
        box(slate, s * 1.96, 0.88, z, 0.05, 0.85, 0.71);
        box(milk, s * 2, 0.88, z, 0.04, 0.85, 0.05);
      }
      box(milk, s * 0.92, 0.87, -1.93, 1.13, 0.99, 0.09);
      box(slate, s * 0.92, 0.87, -1.99, 1, 0.87, 0.045);
    }
    if (style === 5 || upper) {
      box(wood, 0, 0.04, 1.94, 3.85, 0.1, 0.86);
      for (const x of [-1.77, 0.04, 1.77])
        box(milk, x, 0.81, 2.24, 0.105, 1.62, 0.105);
      box(roof, 0, 1.59, 1.99, 4.03, 0.14, 0.96, 0.16);
      for (let i = 0; i <= 16; i++) {
        if (!upper && i >= 3 && i <= 7) continue;
        box(milk, -1.76 + i * 0.22, 0.34, 2.27, 0.052, 0.65, 0.05);
      }
      for (const [x, w] of upper
        ? [[0, 3.66]]
        : [
            [-1.56, 0.46],
            [0.9, 1.78],
          ])
        box(milk, x, 0.67, 2.27, w, 0.072, 0.09);
    }
    if (!upper) {
      box(0xa49987, 0, -0.085, -0.2, 3.94, 0.17, 3.56);
      for (let i = 0; i < 3; i++)
        box(0xd0c5b3, -0.82, -0.065 - i * 0.019, 1.79 + i * 0.262, 0.92, 0.137 - i * 0.038, 0.25);
      if (modern) {
        for (const x of [-1.86, 1.94]) {
          p("taper", slate, x, 0.09, 2.12, 0.48, 0.45, 0.48);
          p("stone", 0x356f49, x, 0.62, 2.12, 0.58, 1.13, 0.58);
        }
        box(wood, 0.86, 0.28, 2.24, 1.27, 0.1, 0.35);
        for (const x of [0.39, 1.33])
          box(slate, x, 0.13, 2.24, 0.08, 0.26, 0.27);
      } else
        for (const x of style === 5
          ? [-1.89]
          : style === 4
            ? [0.43, 1.33]
            : [-1.83, 0.49, 1.42]) {
          box(wood, x, 0.09, 2.12, 0.68, 0.44, 0.52);
          for (let j = -1; j <= 1; j++) {
            p(
              "stone",
              j ? 0x468447 : 0x78a743,
              x + 0.21 * j,
              0.4,
              2.12,
              0.46,
              0.5,
              0.53,
            );
            p(
              "stone",
              j === 1 ? 0xffcd56 : 0xff8375,
              x + 0.21 * j,
              0.58,
              2.21,
              0.135,
              0.135,
              0.135,
            );
          }
        }
    }
  });
}
export function home(g, o, glass) {
  const modern = o.style === 3 || o.style === 6;
  for (let i = 0; i < o.floors; i++) {
    const floor = storey(o.style, i > 0, o.units[i].quality > 1);
    floor.position.y = 0.14 + i * 1.7;
    g.add(floor);
    const y = floor.position.y + 0.89;
    glass(0.95, y, modern ? 1.995 : 1.635, modern ? 1.29 : 0.88, 0.84);
    if (i) glass(-0.82, y, 1.635, 0.84, 0.84);
    for (const side of [-1, 1]) {
      glass(0.92 * side, y, -2.02, 0.96, 0.81);
      for (const z of [-1, 0.55]) glass(1.99 * side, y, z, 0.03, 0.8, 0.68);
    }
  }
  if (o.level>=2) {
    // Renovated terraces keep their footprint. A zinc canopy on brackets
    // shelters the door, with planted window boxes on premium properties.
    const trim=miniature("renovation/"+(o.level>=3)+"/"+modern,p=>{
      const box=(...args)=>p("block",...args);
      box(0x374644,-.85,1.48,1.97,1.35,.08,.68);
      for(const x of [-1.38,-.32]) box(wood,x,1.34,1.81,.055,.28,.055);
      if(o.level<3) return;
      const z=modern?2.10:1.76;
      box(0x935739,.95,.53,z,1.16,.16,.25);
      for(let i=0;i<5;i++) {
        const x=.51+i*.22;
        p("stone",0x486137,x,.66,z,.29,.22,.24);
        p("stone",i%2?0xdca262:0xc06960,x,.76,z,.12,.09,.13);
      }
    });
    g.add(trim);
  }
  const cap = crown(o.style);
  cap.position.y = 0.14 + o.floors * 1.7;
  g.add(cap);
}

// Keep garden geometry independent of the number of storeys. Each lot
// reuses a small set of baked meshes even when a street has many houses.
export function garden(g, o, w, d, span, depth) {
  const seed = Math.abs(Math.round(31 * o.x + 47 * o.z) + 19 * (o.style || 0));
  const fenced = seed % 5 < 2;
  const k = Math.min(1, w / 4, d / 4);
  const yard = miniature(
    "garden:" + [w, d, fenced, seed % 4, span, depth, !!o.roomsPerFloor, !!o.rich].join("/"),
    (part) => {
      const box = (...a) => part("block", ...a);
      const bush = (x, z, size) => {
        part("stone", 0x28624b, x, 0.26 * size, z, size, 0.67 * size, size);
        part(
          "stone",
          0x76a64e,
          x + 0.08 * size,
          0.42 * size,
          z,
          0.78 * size,
          0.62 * size,
          0.74 * size,
        );
      };
      if (!o.roomsPerFloor)
        foundationTiles(box, 0, (d - depth) / 2, span * 0.98, depth * 0.98, 0.039);
      const edge = w / 2 - 0.11 * k;
      if (!o.roomsPerFloor && !o.rich) {
        yardFence(box, w, d, -0.16 * w, null, seed % 4);
      } else if (fenced && !o.rich) {
        const rail = (x, z, width, depth) =>
          box(
            seed % 4 === 0 ? wood : milk,
            x,
            0.34 * k,
            z,
            width,
            0.09 * k,
            depth,
          );
        const n = Math.ceil(w / (0.33 * k));
        for (let i = 0; i <= n; i++)
          box(
            milk,
            -edge + (2 * edge * i) / n,
            0.29 * k,
            -d / 2 + 0.1 * k,
            0.14 * k,
            0.58 * k,
            0.115 * k,
          );
        rail(0, -d / 2 + 0.1 * k, 2 * edge, 0.09 * k);
        for (const side of [-1, 1]) {
          const length = Math.min(d - 0.24 * k, 4 * k);
          rail(side * edge, -d / 2 + 0.1 * k + length / 2, 0.08 * k, length);
          for (let i = 1; i <= 4; i++)
            box(
              milk,
              side * edge,
              0.26 * k,
              -d / 2 + 0.1 * k + (length * i) / 4,
              0.12 * k,
              0.52 * k,
              0.12 * k,
            );
        }
      }
      for (const side of [-1, 1])
        bush(side * (w / 2 - 0.42 * k), -d / 2 + 0.48 * k, 0.7 * k);
    },
  );
  yard.name = fenced ? "Picket garden" : "Open garden";
  g.add(yard);
}

// A continuous building line along the pavement. Keep the front doors
// aligned when the depth of the rear gardens changes from parcel to parcel.
export function terrace(g,o,glass) {
  const style=o.style || 0;
  const wall=[0xa76750,0xdfd3b9,0xbca48c,0x864e40,0xcac6b9,0x958571,0xddd6c5][style];
  const stone=0xe4dacc, iron=0x34403f, slate=0x45494b;
  const levels=o.floors+1; // ground living room plus upstairs bedrooms
  const top=levels*1.49+0.12;
  const shell=miniature("terrace/"+style+"/"+levels,p=>{
    const box=(...v)=>p("block",...v);
    box(wall,0,top/2,-0.19,4.86,top,3.96);
    box(iron,0,0.13,-0.19,4.9,0.26,4);
    for(let i=0;i<levels;i++) {
      const y=0.93+i*1.49;
      box(stone,0,y+0.65,-0.19,4.94,0.09,4.08);
      for(const side of [-1,1]) {
        const z=side===1?1.79:-2.17;
        for(const x of [-1.47,0,1.47]) {
          if(!i && side===1 && x<0) continue;
          box(stone,x,y,z,1.04,1.09,0.12);
          box(iron,x,y,z+side*0.065,0.92,0.98,0.08);
          box(stone,x,y-0.53,z+side*0.08,1.12,0.08,0.21);
          box(iron,x,y,z+side*0.15,0.045,0.9,0.04);
          box(iron,x,y+0.16,z+side*0.15,0.89,0.042,0.04);
        }
      }
      if(i===1) {
        box(stone,0.73,y-0.61,2.1,2.84,0.11,0.68);
        for(let k=0;k<=12;k++) box(iron,-0.61+k*0.22,y-0.29,2.39,0.032,0.59,0.034);
        box(iron,0.71,y,2.39,2.73,0.054,0.065);
        for(const x of [-0.61,2.03]) box(iron,x,y,2.1,0.05,0.054,0.6);
        box(0x97593e,1.48,y-0.46,2.12,0.74,0.2,0.23);
        for(const x of [1.23,1.48,1.73]) p("stone",0x596e44,x,y-0.26,2.12,0.33,0.35,0.3);
      }
    }
    box(stone,-1.47,0.83,1.85,1.14,1.55,0.18);
    box([0x344c45,0x703d31,0x304655][style%3],-1.47,0.81,1.96,0.9,1.36,0.08);
    box(0xc09356,-1.17,0.75,2.03,0.066,0.12,0.055);
    box(slate,-1.47,1.65,2.11,1.42,0.09,0.66);
    box(stone,-1.47,0.09,2.14,1.14,0.18,0.72);
    if(style%2) {
      box(slate,0,top+0.04,-0.19,4.95,0.13,4.21);
      for(const side of [-1,1]) {
        box(wall,0,top+0.19,-0.19+side*2,4.93,0.28,0.13);
        box(wall,side*2.4,top+0.19,-0.19,0.13,0.28,4);
      }
      for(const x of [-1.36,0,1.36]) for(const z of [-1.04,0.3])
        box(0x293f52,x,top+0.29,z,1.29,0.076,1.26,0.2);
    } else {
      p("gable",wall,0,top,-0.19,4.32,0.86,4.84,0,Math.PI/2);
      for(const side of [-1,1]) {
        box(slate,0,top+0.43,-0.19+side*1.05,4.99,0.12,2.31,side*0.385);
        for(let k=1;k<9;k++) box(0x393c3d,0,top+0.943-k*0.094,-0.19+side*k*0.232,4.99,0.036,0.045);
      }
      box(0x925744,1.66,top+0.77,-0.59,0.45,1.08,0.58);
      box(stone,1.66,top+1.33,-0.59,0.55,0.09,0.7);
    }
  });
  g.add(shell);
  for(let i=0;i<levels;i++) for(const x of [-1.47,0,1.47]) {
    if(i || x>=0) glass(x,0.93+i*1.49,1.91,0.84,0.89);
    glass(x,0.93+i*1.49,-2.29,0.84,0.89);
  }
}
