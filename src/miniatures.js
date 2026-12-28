import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
// Bake small coloured components into one draw per moving joint or fixed assembly.
const triangle = new T.Shape();
triangle.moveTo(-0.5, 0);
triangle.lineTo(0.5, 0);
triangle.lineTo(0, 1);
triangle.closePath();
const wedge = new T.Shape();
wedge.moveTo(0, 0);
wedge.lineTo(1, 0);
wedge.lineTo(0, 1);
wedge.closePath();
const shapes = {
  wedge: new T.ExtrudeGeometry(wedge, {
    depth: 1,
    bevelEnabled: false,
  }).translate(0, 0, -0.5),
  gable: new T.ExtrudeGeometry(triangle, {
    depth: 1,
    bevelEnabled: false,
  }).translate(0, 0, -0.5),
  block: new T.BoxGeometry(),
  soft: new RoundedBoxGeometry(1, 1, 1, 1, 0.19),
  oval: new T.SphereGeometry(0.5, 10, 8),
  stone: new T.IcosahedronGeometry(0.5, 0),
  tube: new T.CylinderGeometry(0.5, 0.5, 1, 10),
  taper: new T.CylinderGeometry(0.36, 0.5, 1, 10),
  ring: new T.TorusGeometry(0.43, 0.066, 5, 16),
};
const paint = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.74,
});
const library = new Map();
export function miniature(key, make) {
  let geometry = library.get(key);
  if (!geometry) {
    const xyz = [],
      normals = [],
      rgb = [],
      indices = [];
    const v = new T.Vector3(),
      color = new T.Color(),
      matrix = new T.Matrix4(),
      normal = new T.Matrix3();
    function part(shape, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
      const g = shapes[shape],
        base = xyz.length / 3;
      matrix
        .makeRotationFromEuler(new T.Euler(rx, ry, rz))
        .scale(v.set(w, h, d))
        .setPosition(x, y, z);
      normal.getNormalMatrix(matrix);
      color.setHex(c);
      const { position, normal: n } = g.attributes;
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i).applyMatrix4(matrix);
        xyz.push(v.x, v.y, v.z);
        v.fromBufferAttribute(n, i).applyNormalMatrix(normal);
        normals.push(v.x, v.y, v.z);
        const shade = 0.92 + 0.15 * position.getY(i);
        rgb.push(color.r * shade, color.g * shade, color.b * shade);
      }
      if (g.index) for (const i of g.index.array) indices.push(base + i);
      else for (let i = 0; i < position.count; i++) indices.push(base + i);
    }
    make(part);
    geometry = new T.BufferGeometry();
    for (const [k, a] of [
      ["position", xyz],
      ["normal", normals],
      ["color", rgb],
    ])
      geometry.setAttribute(k, new T.Float32BufferAttribute(a, 3));
    geometry.setIndex(indices);
    geometry.computeBoundingSphere();
    library.set(key, geometry);
  }
  const m = new T.Mesh(geometry, paint);
  m.castShadow = m.receiveShadow = true;
  return m;
}
const ink = 0x24202a,
  cream = 0xfff2dc;
export const ageBand = (age) =>
  age < 14 ? 0 : age < 18 ? 1 : age >= 60 ? 3 : 2;
export function resident(id, age = 30) {
  const g = new T.Group(),
    old = age >= 60,
    kid = age < 14;
  g.scale.setScalar(kid ? 0.73 : age < 18 ? 0.89 : 0.97 + (id % 6) * 0.015);
  // Independent cycles keep neighbours recognizable through save/load and ageing.
  const outfit = (id + Math.floor(id / 9) * 2) % 7;
  const style = (id + Math.floor(id / 12) * 5) % 12;
  const build = kid ? 1 : [0.94, 1.04, 1, 1.11, 0.97][Math.floor(id / 2) % 5];
  g.scale.x *= build;
  g.scale.z *= build;
  const skin = [0xb46c46, 0x834633, 0xefaf80, 0xd9895e, 0xf1c099][(id * 3) % 5];
  const shirt = [
    0xe45744, 0x2285af, 0xffb729, 0xa277c3, 0x198978, 0xf58095, 0x315990,
    0x8ab344, 0xf78b38,
  ][id % 9];
  const hair = old
    ? 0xc6bbad
    : [0x342329, 0x201d24, 0x6d3c29, 0xb46935, 0x452f28][
        Math.floor(id / 3) % 5
      ];
  const pants = [0x263c51, 0x485175, 0x375e66, 0x744638][id % 4];
  const joint = (parent, m, x, y, z) => {
    parent.add(m);
    m.position.set(x, y, z);
    return m;
  };
  const knees = [],
    elbows = [];
  for (const side of [-1, 1]) {
    const thigh = joint(
      g,
      miniature("leg" + pants, (p) =>
        p("soft", pants, 0, -0.104, 0, 0.148, 0.268, 0.157),
      ),
      side * 0.087,
      0.461,
      0,
    );
    const knee = joint(
      thigh,
      miniature("shoe" + pants, (p) => {
        p("soft", pants, 0, -0.083, 0, 0.136, 0.214, 0.144);
        p("tube", cream, 0, -0.148, 0, 0.141, 0.043, 0.148);
        p("soft", ink, 0, -0.19, 0.036, 0.154, 0.105, 0.238);
        p("soft", cream, 0, -0.23, 0.037, 0.16, 0.035, 0.243);
      }),
      0,
      -0.213,
      0,
    );
    knees.push(knee);
  }
  const top = joint(
    g,
    miniature(["top", shirt, skin, outfit].join(), (p) => {
      p("tube", skin, 0, 0.207, 0, 0.159, 0.18, 0.157);
      p("soft", shirt, 0, 0, 0, 0.389, 0.442, 0.263);
      p("soft", cream, 0, -0.165, 0, 0.392, 0.035, 0.268);
      p("tube", cream, 0, 0.207, 0, 0.237, 0.047, 0.227);
      if (outfit === 6) {
        // messenger bag
        p("block", ink, 0, 0.018, 0.14, 0.036, 0.42, 0.018, 0, 0, -0.64);
        p("soft", 0x8c492b, -0.12, -0.125, 0.152, 0.186, 0.14, 0.073);
        p("block", 0xd69145, -0.12, -0.099, 0.191, 0.171, 0.061, 0.015);
        p("block", cream, -0.12, -0.126, 0.204, 0.024, 0.032, 0.011);
      } else if (outfit === 5) {
        // bib overalls
        p("soft", 0x345276, 0, -0.108, 0, 0.398, 0.229, 0.279);
        p("block", 0x345276, 0, 0.045, 0.136, 0.218, 0.122, 0.018);
        for (const side of [-1, 1]) {
          p("block", 0x345276, 0.087 * side, 0.143, 0.131, 0.043, 0.153, 0.018);
          p("block", 0xffc051, 0.087 * side, 0.08, 0.144, 0.023, 0.024, 0.012);
        }
        p("block", 0x557897, 0, 0.015, 0.152, 0.117, 0.08, 0.013);
      } else if (outfit === 4) {
        // varsity jacket
        p("block", cream, 0, 0, 0.134, 0.016, 0.354, 0.015);
        for (const side of [-1, 1])
          p(
            "block",
            ink,
            side * 0.105,
            -0.092,
            0.132,
            0.02,
            0.09,
            0.019,
            0,
            0,
            side * 0.65,
          );
        p("block", cream, -0.09, 0.074, 0.133, 0.076, 0.074, 0.018);
        p("block", shirt, -0.09, 0.074, 0.147, 0.039, 0.039, 0.015);
      } else if (outfit === 3) {
        // scarf and coat
        p("tube", 0xf5a42a, 0, 0.18, 0, 0.347, 0.1, 0.315);
        p(
          "soft",
          0xf5a42a,
          0.09,
          0.054,
          0.142,
          0.086,
          0.245,
          0.047,
          0,
          0,
          0.14,
        );
        for (let i = 0; i < 3; i++)
          p(
            "block",
            ink,
            -0.035,
            0.085 - i * 0.096,
            0.135,
            0.023,
            0.024,
            0.018,
          );
      } else if (outfit === 0) {
        p("oval", shirt, 0, 0.15, -0.109, 0.402, 0.224, 0.242);
        for (const s of [-1, 1])
          p("block", cream, s * 0.061, 0.107, 0.132, 0.014, 0.123, 0.012);
        p("soft", 0x303947, 0, -0.066, 0.134, 0.165, 0.074, 0.015);
      } else if (outfit === 1) {
        p("block", cream, 0, 0.008, 0.133, 0.018, 0.36, 0.015);
        p("soft", 0x283851, 0.095, 0.056, 0.131, 0.083, 0.09, 0.018);
      } else
        for (const y of [-0.035, 0.036, 0.107])
          p("block", cream, 0, y, 0.131, 0.365, 0.022, 0.012);
    }),
    0,
    0.648,
    0,
  );

  const head = joint(
    g,
    miniature(
      [
        "head",
        skin,
        hair,
        style,
        old,
        kid,
        [2, 8, 10, 11].includes(style) ? shirt : 0,
      ].join(),
      (p) => {
        p("oval", skin, 0, 0, 0, 0.425, 0.462, 0.415);
        for (const s of [-1, 1]) {
          p("oval", skin, s * 0.204, -0.018, 0, 0.079, 0.107, 0.079);
          p(
            "oval",
            hair,
            s * 0.079,
            0.044,
            0.187,
            0.068,
            0.019,
            0.022,
            0,
            -s * 0.25,
            s * 0.08,
          );
        }
        p("oval", skin, 0, -0.043, 0.205, 0.053, 0.053, 0.042);
        for (const s of [-1, 1])
          p(
            "oval",
            0x833f3c,
            s * 0.019,
            -0.091,
            0.187,
            0.048,
            0.015,
            0.014,
            0,
            -s * 0.12,
            s * 0.22,
          );
        p("oval", hair, 0, 0.093, -0.049, 0.46, 0.333, 0.426);
        p("oval", hair, 0, 0.027, -0.116, 0.413, 0.355, 0.241);
        if (style === 8) {
          p("oval", shirt, 0, 0.16, -0.028, 0.49, 0.337, 0.454);
          p("tube", shirt, 0, 0.143, -0.019, 0.496, 0.086, 0.463);
          p("oval", cream, 0, 0.342, -0.035, 0.112, 0.112, 0.112);
        } else if (style === 9) {
          for (const side of [-1, 1])
            p("oval", hair, side * 0.202, 0.148, -0.09, 0.225, 0.218, 0.213);
          p("oval", hair, 0, 0.129, 0.105, 0.396, 0.17, 0.174);
        } else if (style === 10) {
          p("tube", 0xf2c77e, 0, 0.132, -0.01, 0.641, 0.038, 0.62);
          p("taper", 0xe5ab57, 0, 0.221, -0.01, 0.47, 0.17, 0.45);
          p("tube", shirt, 0, 0.176, -0.01, 0.461, 0.058, 0.454);
        } else if (style === 11) {
          p("ring", ink, 0, 0.049, -0.032, 0.514, 0.509, 0.6);
          for (const side of [-1, 1]) {
            p("oval", ink, side * 0.218, 0.003, 0, 0.116, 0.191, 0.174);
            p("oval", shirt, side * 0.259, 0.003, 0, 0.074, 0.154, 0.132);
          }
          p("oval", hair, 0.038, 0.145, 0.094, 0.339, 0.17, 0.19, 0, 0, -0.33);
        } else if (style === 2) {
          p("oval", shirt, 0, 0.147, -0.016, 0.485, 0.267, 0.479);
          p("oval", shirt, 0, 0.114, 0.181, 0.414, 0.042, 0.275);
          p("oval", cream, 0, 0.21, 0.181, 0.082, 0.074, 0.046);
        } else if (style === 0 || style === 5) {
          for (let i = 0; i < 10; i++)
            p(
              "oval",
              hair,
              0.167 * Math.sin(0.628 * i),
              0.156 + 0.026 * Math.cos(i * 3),
              0.145 * Math.cos(0.628 * i),
              0.193,
              0.196,
              0.18,
            );
          p("oval", hair, 0, 0.225, 0, 0.315, 0.214, 0.34);
        } else {
          p(
            "oval",
            hair,
            -0.058,
            0.148,
            0.122,
            0.307,
            0.143,
            0.151,
            0,
            0.18,
            0.29,
          );
          p("oval", hair, 0.135, 0.127, 0.093, 0.154, 0.193, 0.155, 0, 0, 0.65);
        }
        if (style === 6)
          p("oval", hair, 0, 0.007, -0.239, 0.182, 0.353, 0.157, 0.38);
        if (style === 1 || style === 6)
          p("oval", hair, 0, 0.227, -0.153, 0.251, 0.236, 0.247);
        if (style === 3 || style === 7)
          for (const s of [-1, 1])
            p("oval", hair, s * 0.181, -0.054, -0.078, 0.112, 0.403, 0.23);
        if (!kid && (style === 4 || old))
          for (const s of [-1, 1])
            p(
              "ring",
              0x312d39,
              s * 0.081,
              -0.004,
              0.203,
              0.148,
              0.125,
              0.13,
              0,
              s * 0.27,
            );
        if (!kid && (style === 4 || old))
          p("block", ink, 0, 0.002, 0.215, 0.04, 0.013, 0.012);
        if (!kid && style === 5)
          p("oval", hair, 0, -0.16, 0.068, 0.282, 0.137, 0.183);
      },
    ),
    0,
    1.085,
    0,
  );
  if (kid) head.scale.setScalar(1.09);
  const eyes = joint(
    head,
    miniature("eyes", (p) => {
      for (const s of [-1, 1]) {
        p("oval", ink, s * 0.08, 0, -0.014, 0.039, 0.053, 0.032);
        p("oval", 0xffffff, s * 0.08 - 0.006, 0.01, 0, 0.011, 0.013, 0.011);
      }
    }),
    0,
    -0.006,
    0.209,
  );
  const pack = joint(
    g,
    miniature("pack", (p) => {
      p("soft", 0xb4613a, 0, 0, 0, 0.34, 0.398, 0.177);
      p("soft", 0xf7ab44, 0, -0.077, -0.085, 0.284, 0.155, 0.078);
      for (const s of [-1, 1])
        p("soft", 0x664736, s * 0.141, 0.174, 0.09, 0.046, 0.108, 0.266);
    }),
    0,
    0.656,
    -0.186,
  );
  for (const side of [-1, 1]) {
    const arm = joint(
      g,
      miniature("sleeve" + (outfit === 4 ? cream : shirt), (p) => {
        p(
          "soft",
          outfit === 4 ? cream : shirt,
          0,
          -0.072,
          0,
          0.147,
          0.229,
          0.168,
        );
        p("tube", cream, 0, -0.158, 0, 0.147, 0.042, 0.154);
      }),
      side * 0.227,
      0.803,
      0,
    );
    const elbow = joint(
      arm,
      miniature("hand" + skin, (p) => {
        p("tube", skin, 0, -0.077, 0, 0.107, 0.197, 0.115);
        p("oval", skin, 0, -0.182, 0.012, 0.128, 0.133, 0.133);
      }),
      0,
      -0.175,
      0,
    );
    elbows.push(elbow);
  }
  Object.assign(g.userData, {
    eyes,
    knees,
    elbows,
    pack,
    top,
    head,
    ageBand: ageBand(age),
  });
  return g;
}
