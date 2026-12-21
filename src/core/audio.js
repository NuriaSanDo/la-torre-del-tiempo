let context;
export const volumes = { music: 70, effects: 60 };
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
