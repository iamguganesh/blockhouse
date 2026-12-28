export function variation(random = Math.random) {
  return { pitch: 0.92 + 0.16 * random(), volume: 0.92 + 0.16 * random() };
}

// Reuse a host mixer and noise buffer when provided. Nothing auto-starts.
export function impacts(ctx, bus = ctx.destination, noise) {
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  return function play(
    action,
    { pitch, volume } = variation(),
    at = ctx.currentTime,
  ) {
    function hit(type, hz, end, vol, length, delay = 0) {
      const t = at + delay,
        gain = ctx.createGain();
      let source;
      if (type === "noise") {
        source = ctx.createBufferSource();
        source.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.Q.value = 0.55;
        filter.frequency.value = hz * pitch;
        source.connect(filter).connect(gain);
      } else {
        source = ctx.createOscillator();
        source.type = type;
        source.frequency.setValueAtTime(hz * pitch, t);
        source.frequency.exponentialRampToValueAtTime(end * pitch, t + length);
        source.connect(gain);
      }
      gain.connect(bus);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(vol * volume, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      source.start(t);
      source.stop(t + length + 0.01);
    }
    if (action === "thud") {
      hit("sine", 165, 43, 0.42, 0.18);
      hit("noise", 460, 0, 0.37, 0.115);
      hit("triangle", 540, 132, 0.12, 0.052);
    } else if (action === "road") {
      hit("noise", 370, 0, 0.6, 0.7);
      hit("triangle", 145, 42, 0.27, 0.38);
      hit("noise", 1400, 0, 0.15, 0.4, 0.15);
    } else if (action === "build") {
      hit("noise", 930, 0, 0.26, 0.14);
      hit("triangle", 230, 65, 0.23, 0.22);
    } else hit("sine", 640, 270, 0.075, 0.055);
  };
}
