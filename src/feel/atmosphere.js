import * as T from "three";

// Shared uniforms, including for InstancedMesh. No per-object update loop.
const time = { value: 0 },
  dusk = { value: 0 };
export function skyMotion(seconds, light, hour = 20) {
  time.value = seconds;
  // Let different windows go dark as households settle in. The curve
  // crosses midnight continuously and rises again before sunrise.
  const late = hour < 12 ? hour + 24 : hour;
  const asleep =
    T.MathUtils.smoothstep(late, 21, 26) *
    (1 - T.MathUtils.smoothstep(late, 28, 31));
  dusk.value = T.MathUtils.clamp(1 - light, 0, 1) * (1 - 0.64 * asleep);
}
const origin = `
 vec4 cityOrigin=vec4(0.,0.,0.,1.);
 #ifdef USE_INSTANCING
 cityOrigin=instanceMatrix*cityOrigin;
 #endif
 cityOrigin=modelMatrix*cityOrigin;
`;
export const motionGLSL = {
  wind:
    origin +
    `
 float gust=sin(uCityTime*1.84+dot(cityOrigin.xz,vec2(.35,.22)))+
 .36*sin(uCityTime*3.1+cityOrigin.z*.8);
 float bend=gust*smoothstep(.4,3.6,position.y);
 transformed.x+=.063*bend;
 transformed.z+=.024*bend;
 `,
  fan: `
 float phase=uCityTime*5.4;
 transformed.xz=mat2(cos(phase),-sin(phase),sin(phase),cos(phase))*transformed.xz;
 `,
  flag: `
 float freeEdge=clamp(position.x+.5,0.,1.);
 transformed.z+=freeEdge*(.102*sin(uCityTime*4.-freeEdge*6.)+.034*sin(uCityTime*7.+position.y*5.));
 transformed.y+=freeEdge*.055*cos(uCityTime*3.2-freeEdge*4.);
 `,
  windows:
    origin +
    `
 vec3 seed=fract(cityOrigin.xyz*vec3(.1031,.103,.0973));
 seed+=dot(seed,seed.yzx+33.33);
 float threshold=fract((seed.x+seed.y)*seed.z);
 vCityLight=smoothstep(.08+.76*threshold,.21+.76*threshold,uCityDusk);
 `,
};
const installed = new WeakMap();
// Use a dedicated material per role. Preserve previously installed shader hooks.
export function animateMaterial(material, role) {
  if (installed.has(material)) return installed.get(material);
  if (!Object.hasOwn(motionGLSL, role))
    throw new Error("Unknown motion " + role);
  const before = material.onBeforeCompile,
    key = material.customProgramCacheKey;
  const cache = key.call(material);
  material.customProgramCacheKey = () => cache + "-city-" + role;
  material.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer);
    shader.uniforms.uCityTime = time;
    shader.uniforms.uCityDusk = dusk;
    const windows = role === "windows";
    const varying = windows ? "varying float vCityLight;\n" : "";
    shader.vertexShader =
      "uniform float uCityTime,uCityDusk;\n" +
      varying +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n" + motionGLSL[role],
      );
    if (windows)
      shader.fragmentShader =
        varying +
        shader.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          "#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vCityLight;",
        );
  };
  material.needsUpdate = true;
  const undo = () => {
    material.onBeforeCompile = before;
    material.customProgramCacheKey = key;
    material.needsUpdate = true;
    installed.delete(material);
  };
  installed.set(material, undo);
  return undo;
}

// Separate, shared moving parts can be batched by the host.
const rotor = new T.BoxGeometry(0.43, 0.035, 0.085);
const blade = new T.MeshLambertMaterial({ color: 0xc9d6df });
const cloth = new T.PlaneGeometry(1, 0.49, 12, 3);
const fabric = new T.MeshLambertMaterial({
  color: 0xff6439,
  side: T.DoubleSide,
});
animateMaterial(blade, "fan");
animateMaterial(fabric, "flag");
export function roofMotion(group, top, flag) {
  for (const x of [-1.2, -0.34, 0.54]) {
    const fan = new T.Mesh(rotor, blade);
    fan.position.set(x, top + 0.505, 1);
    group.add(fan);
  }
  if (flag) {
    const banner = new T.Mesh(cloth, fabric);
    banner.position.set(-0.1, top + 2.62, -0.6);
    group.add(banner);
  }
}
