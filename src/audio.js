import { powerMix } from "./noise.js";
import { impacts } from "./feel/sound.js";
import { speedFactor } from "./streets.js";
// Keep a fixed number of audio voices even on a busy highway.
export function trafficMix(groups, target, zoom, yaw) {
  let traffic = 0,
    closest = 0,
    rpm = 0,
    pan = 0,
    siren = 0;
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  for (const group of groups)
    for (const car of group) {
      const speed = car.v ?? car.velocity;
      if (
        !(speed > 0.1) ||
        car.wait > 0 ||
        car.cancelled ||
        ["Away", "Parked", "Blocked"].includes(car.status)
      )
        continue;
      const x = car.x - target.x,
        z = car.z - target.z;
      const dist = Math.hypot(x, z);
      if (!(dist < 48)) continue;
      const near = Math.min(1, zoom) * ((48 - dist) / 48) ** 2;
      const volume = near * Math.min(1, 0.25 + speed / 10);
      traffic += volume;
      if (
        car.kind &&
        car.kind !== "waste" &&
        car.kind !== "hearse" &&
        car.kind !== "freight" &&
        car.kind !== "icecream" &&
        car.kind !== "patrol" &&
        !car.returning
      )
        siren = Math.max(siren, near);
      if (volume > closest) {
        closest = volume;
        rpm = (car.truck || car.kind ? 46 : 73) + Math.min(15, speed) * 5;
        pan = Math.max(-0.85, Math.min(0.85, (x * c - z * s) / 14));
      }
    }
  return { traffic: Math.min(1, traffic / 4), closest, rpm, pan, siren };
}

export function gameAudio() {
  const levels = ["Off", "Low", "Normal"];
  let level = 2;
  try {
    const saved = levels.indexOf(localStorage.getItem("blockhouse-sound"));
    if (saved >= 0) level = saved;
  } catch {}
  let placement,
    ctx,
    master,
    noise,
    hum,
    engine,
    tires,
    rain,
    siren,
    panner,
    ambience;
  let next = 0,
    horn = 0,
    bird = 0,
    hammer = 0;
  const fade = (param, value, time = 0.09) =>
    param.setTargetAtTime(value, ctx.currentTime, time);
  function voice(type, hz, out, loop = false) {
    const src =
      type === "noise" ? ctx.createBufferSource() : ctx.createOscillator();
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(out);
    if (type === "noise") {
      src.buffer = noise;
      src.loop = loop;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = hz;
      filter.Q.value = 0.55;
      src.connect(filter).connect(gain);
    } else {
      src.type = type;
      src.frequency.value = hz;
      src.connect(gain);
    }
    if (loop) src.start();
    return { src, gain: gain.gain };
  }
  function start() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !level || document.hidden) return;
    if (!ctx) {
      try {
        ctx = new Audio();
      } catch {
        return;
      }
      master = ctx.createGain();
      master.connect(ctx.destination);
      master.gain.value = level === 2 ? 0.7 : 0.26;
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++)
        samples[i] = 2 * Math.random() - 1;
      placement = impacts(ctx, master, noise);
      ambience = ctx.createGain();
      ambience.connect(master);
      panner = ctx.createStereoPanner?.();
      panner?.connect(ambience);
      hum = voice("triangle", 100, ambience, true);
      engine = voice("triangle", 90, panner || ambience, true);
      tires = voice("noise", 720, ambience, true);
      rain = voice("noise", 3100, ambience, true);
      siren = voice("sine", 550, ambience, true);
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  }
  function hit(type, hz, end, vol, duration, delay = 0) {
    const t = ctx.currentTime + delay;
    const { src, gain } = voice(type, hz, master);
    if (src.frequency)
      src.frequency.exponentialRampToValueAtTime(end, t + duration);
    gain.setValueAtTime(0, t);
    gain.linearRampToValueAtTime(vol, t + 0.006);
    gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.start(t);
    src.stop(t + duration + 0.01);
  }
  function play(action, variationOverride) {
    if (!level || !ctx || document.hidden) return;
    if (["thud", "road", "build", "tap"].includes(action))
      return placement(action, variationOverride);
    switch (action) {
      case "trees":
        hit("noise", 2400, 0, 0.27, 0.85);
        hit("triangle", 480, 130, 0.14, 0.09, 0.1);
        hit("noise", 800, 0, 0.3, 0.23, 0.28);
        break;
      case "alert":
        hit("sine", 480, 780, 0.09, 0.24);
        hit("sine", 480, 780, 0.09, 0.24, 0.2);
        break;
      default:
        hit("sine", 640, 270, 0.075, 0.055);
    }
  }
  for (const event of ["pointerdown", "keydown", "touchend", "click"])
    window.addEventListener(event, start, { capture: true, passive: true });
  window.addEventListener(
    "click",
    (e) => {
      if (e.isTrusted && e.target.closest?.("button")) play("tap");
    },
    true,
  );
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) ctx?.suspend().catch(() => {});
    else if (ctx) start();
  });
  return {
    play,
    label: () => levels[level],
    cycle() {
      level = (level + 1) % levels.length;
      try {
        localStorage.setItem("blockhouse-sound", levels[level]);
      } catch {}
      if (!level) {
        ctx?.suspend().catch(() => {});
        return;
      }
      start();
      if (ctx) {
        fade(master.gain, level === 2 ? 0.7 : 0.26, 0.02);
        play("tap");
      }
    },
    update(now, state, cars, target, zoom, yaw, running, busy = []) {
      if (!level || !ctx || now < next) return;
      next = now + 100;
      fade(ambience.gain, running ? 1 : 0);
      if (!running) return;
      const mix = trafficMix(
        [cars, Object.values(state.vehicles || {}), state.trips || []],
        target,
        zoom,
        yaw,
      );
      const power = powerMix(state, target, zoom);
      fade(hum.gain, power.gain, 0.35);
      fade(hum.src.frequency, power.hz, 0.2);
      fade(engine.gain, mix.closest * 0.11);
      if (mix.rpm) fade(engine.src.frequency, mix.rpm, 0.18);
      if (panner) fade(panner.pan, mix.pan, 0.2);
      const jam =
        busy.length &&
        cars.some(
          (car) =>
            car.route &&
            Math.hypot(car.x - target.x, car.z - target.z) < 18 &&
            speedFactor({ busy }, car) < 1,
        );
      fade(tires.gain, mix.traffic * 0.19 + (jam ? 0.074 : 0));
      if (jam && now > horn) {
        horn = now + 6500 + Math.random() * 9500;
        hit("triangle", 370, 366, 0.075, 0.36);
        hit("triangle", 461, 456, 0.05, 0.36);
      }
      fade(siren.gain, mix.siren * 0.075);
      if (mix.siren) fade(siren.src.frequency, 740 + 215 * Math.sin(now / 240));
      const wet = state.weather === "Rain";
      fade(rain.gain, wet ? 0.085 : 0, 0.55);
      if (
        now > bird &&
        !wet &&
        state.clock > 5 &&
        state.clock < 18 &&
        mix.traffic < 0.4
      ) {
        bird = now + 6000 + Math.random() * 14000;
        const hz = 2200 + Math.random() * 800;
        hit("sine", hz, hz * 1.4, 0.018, 0.13);
        hit("sine", hz * 1.15, hz * 0.9, 0.012, 0.16, 0.17);
      }
      const plot = state.zones?.[0]?.plots[0];
      if (
        plot &&
        now > hammer &&
        Math.hypot(plot[0] - target.x, plot[1] - target.z) < 20
      ) {
        hammer = now + 850 + Math.random() * 800;
        play("build");
      }
    },
  };
}
