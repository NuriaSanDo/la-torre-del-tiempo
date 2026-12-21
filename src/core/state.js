import { duration } from "./clock.js";
import world from "../data/world.json" with { type: "json" };
const { health } = world;
import { mechanisms } from "./puzzles.js";
export function reset(s, seed = Math.floor(Math.random() * 4294967296)) {
  const previous = s.cycle;
  s.number = (s.number || 0) + 1;
  s.cycle = {
    ...mechanisms(seed, previous),
    room: 0,
    items: [],
    remaining: duration(s.fast),
    start: Date.now(),
    hp: health.max,
    coins: 0,
  };
  return s;
}
export const fresh = () =>
  reset({
    version: 2,
    played: 0,
    fast: false,
    memory: { bank: 0, items: [], journal: {}, songs: ["Tiempo"] },
  });
export function damage(s, n = health.trap) {
  const c = s.cycle;
  c.hp -= n;
  if (c.hp <= 0) {
    c.hp = health.max;
    c.remaining = Math.max(0, c.remaining - health.penaltySeconds * 1000);
  }
}
export function heal(s, n) {
  s.cycle.hp = Math.min(health.max, s.cycle.hp + n);
}
