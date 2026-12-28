import * as T from "three";

export const smooth = (t) => t * t * (3 - 2 * t);
export const pop = (t) =>
  1 + 0.06 * Math.sin(Math.PI * T.MathUtils.clamp(t / 0.2, 0, 1)) ** 2;
function release(group) {
  group.removeFromParent();
  const owned = new Set();
  group.traverse((n) => {
    if (n.geometry) owned.add(n.geometry);
    if (n.material) owned.add(n.material);
  });
  for (const item of owned) item.dispose();
}

// A scaffold costs one line draw. The crane shares one cube and three paints.
export function construction(scene, { x, y, z, a, w, d, h }) {
  const site = new T.Group(),
    rig = new T.Group(),
    arm = new T.Group();
  site.position.set(x, y, z);
  site.rotation.y = a;
  scene.add(site);
  site.add(rig);
  rig.add(arm);
  const rails = [],
    W = w / 2 + 0.16,
    D = d / 2 + 0.16,
    tiers = Math.max(2, Math.ceil(h / 1.4));
  for (const i of [-1, 1])
    for (const j of [-1, 1]) rails.push(i * W, 0, j * D, i * W, 1, j * D);
  for (let k = 0; k <= tiers; k++) {
    const v = k / tiers;
    for (const sign of [-1, 1]) {
      rails.push(
        -W,
        v,
        sign * D,
        W,
        v,
        sign * D,
        sign * W,
        v,
        -D,
        sign * W,
        v,
        D,
      );
      if (k < tiers) {
        const b = k % 2 ? 1 : -1;
        rails.push(b * W, v, sign * D, -b * W, (k + 1) / tiers, sign * D);
      }
    }
  }
  const lines = new T.BufferGeometry();
  lines.setAttribute("position", new T.Float32BufferAttribute(rails, 3));
  const frame = new T.LineSegments(
    lines,
    new T.LineBasicMaterial({
      color: 0xffdda1,
      transparent: true,
      depthWrite: false,
    }),
  );
  rig.add(frame);
  const cube = new T.BoxGeometry(),
    paints = [0xffad2e, 0x344958, 0xffefce].map(
      (color) => new T.MeshLambertMaterial({ color }),
    );
  function part(parent, c, x, y, z, w, h, d) {
    const m = new T.Mesh(cube, paints[c]);
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    parent.add(m);
    return m;
  }
  const mast = part(rig, 0, -W - 0.28, 0, 0, 0.24, 1, 0.24);
  arm.position.x = mast.position.x;
  const reach = W + 1;
  part(arm, 0, reach / 2 - 0.55, 0, 0, reach + 1.3, 0.2, 0.24);
  part(arm, 1, -1, 0.14, 0, 0.56, 0.55, 0.48);
  part(arm, 2, 0.19, 0.36, 0, 0.62, 0.55, 0.44);
  for (let i = 0; i < 4; i++)
    part(arm, 1, (reach * (i + 0.45)) / 4, 0, 0, 0.08, 0.22, 0.26);
  part(arm, 1, reach, -0.48, 0, 0.035, 0.96, 0.035);
  part(arm, 0, reach, -1, 0, 0.38, 0.23, 0.32);
  // Each point has a stable seed. The GPU runs its puff, burst or ballistic arc.
  const geometry = new T.BufferGeometry();
  const points = Array.from({ length: 64 }, (_, i) => [
    i / 64,
    (i * 0.618034) % 1,
    (i * 0.418331) % 1,
  ]);
  geometry.setAttribute(
    "position",
    new T.Float32BufferAttribute(points.flat(), 3),
  );
  const particles = new T.Points(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        extent: { value: new T.Vector3(W, h, D) },
        clock: { value: 0 },
        rise: { value: 0 },
        finish: { value: -1 },
        pixels: { value: 1 },
      },
      vertexShader: `uniform vec3 extent;
 uniform float clock,rise,finish,pixels;
 varying vec4 tint;
 void main(){
 float angle=position.x*6.283185;
 vec2 n=vec2(cos(angle),sin(angle));
 n/=max(abs(n.x),abs(n.y));
 float t=fract(clock*1.4+position.y);
 vec3 p=vec3(n.x,0.,n.y)*extent;
 float radius=.22+.45*t;
 if(finish>=0.){
  t=clamp(finish/.48,0.,1.);
  p.xz+=n*(.2+1.1*t);p.y=.15+.35*t*position.z;
  radius=.34+.5*t;
  tint=vec4(.96,.82,.64,.56*(1.-t));
 }else if(position.x<.68){
  p.xz+=n*.48*t;p.y=.16+t*position.z*.9;
  tint=vec4(.95,.84,.68,.34*sin(t*3.14159));
 }else{
  t=fract(clock*3.+position.z);
  p=vec3(sin(clock*3.)*extent.x,rise*extent.y,extent.z);
  p+=vec3(position.y*2.-1.,1.35-2.6*t,position.z)*t;
  radius=.08;
  tint=vec4(1.,.76,.28,(1.-t)*step(.15,sin(clock*17.)));
 }
 gl_PointSize=clamp(radius*pixels,1.5,54.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
      fragmentShader: `varying vec4 tint;
 void main(){float r=length(gl_PointCoord-.5);
 gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.04,.5,r)));
 #include <colorspace_fragment>
 }`,
    }),
  );
  particles.frustumCulled = false;
  site.add(particles);
  const u = particles.material.uniforms;
  return {
    update(age, rise, end, pixels) {
      rig.visible = end < 0;
      frame.scale.y = Math.max(0.1, h * rise + 0.35);
      frame.material.opacity =
        0.87 * (1 - smooth(T.MathUtils.clamp((rise - 0.76) / 0.24, 0, 1)));
      arm.rotation.y = Math.sin(age * 2.2) * 0.96;
      arm.position.y = mast.scale.y = h * rise + 1.8;
      mast.position.y = arm.position.y / 2;
      u.clock.value = age;
      u.finish.value = end;
      u.rise.value = rise;
      u.pixels.value = pixels;
    },
    dispose: () => release(site),
  };
}

export function decal(scene, { x, y, z, a, w, d }, terrain) {
  const width = w + 0.9,
    depth = d + 0.9;
  const geo = new T.PlaneGeometry(
    width,
    depth,
    Math.min(128, Math.ceil(width)),
    Math.min(32, Math.ceil(depth)),
  );
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i),
      v = pos.getZ(i);
    pos.setY(
      i,
      terrain(
        x + u * Math.cos(a) + v * Math.sin(a),
        z - u * Math.sin(a) + v * Math.cos(a),
      ) -
        y +
        0.23,
    );
  }
  const mesh = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        age: { value: 0 },
        dims: { value: new T.Vector2(width, depth) },
      },
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec2 v;uniform float age;uniform vec2 dims;
 void main(){vec2 q=(.5-abs(v-.5))*dims;
 float edge=min(q.x,q.y);
 float band=exp(-9.*abs(edge-(.51-.36*age)));
 gl_FragColor=vec4(.28,1.,.86,(.17+.8*band)*(1.-age)*smoothstep(0.,.13,edge));
 #include <colorspace_fragment>
 }`,
    }),
  );
  mesh.position.set(x, y, z);
  mesh.rotation.y = a;
  scene.add(mesh);
  return {
    update: (t) => (mesh.material.uniforms.age.value = t),
    dispose: () => release(mesh),
  };
}
