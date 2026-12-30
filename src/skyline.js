import { roofMotion } from "./feel/atmosphere.js";
import { miniature } from "./miniatures.js";

// Six material families. Avoid the repeating modulo pattern on a 6 m grid.
// Glass, structural frame, spandrel, mullion width, setback.
const offices = [
  [0x4b6267, 0xd1cdbe, 0x344449, 0.08, 0.45],
  [0x39474c, 0x995f49, 0x633f35, 0.24, 0],
  [0x536961, 0x35403e, 0x263832, 0.1, 0.86],
  [0x525861, 0xb69a74, 0x54473e, 0.16, 0.52],
  [0x445764, 0x67727a, 0x293945, 0.07, 0],
  [0x636459, 0xe3dcca, 0x857d6a, 0.27, 0.9],
];
export function officeStyle(x, z) {
  return Math.floor(Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453)) % offices.length;
}

// Bake the facade, crown, terrace and plaza once per style and height.
export function skyline(o, group, window) {
  const office = o.type === "company",
    level = o.level || 1;
  const variant = office ? officeStyle(o.x, o.z) : Math.abs(Math.round(o.x * 7 + o.z * 11)) % 3;
  const floors = office
    ? [6, 3, 7, 4, 9, 3][variant] + level * 2 + (variant===4?level:0)
    : Math.min(14, o.floors + level - 1);
  const [glazing, frame, band, mullion, setback] = offices[variant];
  const stone = office ? frame : [0xe3dfce, 0xe2d2c5, 0xe3e9ea][variant],
    ink = office ? band : 0x263d50;
  const glass = office ? glazing : [0x326882, 0x235c65, 0x415c7d][variant];
  const trim = office ? frame : [0xa5644c, 0x516678, 0xca924c][variant];
  const step = office ? 1.27 : 1.63,
    top = step * floors + 0.28;
  // Different floor plates give each family a distinct skyline from above.
  const size = (i) => {
    if (i<2) return 5.6;
    if (!office) return 4.6-(i>=floors-2 && floors>5 ? 0.68 : 0);
    const base=[4.65,5.25,4.7,4.95,3.95,5.05][variant];
    return base-(i>=floors-2 ? setback : 0);
  };
  const tower = miniature(
    "city/" + office + "/" + floors + "/" + variant,
    (p) => {
      const box = (...args) => p("block", ...args);
      box(0x8a9292, 0, -0.65, 0, 6, 1.55, 6);
      box(0xe0dbcf, 0, 0.19, 0, 6, 0.16, 6);
      for (let i = 0; i < floors; i++) {
        const w = size(i),
          y = 0.28 + i * step;
        box(i === 0 ? ink : glass, 0, y + step / 2, 0, w, step, w);
        box(office ? trim : stone, 0, y + 0.06, 0, w + 0.16, 0.13, w + 0.16);
        if (i>0) {
          // Recessed glazed bays, occasional closed blinds and terrace rails.
          for (const side of [-1,1]) {
            const z=side*(w/2+0.013);
            const bay=(((i*3+variant+(side>0?1:0))%4)-1.5)*w/5;
            box(i%3===0 ? 0xb2aa92 : 0x889697,bay,y+step*0.7,z,w/5-mullion,step*0.19,0.025);
            if (office && variant===1) {
              box(frame,0,y+0.24,z,w,0.31,0.15);
              box(0xd3b599,0,y+0.41,z,w,0.055,0.19);
            }
            if (office && variant===3)
              for (const k of [0.68,0.82])
                box(frame,0,y+k*step,z,w+0.1,0.045,0.34);
            if (i>=2 && size(i-1)-w>0.43) {
              const edge=size(i-1)/2-0.12;
              box(0x555c53,0,y+0.12,side*edge,edge*1.8,0.23,0.24);
              box(0x52683e,0,y+0.29,side*edge,edge*1.78,0.16,0.22);
              box(ink,side*edge,y+0.24,0,0.055,0.38,edge*2);
            }
          }
        }
        for (const s of [-1, 1]) {
          for (let j = -2; j <= 2; j++) {
            const x = (j * w) / 5,
              z = s * (w / 2 + 0.04);
            const thick = office ? mullion : 0.23;
            if (office && i>=2 && variant===4 && j%2===0)
              box(0xb9c5c2,x,y+step/2,z,0.075,step,0.45);
            box(office ? trim : stone, x, y + step * 0.5, z, thick, step, 0.1);
            box(j === 0 ? trim : stone, z, y + step * 0.5, x, 0.1, step, thick);
          }
          if (!office && i>0) {
            const x = ((i + variant) % 2 ? 1 : -1) * w * 0.2;
            box(stone, x, y + 0.08, s * (w / 2 + 0.2), w * 0.49, 0.14, 0.44);
            const rail=s*(w/2+0.38);
            box(0x73878a,x,y+0.31,rail,w*0.49,0.36,0.055);
            box(trim,x,y+0.51,rail,w*0.5,0.05,0.08);
            for (const u of [-0.23,0,0.23])
              box(stone,x+w*u,y+0.31,rail,0.055,0.38,0.085);
            if (i%2) box(0x597744,x+0.14*w,y+0.55,rail,0.47,0.19,0.15);
          } else {
            box(ink, 0, y + step * 0.83, s * (w / 2 + 0.02), w, 0.17, 0.05);
            box(ink, s * (w / 2 + 0.02), y + step * 0.83, 0, 0.05, 0.17, w);
          }
        }
      }
      if (office && [0,2,4].includes(variant)) {
        // Articulated vertical piers and a recessed mechanical crown.
        const width=size(2), rise=(floors-4)*step;
        for (const side of [-1,1]) {
          for (const k of [-0.46,-0.23,0,0.23,0.46]) {
            box(frame,width*k,0.28+2*step+rise/2,side*(width/2+0.065),
              0.063,rise,0.095);
            box(frame,side*(width/2+0.065),0.28+2*step+rise/2,width*k,
              0.095,rise,0.063);
          }
        }
        if (variant===4) {
          box(ink,0,top+0.68,0,3.08,1.19,3.08);
          for (let i=0;i<6;i++) box(frame,0,top+0.34+i*0.16,0,3.14,0.045,3.14);
          box(glass,0,top+1.73,0,2.36,0.96,2.36);
          box(frame,0,top+2.24,0,2.49,0.1,2.49);
        }
      }
      if (office && (variant===2 || variant===5)) {
        // An offset stair core stands above the roof on the garden offices.
        const side=variant===2 ? -1 : 1;
        box(frame,side*2.24,top/2+0.48,-1.46,0.93,top+0.37,1.54);
        box(ink,side*2.24,top+0.68,-1.46,1.01,0.11,1.62);
        for(let i=2;i<floors;i++)
          box(0x27393b,side*2.715,i*step+0.91,-1.46,0.055,0.58,1.18);
      }
      if (office && variant===0) {
        for (const x of [-2.08,2.08])
          box(frame,x,top/2+0.45,2.13,0.18,top-0.08,0.62);
      }
      {
        // Retail bays on both sides of the lobby. Keep canopies and
        // flower beds inside the podium footprint, even on narrow plots.
        for(const side of [-1,1]) {
          const x=side*1.76;
          box(0x314349,x,0.88,2.853,1.85,1.09,0.07);
          for(let j=-1;j<=1;j++) {
            const u=x+j*0.58;
            box([0x587079,0x6c7b79,0x435a61][(variant+j+1)%3],u,0.88,2.9,0.542,0.94,0.035);
            box(0xdbc592,u,1.25,2.93,0.48,0.036,0.024);
          }
          box(trim,x,1.39,2.91,1.87,0.075,0.16);
          box(ink,x,0.39,2.915,1.63,0.2,0.15);
          for(let k=-3;k<=3;k++)
            p("stone",k%2?0x64784c:0x465f41,x+0.221*k,0.57,2.89,0.26,0.23,0.21);
          if(office && variant%2) {
            for(let j=0;j<9;j++) box(frame,side*2.895,1.53,-1.6+0.4*j,0.14,2.4,0.075);
          }
        }
        // Recessed glazed lobby, framed doors and projecting entrance canopy.
        box(0x273438, 0, 0.87, 2.88, 1.34, 1.18, 0.08);
        for (const x of [-0.61, 0, 0.61])
          box(frame, x, 0.87, 2.94, 0.045, 1.17, 0.055);
        box(ink, 0, 1.53, 2.78, 2.14, 0.1, 0.44);
        box(0xe4d3ac, 0, 1.47, 2.96, 1.81, 0.028, 0.04);
      }
      const width = size(floors - 1);
      for (const side of [-1,1]) {
        box(trim,0,top+0.16,side*width/2,width+0.1,0.18,0.09);
        box(trim,side*width/2,top+0.16,0,0.09,0.18,width);
      }
      box(stone, 0, top, 0, width + 0.2, 0.16, width + 0.2);
      box(ink, 0, top + 0.085, 0, width - 0.16, 0.04, width - 0.16);
      box(trim, -0.55, top + 0.49, -0.51, 1.9, 0.85, 1.65);
      box(stone, -0.55, top + 0.96, -0.51, 2, 0.1, 1.72);
      for (const x of [-1.2, -0.34, 0.54]) {
        box(0xbbc6c4, x, top + 0.27, 1, 0.69, 0.32, 0.8);
        p("tube", ink, x, top + 0.45, 1, 0.51, 0.07, 0.51);
      }
      if (office && variant % 2 === 0) {
        p("tube", ink, -0.6, top + 1.93, -0.6, 0.08, 2.1, 0.08);
        p("tube", 0xf06552, -0.6, top + 3, -0.6, 0.11, 0.22, 0.11);
      }
      if (variant%3===0) {
        for (const z of [-1,0,1]) {
          box(0x2b4656,1.27,top+0.3,z,0.79,0.08,0.92,0.19);
          for (const u of [-0.24,0,0.24])
            box(0x849ca4,1.27+u,top+0.346,z,0.018,0.014,0.92,0.19);
        }
      } else if (variant%3===1) {
        // Glazed roof lantern with raised metal ribs.
        box(0x879795,1.3,top+0.25,0,0.95,0.26,3.1);
        box(0x507980,1.3,top+0.43,0,0.84,0.14,2.96);
        for (let i=-3;i<=3;i++) box(trim,1.3,top+0.51,i*0.48,0.91,0.044,0.05);
      } else {
        box(0x94785b,1.29,top+0.14,0,1,0.06,3.22);
        for (const z of [-1.3,1.3]) {
          box(0xc6bcab,1.29,top+0.26,z,0.9,0.19,0.38);
          for (const x of [1.04,1.32,1.58])
            p("stone",0x64824c,x,top+0.46,z,0.36,0.35,0.38);
        }
        for (const z of [-0.8,0.8])
          for (const x of [0.93,1.63]) box(ink,x,top+0.61,z,0.055,0.9,0.055);
        for (let i=-4;i<=4;i++) box(0xb38b5e,1.28,top+1.08,i*0.22,0.94,0.07,0.105);
      }
    },
  );
  group.add(tower);
  roofMotion(group, top, office && variant % 2 === 0);
  for (let i = 0; i < floors; i++)
    for (const side of [-1, 1]) {
      const w = size(i),
        x = ((((i + variant) % 4) - 1.5) * w) / 5;
      window(
        x,
        0.28 + step * (i + 0.54),
        side * (w / 2 + 0.015),
        w * 0.13,
        step * 0.54,
        0.035,
      );
      if ((i + variant) % 2 === 0)
        window(
          side * (w / 2 + 0.015),
          0.28 + step * (i + 0.54),
          -x,
          0.035,
          step * 0.54,
          w * 0.13,
        );
    }
}
