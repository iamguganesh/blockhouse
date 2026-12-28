import * as T from "three";

// A single translucent preview outside the pickable world. The host owns
// the model's cached geometry; only per-instance GPU buffers are released.
export function placementGhost(scene, makeModel, terrain) {
  const paint = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    opacity: 0.31,
  });
  let mesh, key, origin;
  function dispose() {
    mesh?.removeFromParent();
    mesh?.traverse((n) => {
      if (n.isInstancedMesh) n.dispose();
      if (n.userData.own) n.geometry.dispose();
    });
    mesh = key = null;
  }
  function show(spec, color) {
    if (!spec) {
      if (mesh) mesh.visible = false;
      return null;
    }
    const { x, z, a = 0 } = spec;
    const id = spec.type + ":" + (spec.level || 1);
    if (id !== key) {
      dispose();
      mesh = makeModel(spec);
      mesh.traverse((n) => {
        if (n.isMesh) {
          n.material = paint;
          n.castShadow = n.receiveShadow = false;
          n.renderOrder = 3;
        }
      });
      scene.add(mesh);
      key = id;
      origin = terrain(x, z);
    }
    mesh.visible = true;
    paint.color.set(color);
    mesh.position.set(x, terrain(x, z) - origin + 0.1, z);
    mesh.rotation.y = a;
    return { object: mesh, x, z, a };
  }
  return {
    show,
    dispose() {
      dispose();
      paint.dispose();
    },
  };
}
