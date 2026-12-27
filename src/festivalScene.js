import { Group, MeshBasicMaterial } from "three";
import { miniature } from "./miniatures.js";
import { height } from "./config.js";

function garland(wide) {
  const span = wide ? 5.6 : 3.4;
  return miniature("garland" + span, (part) => {
    for (const side of [-1, 1]) {
      part("tube", 0x624c48, 0, 1.59, (side * span) / 2, 0.09, 3.6, 0.09);
      part("oval", 0xffbf5a, 0, 3.42, (side * span) / 2, 0.28, 0.32, 0.28);
    }
    for (let i = -6; i <= 6; i++) {
      const z = (i * span) / 13,
        y = 2.94 + 0.38 * (i / 6) ** 2;
      part(
        "block",
        0x443841,
        0,
        y,
        z,
        0.035,
        0.04,
        span / 13 + 0.012,
        -Math.atan((i * 0.275) / span),
      );
      part(
        "taper",
        [0xff573d, 0xffcc46, 0x34d8be, 0xff7295][(i + 6) % 4],
        0,
        y - 0.145,
        z,
        0.21,
        0.25,
        0.21,
      );
      part("oval", 0xffef99, 0, y - 0.28, z, 0.13, 0.13, 0.13);
    }
  });
}
export function festivalScene(scene) {
  const layer = new Group();
  const lanterns = new MeshBasicMaterial({
    vertexColors: true,
    toneMapped: false,
  });
  scene.add(layer);
  return (s) => {
    layer.clear();
    if (s.festival?.status !== "live") return;
    for (const road of s.objects.filter((o) =>
      s.festival.sites.includes(o.id),
    )) {
      for (const k of [-1, 1]) {
        const arch = garland(!!road.wide);
        arch.material = lanterns;
        const d = k * Math.min(8, road.len * 0.37);
        const x = road.x + Math.cos(road.a) * d,
          z = road.z - Math.sin(road.a) * d;
        arch.position.set(x, height(x, z) + 0.15, z);
        arch.rotation.y = road.a;
        layer.add(arch);
      }
    }
  };
}
