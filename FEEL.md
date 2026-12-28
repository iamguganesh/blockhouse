# Blockhouse visual effects kit

The six ES modules in `src/feel/` use Three.js r170 and browser Web Audio. They have no dependency on the game's grid, saved state, economy or zoning. In Blockhouse the hooks are already connected. Build a civic building or let a zoned home finish to see the reveal. High graphics enables the diorama pass.

## Attach to a scene

Use a Y-up scene, unscaled world parent and a building root centered horizontally over the footprint. Wrap a prefab in a group if its pivot is offset. Camera and prefab positions should be in world coordinates. The controller temporarily transforms the root only during rendering.

```js
import { feedback } from "./src/feel/feedback.js";
import { impacts } from "./src/feel/sound.js";
import { skyMotion, animateMaterial } from "./src/feel/atmosphere.js";
import { diorama } from "./src/feel/diorama.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lens = diorama();
let play;
window.addEventListener("pointerdown", () => {
  const ctx = new AudioContext();
  ctx.resume();
  play = impacts(ctx);
}, { once: true });

const fx = feedback({
  scene, terrain: groundHeight, reduced,
  play: (event, variation) => play?.(event, variation)
});

// Call once after successful placement. Angles are radians around Y.
// Dimensions and ground height use the same units as your game.
function onBuilt(id, root, x, z, width, depth, yaw) {
  const plot = {x, y: groundHeight(x,z), z, w: width, d: depth, a: yaw};
  fx.placed([plot]);
  fx.attach(id, root, plot, 1.35);
}
function onRoadCommitted(segments) {
  fx.placed(segments, "road"); // same footprint structure, one cue per gesture
}

// Call in the existing render loop. dt and elapsed are in seconds.
// daylight is 0 at night and 1 at noon. focus is distance along the view axis.
function render(dt, elapsed, daylight, focus, ghost, high) {
  skyMotion(reduced ? 0 : elapsed, daylight);
  const pixels = renderer.domElement.height * camera.zoom /
    (camera.top - camera.bottom);
  fx.render(dt, camera, pixels, ghost, () =>
    lens.render(renderer, scene, camera, focus, high && !reduced));
}
```

Use `null` for no ghost. A preview takes `{object,x,z,a,width}` where object is a temporary Three.js mesh or group. For a translucent prefab, call `placementGhost(scene, makeModel, groundHeight)` from ghost.js. Its `show(spec, color)` returns the preview descriptor. Pass a fresh model with shared assets, keyed by type and level. Call `show(null)` to hide and `dispose()` at teardown.

## Timing and lifecycle

- The rise uses smooth vertical scale about ground height. A footprint can include `h` to override automatic bounding-box measurement. Blockhouse uses 1.15 seconds for public buildings and 1.65 for privately developed buildings. Simulation occupancy and costs are unchanged.
- At completion the rig disappears, the impact plays once, and 64 GPU points transition to a 0.48-second dust ring. Uniform scale follows 1 + 0.06 sin²(πt/0.2) for 0.2 seconds. Short-lived effects follow real time.
- Scene redraws call `fx.rebind(new Map([[id, newRoot], ...]))` with all surviving roots. For a single demolition call `fx.cancel(id)`. Call `fx.dispose()` and `lens.dispose()` when changing scenes. Callbacks restore transforms even if a frame fails.
- `impacts(ctx, masterGain, noiseBuffer)` can use an existing mixer. Build, road, tap and thud cues use independent pitch and volume multipliers between 0.92 and 1.08. Audio starts after a user interaction and respects the game sound setting.

## Materials and performance

Call `const detach = animateMaterial(material, role)` once per dedicated material. Call `detach()` to restore its previous shader hook. Shader snippets are exported as `motionGLSL`. Use built-in Three.js WebGL materials with the standard vertex chunks. Clone shared materials before assigning different roles.

| Role | Mesh setup |
| --- | --- |
| wind | Canopies with a separate trunk material. Works with instanced forests. |
| fan | Center blades on a local Y axle. |
| flag | Use a subdivided XY plane one unit wide, with the pinned edge at local X = −0.5. |
| windows | Use emissive glass with nonzero emissive intensity. Each pane's object or instance origin determines its dusk threshold. |

The shaders share time and dusk uniforms. There is no per-tree or per-window animation loop. The optional high-quality pass uses a two-sample half-float render target, orthographic depth and a five-tap blur. Low and medium graphics, reduced motion and unsupported float targets render directly. Use a regular renderer callback instead of lens.render if the host already has a post-processing stack. The camera impulse and preview use visual transforms only. At most 40 placement pulses are retained.

Run `node --test feel.test.js` with Three.js installed. The integration patch in the downloadable archive is for Blockhouse commit 31d87a1. It shows where the game calls each hook. The current main branch already includes it.
