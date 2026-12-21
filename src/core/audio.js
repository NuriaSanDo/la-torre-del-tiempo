let context;
export const volumes = { music: 70, effects: 60 };
export function lockGears() {
  context ??= new AudioContext();
  context.resume();
  const buffer = context.createBuffer(
    1,
    context.sampleRate * 0.8,
    context.sampleRate,
  );
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    const t = i / context.sampleRate;
    // Los dientes se frenan antes del golpe del pestillo.
    const phase = (22 * t - 8 * t * t) % 1;
    const level =
      t < 0.66
        ? 0.08 + 0.5 * Math.exp(-6 * phase)
        : t < 0.69
          ? 0
          : Math.exp(-40 * (t - 0.69));
    samples[i] = (Math.random() * 2 - 1) * level;
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1800;
  const gain = context.createGain();
  gain.gain.value = volumes.effects / 100;
  source.connect(filter).connect(gain).connect(context.destination);
  source.start();
  play(0, 0.69, true);
}
export function play(i, delay = 0, effect = false) {
  context ??= new AudioContext();
  context.resume();
  const osc = context.createOscillator(),
    gain = context.createGain(),
    t = context.currentTime + delay;
  if (effect) {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(i ? 470 : 170, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.09);
  } else osc.frequency.value = [261.63, 293.66, 329.63, 349.23, 392][i];
  osc.connect(gain).connect(context.destination);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(
    Math.max(0.00001, 0.0022 * (effect ? volumes.effects : volumes.music)),
    t + 0.015,
  );
  gain.gain.exponentialRampToValueAtTime(0.00001, t + (effect ? 0.1 : 1));
  osc.start(t);
  osc.stop(t + 1);
}
