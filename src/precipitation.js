import * as T from "three";

// One instanced pass per weather front. Coordinates wrap in screen space,
// with depth-dependent motion and soft edges instead of clipping at the map.
export function precipitation(scene) {
  const quad = new T.PlaneGeometry(1, 1);
  const geometry = new T.InstancedBufferGeometry();
  geometry.index = quad.index;
  geometry.setAttribute("position", quad.attributes.position);
  const seeds = Float32Array.from({ length: 2400 * 4 }, () => Math.random());
  geometry.setAttribute("seed", new T.InstancedBufferAttribute(seeds, 4));
  const layers = [false, true].map((snow) => {
    const material = new T.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      uniforms: {
        t: { value: 0 },
        size: { value: new T.Vector2() },
        alpha: { value: 0 },
        wind: { value: 0 },
        snow: { value: snow },
      },
      vertexShader: `
   attribute vec4 seed;
   uniform vec2 size;
   uniform float t,wind;
   uniform bool snow;
   varying vec2 v;
   varying float opacity;
   void main(){
     float z=seed.z*seed.z,phase=6.283185*seed.w;
     float gust=sin(.72*t+phase*.3);
     float speed=snow?mix(29.,114.,z):mix(400.,1020.,z);
     float lean=wind+.055*gust;
     vec2 p=seed.xy*(size+40.);
     p.y-=speed*t;
     p.x+=wind*speed*t-.076*speed*cos(.72*t+phase*.3);
     if(snow)p.x+=sin(t*(.8+seed.z)+phase)*mix(9.,31.,z)+17.*sin(.4*t+phase);
     p=mod(p,size+40.)-20.;
     float diameter=mix(1.7,6.4,z);
     vec2 q=position.xy*(snow?vec2(diameter):vec2(mix(1.1,2.5,z),mix(6.,23.,z)));
     if(!snow)q.x-=lean*q.y;
     v=position.xy*2.;
     opacity=(.65+.35*seed.w)*(snow?mix(.35,.92,z):mix(.17,.47,z));
     gl_Position=vec4((p+q)/size*2.-1.,0.,1.);
   }`,
      fragmentShader: `
   uniform float alpha;
   uniform bool snow;
   varying vec2 v;
   varying float opacity;
   void main(){
    float mask=snow?1.-smoothstep(.15,1.,length(v)):(1.-smoothstep(.08,1.,abs(v.x)))*(1.-smoothstep(-.95,1.,v.y))*smoothstep(-1.,-.7,v.y);
    gl_FragColor=vec4(snow?vec3(.94,.98,1.):vec3(.66,.83,.99),alpha*opacity*mask);
    #include <colorspace_fragment>
   }`,
    });
    const m = new T.Mesh(geometry, material);
    m.frustumCulled = false;
    m.renderOrder = 10000;
    m.visible = false;
    scene.add(m);
    return m;
  });
  return (dt, weather, low) => {
    const area = innerWidth * innerHeight;
    geometry.instanceCount = Math.min(
      low ? 860 : 2400,
      Math.ceil(area / (low ? 900 : 670)),
    );
    for (const m of layers) {
      const u = m.material.uniforms;
      const on = weather === (u.snow.value ? "Snow" : "Rain");
      u.alpha.value = T.MathUtils.damp(u.alpha.value, on ? 1 : 0, 1.15, dt);
      m.visible = u.alpha.value > 0.005;
      if (!m.visible) continue;
      u.t.value += dt;
      u.wind.value = u.snow.value ? 0.22 : 0.135;
      u.size.value.set(innerWidth, innerHeight);
    }
  };
}
