import test from "node:test";
import assert from "node:assert/strict";
import { fresh, reset } from "../src/core/state.js";
import { interact } from "../src/core/game.js";
import { solve, layout, code, bearings } from "../src/core/puzzles.js";
import { save, load, remove } from "../src/core/save.js";
import { left } from "../src/core/clock.js";
const store = () => ({
  setItem(k, v) {
    this[k] = v;
  },
  getItem(k) {
    return this[k];
  },
});
test("recupera el relato de Elio en partidas antiguas sin inventar el ciclo", () => {
  const s = fresh();
  const storage = store();
  s.memory.awake = true;
  save(s, 1, storage);
  const entry = load(1, storage).memory.journal.Elio;
  assert.match(entry, /Me llamo Elio/);
  assert.doesNotMatch(entry, /Ciclo/);
  assert.deepEqual(fresh().memory.journal, {});
});

test("semillas, condiciones, ambas rutas y recompensas únicas", () => {
  const seen = [new Set(), new Set(), new Set()];
  for (let seed = 0; seed < 90; seed++) {
    const initial = fresh(),
      previous = initial.cycle.variant;
    const s = reset(initial, seed),
      c = s.cycle,
      v = c.variant;
    assert.deepEqual(v, layout(seed, previous));
    [code(v), v.gears, bearings(v)].forEach((a, i) => seen[i].add(a.join()));
    const act = (name) => interact(s, name);
    act("Bosque encantado");
    act("Lianas");
    assert.equal(c.room, 1);
    const signs = code(v);
    act("Luna");
    act("Luna");
    act("Hueco 1");
    assert.deepEqual(c.carvings.found, [0]);
    assert.deepEqual(c.carvings.slots, []);
    act("Estrella");
    act("Rosa");
    assert.notDeepEqual(c.carvings.slots, signs);
    act("Pestillo");
    assert.ok(!c.chest);
    for (const [i, n] of signs.entries()) {
      const j = c.carvings.slots.indexOf(n);
      if (i !== j) {
        act("Hueco " + (i + 1));
        act("Hueco " + (j + 1));
      }
    }
    assert.ok(c.notes.Cofre);
    signs.forEach((n, i) => {
      for (let j = 0; j < n; j++) act("Disco " + (i + 1));
    });
    act("Pestillo");
    act("Hoz");
    act("Hoz");
    assert.equal(c.items.length, 1);
    interact(s, "Lianas", "hoz");
    act("Santuario");
    assert.equal(c.room, 5);
    const routes = [
      () => {
        act("Árbol hueco");
        v.gears.forEach((n, i) => {
          act("Rueda " + (n + 1));
          act("Eje " + (i + 1));
        });
        assert.ok(c.open);
      },
      () => {
        act("Invernadero");
        [1, 3, 2].forEach((n, i) => {
          for (let j = 0; j < n; j++) act("Espejo " + (i + 1));
        });
        assert.ok(c.bloom);
      },
    ];
    if (seed % 2) routes.reverse();
    for (const visit of routes) {
      visit();
      interact(s, "Santuario");
      if (c.room !== 3) {
        assert.equal(c.room === 2 || c.room === 6, true);
        travel(s, 5);
      }
    }
    act("Santuario");
    assert.equal(c.room, 3);
    act("Arco");
    assert.equal(c.room, 3);
    v.flowers.forEach((n, i) => {
      for (let j = 0; j < (n + v.offset) % 4; j++) act("Guardián " + (i + 1));
    });
    act("Altar");
    act("Arco");
    assert.equal(solve(s, "Bosque", [0, 0, 0, 0, 0]), false);
    assert.ok(solve(s, "Bosque", [1, 4, 2, 0, 3]));
    assert.ok(!solve(s, "Bosque", [1, 4, 2, 0, 3]));
    assert.ok(solve(s, "Tiempo", [4, 1, 3, 2, 0]));
    reset(s);
    assert.deepEqual(
      s.memory.items.map((i) => i.id),
      ["mask", "key"],
    );
    assert.equal(s.cycle.items.length, 0);
  }
  assert.ok(seen.every((set) => set.size >= 3));
});
import { travel } from "../src/core/navigation.js";
test("partidas independientes y copia compatible", () => {
  const db = store(),
    s = fresh();
  s.version = 1;
  db["torre.v1"] = JSON.stringify(s);
  const migrated = load(1, db);
  assert.equal(migrated.version, 2);
  save(migrated, 1, db);
  save(fresh(), 2, db);
  assert.deepEqual(load(1, db).cycle.variant, migrated.cycle.variant);
  remove(1, db);
  assert.equal(load(1, db), null);
  assert.ok(load(2, db));
  assert.equal(db["torre.v1"], JSON.stringify(s));
});
test("tiempo y modo rápido", () => {
  const s = fresh();
  assert.equal(left(s.cycle, s.cycle.start + 10000), 1790000);
  s.fast = true;
  reset(s);
  assert.equal(left(s.cycle, s.cycle.start + 61000), 0);
});

test("Las puertas cerradas explican qué falta sin cambiar de sala", () => {
  const s = fresh();
  const c = s.cycle;
  c.cut = true;
  c.room = 5;
  assert.match(interact(s, "Santuario"), /Dos sellos/);
  assert.equal(c.room, 5);
  c.open = true;
  assert.match(interact(s, "Santuario"), /Invernadero/);
  assert.equal(c.room, 5);
  c.open = false;
  interact(s, "Invernadero");
  assert.match(interact(s, "Puerta lateral"), /tres plantas/);
  assert.equal(travel(s, 2), false);
  assert.equal(c.room, 6);
  c.bloom = true;
  interact(s, "Puerta lateral");
  assert.equal(c.room, 2);
  travel(s, 5);
  assert.match(interact(s, "Santuario"), /Árbol hueco/);
  assert.equal(c.room, 5);
  c.open = true;
  interact(s, "Santuario");
  assert.equal(c.room, 3);
  reset(s);
  s.cycle.room = 5;
  assert.match(interact(s, "Santuario"), /Dos sellos/);
});

test("Las tallas se conservan al cargar y cambian de sitio y orden al reiniciar", () => {
  const db = store();
  let s = fresh();
  interact(s, "Bosque encantado");
  interact(s, "Rosa");
  save(s, 1, db);
  const loaded = load(1, db);
  assert.deepEqual(loaded.cycle.carvings, s.cycle.carvings);
  s = loaded;
  interact(s, "Luna");
  interact(s, "Estrella");
  interact(s, "Hueco 2");
  save(s, 1, db);
  assert.deepEqual(load(1, db).cycle.carvings, s.cycle.carvings);
  for (let seed = 0; seed < 100; seed++) {
    const old = s.cycle;
    reset(s, seed);
    const { places, found } = s.cycle.carvings;
    assert.equal(new Set(places).size, 3);
    assert.ok(places.every((p, i) => p !== old.carvings.places[i]));
    assert.ok(places.some((p) => !old.carvings.places.includes(p)));
    assert.notDeepEqual(code(old.variant), code(s.cycle.variant));
    assert.deepEqual(found, []);
  }
});
