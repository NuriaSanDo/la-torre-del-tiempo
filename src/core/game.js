import { doorBlock, travel } from "./navigation.js";
import { give, use } from "./inventory.js";
import { treeAction, carvings, matches, code, bearings } from "./puzzles.js";
import p from "../data/puzzles.json" with { type: "json" };
const exits = {
  "Bosque encantado": 1,
  Invernadero: 6,
  "Árbol hueco": 2,
  Santuario: 3,
  Arco: 4,
  "Puerta lateral": 2,
};
export function interact(s, name, item) {
  const c = s.cycle,
    v = c.variant,
    m = s.memory,
    i = Number(name.slice(-1)) - 1;
  const record = (key, value) => {
    c.notes[key] = value;
    return value;
  };
  if (name === "Lianas" && c.room === 1) {
    if (!c.cut && !use(s, item, name))
      return item
        ? "Ese objeto no corta las fibras."
        : "Las fibras han crecido hasta cubrir el paso.";
    c.cut = true;
    travel(s, 5);
    return;
  }
  if (name in exits)
    return travel(s, exits[name])
      ? null
      : (doorBlock(c, exits[name]) ??
          (name === "Arco"
            ? "El altar permanece en silencio."
            : "No puedes llegar desde aquí."));
  if (c.room === 0)
    return name === "Torre del Reloj"
      ? "Seis cerraduras esperan a sus dueños."
      : name === "Mercado"
        ? "Los mercaderes duermen desde la última campanada."
        : "Un velo de tiempo inmóvil cubre el umbral.";
  if (c.room === 1) {
    if (carvings.includes(name) || name.startsWith("Hueco "))
      return treeAction(c, name);
    switch (name) {
      case "Pestillo":
        if (!c.notes.Cofre)
          return "El tronco guarda la combinación. Reúne y ordena las tres tallas.";
        if (!matches(c.discs, code(v))) return "El pestillo rebota.";
        c.chest = true;
        return;
      case "Hoz":
        if (c.chest && !c.taken) {
          give(s, "hoz");
          c.taken = true;
          return "Has recogido la hoz oxidada.";
        }
        return;
    }
    if (name.startsWith("Disco") && !c.chest) {
      c.discs[i] = (c.discs[i] + 1) % 3;
      return;
    }
  }
  if (c.room === 6 && name.startsWith("Espejo") && c.bloom)
    return c.notes[p.plants[i]];
  if (c.room === 6 && name.startsWith("Espejo") && !c.bloom) {
    c.mirrors[i] = (c.mirrors[i] + 1) % 4;
    c.bloom = matches(c.mirrors, p.rays);
    if (c.mirrors[i] === p.rays[i])
      return (
        record(p.plants[i], p.plants[i] + " · " + p.directions[v.flowers[i]]) +
        (c.bloom ? " — Las tres flores despiertan." : "")
      );
    return;
  }
  if (c.room === 2) {
    if (c.open && name.startsWith("Eje")) return c.notes.Contrapeso;
    if (name.startsWith("Rueda")) {
      c.collected ??= [];
      if (c.held != null) c.collected = c.collected.filter((n) => n !== c.held);
      if (!c.collected.includes(i)) c.collected.push(i);
      c.held = i;
      return "Rueda en mano. Elige un eje.";
    }
    if (name.startsWith("Eje") && !c.open) {
      const old = c.axes[i];
      c.axes[i] = c.held ?? null;
      c.held = old;
      c.open = matches(c.axes, v.gears);
      if (c.open) {
        return record(
          "Contrapeso",
          "Desde el rumbo de cada flor, gira " +
            v.offset +
            " cuartos de vuelta en sentido horario.",
        );
      }
      return;
    }
    if (name === "Compartimento") return c.notes.Contrapeso;
  }
  if (c.room === 3) {
    if (name.startsWith("Guardián") && !c.song && !c.aligned) {
      c.faces[i] = (c.faces[i] + 1) % 4;
      c.aligned = matches(c.faces, bearings(v));
      return p.plants[i] + " · " + p.directions[c.faces[i]];
    }
    if (name === "Altar") {
      if (!c.aligned && !matches(c.faces, bearings(v)))
        return "Un acorde disonante se pierde entre las columnas.";
      c.song = true;
      c.aligned = true;
      if (!m.songs.includes("Bosque")) m.songs.push("Bosque");
      return { listen: true };
    }
  }
  return (
    {
      Piedras: "La piedra tiene una flor y una rueda talladas.",
      Helechos: "Una brisa cálida llega del sendero.",
      Jardinero: m.awake
        ? "Elio vuelve a respirar."
        : "Elio repite el mismo gesto. A su lado espera un instrumento.",
      Estela: "Cada guardián lleva una flor. El norte está arriba.",
      Piano: "El bosque canta de nuevo.",
    }[name] || "El tiempo parece detenido."
  );
}
