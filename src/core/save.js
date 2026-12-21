import { pause } from "./clock.js";
import { mechanisms, treePuzzle, code, chestHint } from "./puzzles.js";
import { recordElio } from "./journal.js";
const key = (id) => "torre.v2." + id;
export function save(s, id, store = localStorage) {
  const copy = structuredClone(s);
  copy.saved = Date.now();
  if (copy.cycle.start != null)
    copy.played += Math.max(0, copy.saved - copy.cycle.start);
  pause(copy.cycle);
  store.setItem(key(id), JSON.stringify(copy));
}
export function remove(id, store = localStorage) {
  store.setItem(key(id), "null");
}
export function load(id, store = localStorage) {
  try {
    const raw = store.getItem(key(id));
    const s = JSON.parse(raw ?? (id === 1 ? store.getItem("torre.v1") : null));
    if (
      !s ||
      !Array.isArray(s.memory.items) ||
      !Array.isArray(s.cycle.items) ||
      !Number.isFinite(s.cycle.remaining)
    )
      return null;
    if (s.version === 1) {
      const c = s.cycle;
      s.version = 2;
      s.number = 1;
      s.played = 0;
      Object.assign(c, mechanisms(17), { taken: !!c.chest, bloom: !!c.open });
      if (c.open) {
        c.collected = [0, 1, 2];
        c.axes = [...c.variant.gears];
        c.mirrors = [1, 3, 2];
        c.notes.Contrapeso =
          "Desde cada flor, gira " +
          c.variant.offset +
          " cuartos en sentido horario.";
        c.variant.flowers.forEach((n, i) => {
          c.notes[i] =
            ["Rosa", "Lirio", "Amapola"][i] +
            " · " +
            ["norte", "este", "sur", "oeste"][n];
        });
      } else if (c.found || c.fitted) {
        c.collected = [0];
        c.held = 0;
        c.items = c.items.filter((i) => i.id !== "rueda");
      }
      delete s.memory.journal.Grabados;
      delete s.memory.journal.Estela;
    }
    if (s.version !== 2) return null;
    const c = s.cycle;
    c.carvings ??= treePuzzle(c.seed);
    if (c.chest || (c.notes.Grabados && c.notes.Inscripción && c.notes.Raíz)) {
      c.carvings.found = [0, 1, 2];
      c.carvings.slots = code(c.variant);
      c.notes.Cofre = chestHint(c.variant);
    }
    delete c.notes.Grabados;
    delete c.notes.Inscripción;
    delete c.notes.Raíz;
    if (s.memory.awake) recordElio(s.memory);
    return s;
  } catch {
    return null;
  }
}
