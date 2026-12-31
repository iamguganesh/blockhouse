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

// A single shared shader for glazed storeys. Pane divisions are filtered
// at distance and use the same daylight cycle as the street windows.
export const curtainGlass=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.16});
curtainGlass.onBeforeCompile=shader=>{
  shader.uniforms.cityDusk=dusk;
  shader.vertexShader="varying vec3 facadePoint; varying vec3 facadeNormal; varying float buildingSeed;\n"+
    shader.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      facadePoint=position;
      facadeNormal=normal;
      buildingSeed=dot(modelMatrix[3].xz,vec2(3.71,5.12));`);
  shader.fragmentShader="varying vec3 facadePoint; varying vec3 facadeNormal; varying float buildingSeed; uniform float cityDusk;\n"+
    shader.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
    float alongPane=dot(facadePoint.xz,abs(facadeNormal.zx));
    if(min(abs(facadeNormal.x),abs(facadeNormal.z))>.001)
      alongPane=atan(facadePoint.x,facadePoint.z)*length(facadePoint.xz);
    vec2 grid=vec2(alongPane*2.15+.5,facadePoint.y*.785);
    vec2 cell=fract(grid);
    vec2 fw=max(fwidth(grid),vec2(.001));
    vec2 joint=smoothstep(vec2(.015),vec2(.015)+fw,min(cell,1.-cell));
    float pane=mix(joint.x*joint.y,.9,smoothstep(.13,.54,fw.x));
    float suite=fract(sin(dot(floor(grid),vec2(23.7,47.13))+buildingSeed)*378.12);
    float blinds=step(.74,suite)*smoothstep(.4,.46,cell.y);
    float reflection=smoothstep(1.,19.,facadePoint.y+alongPane*.7);
    float edge=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
    float skyline=fract(sin(floor(alongPane*.78+buildingSeed)*51.23)*352.7);
    float sky=smoothstep(.0,.75,facadePoint.y-2.-skyline*5.-alongPane*.42);
    float haze=1.-smoothstep(0.,4.,abs(facadePoint.y-10.+alongPane*.62));
    float vertical=1.-smoothstep(.82,.87,abs(facadeNormal.y));
    pane*=vertical;
    totalEmissiveRadiance+=pane*(1.-cityDusk)*sky*
      (vec3(.035,.093,.145)+vec3(.105,.119,.12)*haze+vec3(.17,.20,.23)*edge);
    diffuseColor.rgb*=mix(.32,.83+suite*.26,pane);
    diffuseColor.rgb+=pane*(vec3(.11,.15,.18)*(reflection+edge)+vec3(.14,.12,.09)*blinds);
    totalEmissiveRadiance+=pane*smoothstep(.58,.66,suite)*cityDusk*
      mix(vec3(.59,.34,.14),vec3(.36,.44,.47),step(.87,suite))*(.63+.37*smoothstep(.62,.76,cell.y));`);
};
