import { miniature } from "./miniatures.js";
import { specialty } from "./shops.js";
import { shopSign } from "./shopSigns.js";

const ivory = 0xf2e7ce, iron = 0x374046, oak = 0xa76f46;

// One shared shell and one removable close-up layer per specialty.
// The street is +Z. Keep the door at x=1.4 and checkout at x=0.
export function storefront(group, o, windowPane) {
  const name = specialty(o);
  const hotel = name === "Hotel", cafe = name === "Café";
  const restaurant = name === "Restaurant";
  const brick = restaurant || cafe || name === "Bookshop" || name === "Bakery";
  const roof = hotel ? 7.05 : name === "Repair service" ? 3.35 :
    name === "Bookshop" ? 3.25 : brick ? 3.04 : 2.68;
  const {color, strokes} = shopSign(name);
  const key = "retail/" + name;
  group.add(miniature(key, p => {
    const box = (...a) => p("block", ...a);
    box(brick ? 0x9c6451 : hotel ? 0xcbbba2 : 0xd3d0c0,0,roof/2,-0.39,4.6,roof,2.75);
    box(iron,0,0.16,-0.38,4.67,0.32,2.82);
    box(iron,0,roof,-0.39,4.78,0.12,2.94);
    for (const s of [-1,1]) {
      box(ivory,0,roof+0.1,-0.39+s*1.4,4.78,0.16,0.12);
      box(ivory,s*2.32,roof+0.1,-0.39,0.12,0.16,2.7);
      box(iron,s*2.31,1.13,-0.38,0.06,1.06,1.96);
      box(ivory,s*2.18,1.2,1.02,0.19,2.4,0.19);
    }
    box(iron,-0.68,1.08,1.01,2.85,1.68,0.09);
    for (const x of [-1.22,-0.22]) box(iron,x,1.1,1.12,0.055,1.58,0.05);
    box(color,1.4,1.03,1.04,1.05,2.06,0.15);
    box(iron,0,2.22,1.09,4.76,0.28,0.26);
    const striped = !restaurant && !hotel && !["Repair service","Pharmacy","Bookshop"].includes(name);
    const n = striped ? 11 : 1;
    for (let i=0;i<n;i++)
      box(i%2 ? ivory : color,4.62*((i+0.5)/n-0.5),2.02,1.43,4.62/n,0.09,0.88,striped ? 0.28 : 0);
    box(color,0,striped ? 1.83 : 1.96,1.84,4.62,0.15,0.08);
    box(ivory,-0.7,2.68,1.23,1.1,1.1,0.14);
    box(color,-0.7,2.68,1.31,1,1,0.05);
    for (const [x,y,w] of strokes)
      box(ivory,-0.7+(x+w/2-3.5)*0.112,2.68+(3-y)*0.112,1.35,w*0.112,0.113,0.035);
    if (hotel) for (let i=0;i<3;i++) {
      box(ivory,0,2.54+i*1.48,-0.39,4.72,0.12,2.9);
      for (let j=-2;j<=2;j++) box(iron,j*0.86,3.29+i*1.48,1,0.68,1.07,0.08);
    }
    box(color,0,0.34,1.54,0.92,0.68,0.45);
    box(ivory,0,0.7,1.54,1,0.08,0.52);
  }));
  windowPane(-0.68,1.08,1.07,2.69,1.51,0.04);
  windowPane(1.4,1.1,1.13,0.82,1.45,0.04);
  for (const s of [-1,1]) windowPane(s*2.35,1.13,-0.38,0.04,0.94,1.83);
  if (hotel) for (let i=0;i<3;i++) {
    for (let j=-2;j<=2;j++) windowPane(j*0.86,3.29+i*1.48,1.06,0.56,0.95,0.05);
    for (const s of [-1,1]) windowPane(s*2.31,3.29+i*1.48,-0.39,0.05,0.94,1.78);
  }
  const details = miniature(key+"/details", p => {
    const box = (...a) => p("block", ...a);
    box(ivory,1.7,0.98,1.19,0.045,0.39,0.06);
    box(iron,0.25,0.87,1.59,0.29,0.25,0.09,-0.2);
    box(0x8fc6c4,0.25,0.87,1.65,0.23,0.16,0.02,-0.2);
    box(iron,-1.5,0.91,-1.78,0.87,1.82,0.06);
    if (restaurant || cafe || name === "Bakery") {
      box(0x995c45,-1.45,roof+0.51,-0.89,0.64,0.97,0.59);
      box(ivory,-1.45,roof+1.02,-0.89,0.73,0.12,0.69);
      for (const x of [-1.6,-1.3]) p("tube",iron,x,roof+1.18,-0.89,0.22,0.25,0.22);
    } else if (name === "Florist" || name === "Bookshop") {
      for (let i=0;i<4;i++) {
        const x = -1.56+i*0.56;
        box(0xb8b4aa,x,roof+0.16,-0.37,0.56,0.2,1.37);
        box(0x63919a,x,roof+0.27,-0.37,0.49,0.04,1.29);
      }
    } else if (hotel) {
      box(0xb9ada0,-1,roof+0.48,-0.74,1.52,0.88,1.23);
      box(ivory,-1,roof+0.95,-0.74,1.64,0.1,1.35);
      box(iron,-1.3,roof+0.48,-0.1,0.48,0.8,0.05);
    }
    const units = hotel || name === "Grocer" ? [1.31,0.49] :
      name === "Vegetable shop" || name === "Repair service" ? [-1.49] : [1.42];
    for (const x of units) {
      box(0xa49e90,x,roof+0.25,-0.92,0.72,0.39,0.78);
      p("tube",iron,x,roof+0.46,-0.92,0.52,0.04,0.52);
      for (const z of [-1.04,-0.92,-0.8]) box(0xadaea7,x,roof+0.49,z,0.44,0.018,0.025);
    }
    for (const s of [-1,1]) {
      box(iron,s*2.32,1.31,-1.54,0.074,2.62,0.085);
      box(iron,s*2.38,1.13,-0.38,0.034,0.94,0.06);
      box(0x877362,s*2.38,1.73,1.26,0.072,0.08,0.73,-0.58);
    }
    if (restaurant) {
      // A pair of outdoor tables, plates, benches and a menu board.
      for (const x of [-1.82,-0.96]) {
        box(oak,x,0.31,1.45,0.15,0.62,0.15);
        box(ivory,x,0.64,1.45,0.62,0.08,0.51);
        for (const s of [-1,1]) {
          p("tube",0xabc2c3,x,0.7,1.45+s*0.13,0.21,0.035,0.21);
          box(oak,x,0.21,1.45+s*0.36,0.51,0.42,0.19);
        }
      }
      box(oak,0.74,0.48,1.5,0.4,0.96,0.1,-0.14);
      box(iron,0.74,0.56,1.56,0.35,0.68,0.05,-0.14);
      for (let i=0;i<4;i++) box(ivory,0.74,0.75-i*0.1,1.57+i*0.014,0.22,0.022,0.019);
    } else if (cafe) {
      p("tube",oak,-1.35,0.68,1.49,0.73,0.08,0.73);
      p("tube",iron,-1.35,0.34,1.49,0.1,0.68,0.1);
      for (const s of [-1,1]) {
        box(oak,-1.35+s*0.58,0.36,1.49,0.37,0.09,0.4);
        box(iron,-1.35+s*0.58,0.17,1.49,0.13,0.34,0.13);
        p("tube",ivory,-1.35+s*0.14,0.8,1.49,0.12,0.16,0.12);
      }
    } else if (name === "Bookshop") {
      box(oak,-1.36,0.52,1.27,1.42,1.04,0.27);
      for (const y of [0.32,0.76]) for (let i=0;i<10;i++)
        box([0xc38344,iron,0x813637,ivory][i%4],-1.96+i*0.13,y,1.43,0.11,0.28+i%3*0.04,0.14);
    } else if (name === "Repair service") {
      for (let i=0;i<4;i++) p("tube",0x303033,-1.75,0.12+i*0.22,1.5,0.7,0.2,0.7);
      box(color,-0.99,0.35,1.49,0.65,0.7,0.46);
      for (let i=0;i<3;i++) box(ivory,-0.99,0.24+i*0.15,1.73,0.5,0.03,0.03);
    } else {
      const goods = {
        Grocer: [0xc49244,0xaa4933,0x95ac54],
        "Vegetable shop": [0x63984b,0x9fb854,0xb05232],
        "Fruit shop": [0xe28e37,0xb43f34,0xe6be51],
        Bakery: [0xdca458,0xbd703a,0xefc580],
      }[name];
      for (let i=0;i<3;i++) {
        const x = -1.94+i*0.55;
        if (goods) {
          box(oak,x,0.28,1.48,0.52,0.56,0.55);
          for (const s of [-1,1]) p("stone",goods[i],x+s*0.12,0.59,1.48,0.29,0.3,0.47);
        } else {
          p("taper",iron,x,0.26,1.46,0.35,0.52,0.35,Math.PI);
          p("stone",0x517449,x,0.64,1.46,0.54,0.61,0.54);
          if (name === "Florist") for (const s of [-1,1])
            p("stone",[0xeaa3ac,ivory,0xf3c147][i],x+s*0.13,0.84,1.55,0.26,0.23,0.28);
        }
      }
    }
  });
  details.userData.small = true;
  group.add(details);
}
