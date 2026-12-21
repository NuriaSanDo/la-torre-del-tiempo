import rules from "../data/puzzles.json" with { type: "json" };
import songs from "../data/songs.json" with { type: "json" };
import { give } from "./inventory.js";
import { recordElio } from "./journal.js";
export function layout(seed, previous) {
  const pick = (list) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return list[Math.floor((seed / 4294967296) * list.length)];
  };
  const variant = {
    tree: pick(rules.trees),
    start: (seed >>> 8) % 3,
    step: seed % 2 ? 1 : 2,
    gears: pick(rules.gears),
    flowers: pick(rules.flowers),
    offset: 1 + (seed % 2),
  };
  if (previous && matches(code(variant), code(previous)))
    variant.start = (variant.start + 1) % 3;
  return variant;
}
export const carvings = ["Luna", "Estrella", "Rosa"];
export const landmarks = [
  "Setas",
  "Piedras",
  "Helechos",
  "Flores",
  "Arco",
  "Raíces",
];

export function treePuzzle(seed, previous = []) {
  const available = landmarks.map((_, i) => i);
  const places = carvings.map((_, id) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const options = available.filter((i) => i !== previous[id]);
    const place = options[seed % options.length];
    available.splice(available.indexOf(place), 1);
    return place;
  });
  if (places.every((i) => previous.includes(i)))
    places[2] = available[seed % available.length];
  return { places, found: [], slots: [], selected: null };
}

export function treeAction(c, name) {
  const board = c.carvings;
  const target = code(c.variant);
  const piece = carvings.indexOf(name);
  if (piece >= 0) {
    if (board.found.includes(piece)) return;
    board.found.push(piece);
    if (board.found.length === 3) {
      board.slots = [...board.found];
      if (matches(board.slots, target)) board.slots.push(board.slots.shift());
      return "Ya tienes las tres tallas. Vuelve al tronco para ordenarlas.";
    }
    return (
      name +
      " · " +
      board.found.length +
      " de 3 tallas. Busca las demás en el claro."
    );
  }
  if (!/^Hueco [123]$/.test(name)) return;
  if (board.found.length < 3)
    return "Busca las tres tallas en los lugares del dibujo.";
  if (c.notes.Cofre) return c.notes.Cofre;
  const slot = Number(name.at(-1)) - 1;
  if (board.selected == null) {
    board.selected = slot;
    return;
  }
  const a = board.selected;
  board.selected = null;
  [board.slots[a], board.slots[slot]] = [board.slots[slot], board.slots[a]];
  if (matches(board.slots, target)) {
    c.notes.Cofre = chestHint(c.variant);
    return c.notes.Cofre;
  }
}
export const chestHint = (v) =>
  "Cofre · " +
  code(v)
    .map((i) => carvings[i])
    .join(" → ");

export function mechanisms(seed, previous) {
  return {
    seed,
    variant: layout(seed, previous?.variant),
    carvings: treePuzzle(seed, previous?.carvings?.places),
    discs: [0, 0, 0],
    mirrors: [0, 0, 0],
    axes: [null, null, null],
    faces: [0, 0, 0],
    notes: {},
  };
}
export const code = (v) =>
  v.tree.map((_, i) => v.tree[(v.start + i * v.step) % 3]);
export const bearings = (v) => v.flowers.map((n) => (n + v.offset) % 4);
export const matches = (a, b) =>
  a.length === b.length && a.every((n, i) => n === b[i]);
export function solve(s, name, seq) {
  if (!songs[name] || !matches(seq, songs[name])) return false;
  if (name === "Tiempo") return true;
  if (
    name !== "Bosque" ||
    s.cycle.room !== 4 ||
    !s.cycle.song ||
    s.memory.awake
  )
    return false;
  s.memory.awake = true;
  recordElio(s.memory, s.number);
  give(s, "mask");
  give(s, "key");
  return true;
}
