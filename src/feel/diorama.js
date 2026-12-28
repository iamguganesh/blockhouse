import * as T from "three";

// Orthographic depth is linear. Keep a sharp band at the camera target.
// One fullscreen triangle, five taps, no readback or extra scene traversal.
export function diorama() {
  let target, pass;
  const size = new T.Vector2(),
    camera = new T.Camera();
  function dispose() {
    target?.dispose();
    pass?.geometry.dispose();
    pass?.material.dispose();
    target = pass = null;
  }
  function render(renderer, scene, cam, focus, enabled = true) {
    if (
      !enabled ||
      !cam.isOrthographicCamera ||
      !renderer.extensions.has("EXT_color_buffer_float")
    ) {
      if (target) dispose();
      renderer.render(scene, cam);
      return;
    }
    renderer.getDrawingBufferSize(size);
    if (!target) {
      target = new T.WebGLRenderTarget(size.x, size.y, {
        type: T.HalfFloatType,
        samples: 2,
        depthTexture: new T.DepthTexture(size.x, size.y),
      });
      const geometry = new T.BufferGeometry();
      geometry.setAttribute(
        "position",
        new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3),
      );
      pass = new T.Mesh(
        geometry,
        new T.ShaderMaterial({
          uniforms: {
            city: { value: target.texture },
            depthMap: { value: target.depthTexture },
            pixel: { value: new T.Vector2() },
            plane: { value: new T.Vector2() },
          },
          depthTest: false,
          depthWrite: false,
          vertexShader: `varying vec2 vUv;
 void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position,1.);}`,
          fragmentShader: `varying vec2 vUv;
 uniform sampler2D city,depthMap;
 uniform vec2 pixel,plane;
 void main(){
 float distanceFromPlane=abs(texture2D(depthMap,vUv).r-plane.x)*plane.y;
 float edge=smoothstep(.19,.50,abs(vUv.y-.50));
 vec2 offset=pixel*edge*smoothstep(.13,.80,distanceFromPlane)*2.4;
 vec2 b=vec2(offset.x,-offset.y);
 vec3 c=texture2D(city,vUv).rgb*.36;
 c+=(texture2D(city,vUv+offset).rgb+texture2D(city,vUv-offset).rgb+
 texture2D(city,vUv+b).rgb+texture2D(city,vUv-b).rgb)*.16;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
        }),
      );
      pass.frustumCulled = false;
    }
    target.setSize(size.x, size.y);
    const u = pass.material.uniforms;
    u.pixel.value.set(1 / size.x, 1 / size.y);
    u.plane.value.set(
      (focus - cam.near) / (cam.far - cam.near),
      ((cam.far - cam.near) * cam.zoom) / (cam.top - cam.bottom),
    );
    const previous = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene, cam);
    } finally {
      renderer.setRenderTarget(previous);
    }
    renderer.render(pass, camera);
  }
  return { render, dispose };
}
